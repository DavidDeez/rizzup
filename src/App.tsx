import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import type { Approach, NavTab, Person } from './types/models';
import { getCurrentUser, logOutLocal, setSessionUser, type AuthUser } from './lib/auth';
import {
  isSupabaseConfigured,
  supabaseFetchData,
  supabaseGetSessionUser,
  supabaseLogOut,
} from './lib/supabase';
import { getNotificationPermission, requestNotificationPermission } from './lib/notifications';
import { registerWebPushSubscription } from './lib/push';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NotificationPromptModal } from './components/NotificationPromptModal';
import { InAppAlertPopup } from './components/InAppAlertPopup';

// Code-split secondary pages & heavy modals for fast mobile first load
const ApproachesPage = lazy(() =>
  import('./pages/ApproachesPage').then((m) => ({ default: m.ApproachesPage }))
);
const PeoplePage = lazy(() =>
  import('./pages/PeoplePage').then((m) => ({ default: m.PeoplePage }))
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage }))
);
const ApproachModal = lazy(() =>
  import('./components/ApproachModal').then((m) => ({ default: m.ApproachModal }))
);
const PersonFormModal = lazy(() =>
  import('./components/PersonFormModal').then((m) => ({ default: m.PersonFormModal }))
);
const PersonDetailModal = lazy(() =>
  import('./components/PersonDetailModal').then((m) => ({ default: m.PersonDetailModal }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const FireStreakCelebration = lazy(() =>
  import('./components/FireStreakCelebration').then((m) => ({
    default: m.FireStreakCelebration,
  }))
);
const LiveApproachCoachModal = lazy(() =>
  import('./components/LiveApproachCoachModal').then((m) => ({
    default: m.LiveApproachCoachModal,
  }))
);
const ShareProgressModal = lazy(() =>
  import('./components/ShareProgressModal').then((m) => ({
    default: m.ShareProgressModal,
  }))
);

const NOTIF_PROMPT_KEY = 'rizzup_notif_prompt_dismissed_v1';
const ACTIVE_TAB_KEY = 'rizzup_active_tab_v1';
const VALID_TABS: NavTab[] = ['home', 'approaches', 'people', 'progress'];

function getInitialTab(): NavTab {
  try {
    const hashTab = window.location.hash.replace(/^#\/?/, '') as NavTab;
    if (VALID_TABS.includes(hashTab)) return hashTab;
    const saved = localStorage.getItem(ACTIVE_TAB_KEY) as NavTab | null;
    if (saved && VALID_TABS.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'home';
}

function TabFallback() {
  return (
    <div className="py-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
      loading...
    </div>
  );
}

function AppShell() {
  const {
    data,
    celebration,
    dismissCelebration,
    inAppAlert,
    dismissInAppAlert,
    updateSettings,
    hydrateFromServer,
  } = useApp();
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [activeTab, setActiveTabState] = useState<NavTab>(() => getInitialTab());
  const [notifPromptOpen, setNotifPromptOpen] = useState(false);

  // Smoothly dismiss the instant frame-0 HTML dancing fire splash after React is ready
  useEffect(() => {
    const splash = document.getElementById('initial-splash');
    if (!splash) return;
    const fadeTimer = window.setTimeout(() => {
      splash.classList.add('splash-hide');
    }, 1500);
    const removeTimer = window.setTimeout(() => {
      splash.remove();
    }, 1950);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  // Sync active Supabase session & Web Push subscription on mount
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    void supabaseGetSessionUser().then(async (supaUser) => {
      if (cancelled || !supaUser) return;
      setSessionUser(supaUser);
      setUser(supaUser);
      const saved = await supabaseFetchData(supaUser.id);
      if (!cancelled && saved) {
        hydrateFromServer(saved);
      }
      if (getNotificationPermission() === 'granted') {
        void registerWebPushSubscription(supaUser.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [hydrateFromServer]);

  // Modals
  const [liveCoachOpen, setLiveCoachOpen] = useState(false);
  const [approachModalOpen, setApproachModalOpen] = useState(false);
  const [editingApproach, setEditingApproach] = useState<Approach | null>(null);
  const [preselectedPersonId, setPreselectedPersonId] = useState<string | null>(null);

  const [personFormOpen, setPersonFormOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareCardOpen, setShareCardOpen] = useState(false);

  const anyModalOpen = Boolean(
    liveCoachOpen ||
      approachModalOpen ||
      personFormOpen ||
      selectedPersonId ||
      settingsOpen ||
      shareCardOpen
  );
  const hadModalOpenRef = useRef(false);
  const closingViaBackRef = useRef(false);

  // Push a history entry whenever a modal opens so phone Back closes the modal first
  useEffect(() => {
    if (anyModalOpen && !hadModalOpenRef.current) {
      try {
        window.history.pushState({ tab: activeTab, modal: true }, '', `#${activeTab}`);
      } catch {
        // ignore
      }
    } else if (!anyModalOpen && hadModalOpenRef.current) {
      if (closingViaBackRef.current) {
        closingViaBackRef.current = false;
      } else if (window.history.state?.modal) {
        window.history.back();
      }
    }
    hadModalOpenRef.current = anyModalOpen;
  }, [anyModalOpen, activeTab]);

  // Ensure initial history state is anchored on the current tab
  useEffect(() => {
    try {
      if (!window.history.state?.tab) {
        window.history.replaceState({ tab: activeTab }, '', `#${activeTab}`);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setActiveTab = useCallback(
    (tab: NavTab) => {
      if (tab === activeTab) return;
      setActiveTabState(tab);
      try {
        localStorage.setItem(ACTIVE_TAB_KEY, tab);
        window.history.pushState({ tab }, '', `#${tab}`);
      } catch {
        // ignore
      }
    },
    [activeTab]
  );

  // Handle phone hardware/gesture Back button natively
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      // 1. If any modal is open, close the topmost modal instead of leaving the app
      if (personFormOpen) {
        closingViaBackRef.current = true;
        setPersonFormOpen(false);
        setEditingPerson(null);
        return;
      }
      if (selectedPersonId) {
        closingViaBackRef.current = true;
        setSelectedPersonId(null);
        return;
      }
      if (approachModalOpen) {
        closingViaBackRef.current = true;
        setApproachModalOpen(false);
        setEditingApproach(null);
        setPreselectedPersonId(null);
        return;
      }
      if (liveCoachOpen) {
        closingViaBackRef.current = true;
        setLiveCoachOpen(false);
        return;
      }
      if (settingsOpen) {
        closingViaBackRef.current = true;
        setSettingsOpen(false);
        return;
      }
      if (shareCardOpen) {
        closingViaBackRef.current = true;
        setShareCardOpen(false);
        return;
      }

      // 2. Otherwise navigate to the tab in history state / URL hash
      const stateTab = event.state?.tab as NavTab | undefined;
      const hashTab = window.location.hash.replace(/^#\/?/, '') as NavTab;
      const nextTab =
        (stateTab && VALID_TABS.includes(stateTab) && stateTab) ||
        (VALID_TABS.includes(hashTab) && hashTab) ||
        'home';

      setActiveTabState(nextTab);
      try {
        localStorage.setItem(ACTIVE_TAB_KEY, nextTab);
      } catch {
        // ignore
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [personFormOpen, selectedPersonId, approachModalOpen, liveCoachOpen, settingsOpen, shareCardOpen]);

  // Prompt to accept notifications once the user is in the app
  useEffect(() => {
    if (!user) return;
    const perm = getNotificationPermission();
    const dismissed = localStorage.getItem(NOTIF_PROMPT_KEY) === '1';
    if (!dismissed && !data.settings.notificationsEnabled && perm === 'default') {
      const t = window.setTimeout(() => setNotifPromptOpen(true), 600);
      return () => window.clearTimeout(t);
    }
  }, [user, data.settings.notificationsEnabled]);

  const handleAllowNotifications = async () => {
    setNotifPromptOpen(false);
    localStorage.setItem(NOTIF_PROMPT_KEY, '1');
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      updateSettings({ notificationsEnabled: true });
      if (user && !user.isGuest) {
        void registerWebPushSubscription(user.id);
      }
    }
  };

  const handleDismissNotifications = () => {
    setNotifPromptOpen(false);
    localStorage.setItem(NOTIF_PROMPT_KEY, '1');
  };

  if (!user) {
    return <AuthScreen onAuthenticated={(u) => setUser(u)} />;
  }

  const handleLogOut = () => {
    void supabaseLogOut();
    logOutLocal();
    setUser(null);
  };

  const openNewApproach = (personId?: string) => {
    setEditingApproach(null);
    setPreselectedPersonId(personId ?? null);
    setApproachModalOpen(true);
  };

  const openEditApproach = (approach: Approach) => {
    setEditingApproach(approach);
    setPreselectedPersonId(null);
    setApproachModalOpen(true);
  };

  const openNewPerson = () => {
    setEditingPerson(null);
    setPersonFormOpen(true);
  };

  const openEditPerson = (person: Person) => {
    setEditingPerson(person);
    setPersonFormOpen(true);
  };

  return (
    <>
      <Layout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSettings={() => setSettingsOpen(true)}
      >
        {activeTab === 'home' && (
          <HomePage
            userName={user.name}
            onOpenApproachModal={() => openNewApproach()}
            onOpenLiveCoach={() => setLiveCoachOpen(true)}
            onEditApproach={openEditApproach}
            onNavigate={setActiveTab}
          />
        )}

        <Suspense fallback={<TabFallback />}>
          {activeTab === 'approaches' && (
            <ApproachesPage
              onOpenApproachModal={() => openNewApproach()}
              onEditApproach={openEditApproach}
              onOpenPerson={(personId) => setSelectedPersonId(personId)}
            />
          )}

          {activeTab === 'people' && (
            <PeoplePage
              onAddPerson={openNewPerson}
              onSelectPerson={(personId) => setSelectedPersonId(personId)}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressPage user={user} onOpenShareCard={() => setShareCardOpen(true)} />
          )}
        </Suspense>
      </Layout>

      <Suspense fallback={null}>
        {approachModalOpen && (
          <ApproachModal
            open={approachModalOpen}
            editingApproach={editingApproach}
            preselectedPersonId={preselectedPersonId}
            onClose={() => {
              setApproachModalOpen(false);
              setEditingApproach(null);
              setPreselectedPersonId(null);
            }}
          />
        )}

        {selectedPersonId && (
          <PersonDetailModal
            personId={selectedPersonId}
            onClose={() => setSelectedPersonId(null)}
            onEdit={(person) => openEditPerson(person)}
            onLogApproachForPerson={(personId) => openNewApproach(personId)}
          />
        )}

        {personFormOpen && (
          <PersonFormModal
            open={personFormOpen}
            editingPerson={editingPerson}
            onClose={() => {
              setPersonFormOpen(false);
              setEditingPerson(null);
            }}
          />
        )}

        {settingsOpen && (
          <SettingsModal
            open={settingsOpen}
            user={user}
            onLogOut={handleLogOut}
            onClose={() => setSettingsOpen(false)}
          />
        )}

        {liveCoachOpen && (
          <LiveApproachCoachModal
            open={liveCoachOpen}
            userName={user.name}
            onClose={() => setLiveCoachOpen(false)}
          />
        )}

        {shareCardOpen && (
          <ShareProgressModal
            open={shareCardOpen}
            userName={user.name}
            onClose={() => setShareCardOpen(false)}
          />
        )}

        {celebration && (
          <FireStreakCelebration
            payload={celebration}
            animationsEnabled={data.settings.animationsEnabled}
            onContinue={dismissCelebration}
          />
        )}
      </Suspense>

      <NotificationPromptModal
        open={notifPromptOpen}
        onAllow={handleAllowNotifications}
        onDismiss={handleDismissNotifications}
      />

      <InAppAlertPopup
        alert={inAppAlert}
        onDismiss={dismissInAppAlert}
        onAction={() => {
          setSettingsOpen(false);
          setLiveCoachOpen(true);
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
