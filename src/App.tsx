import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import type { Approach, NavTab, Person } from './types/models';
import { getCurrentUser, logOutLocal, type AuthUser } from './lib/auth';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ApproachesPage } from './pages/ApproachesPage';
import { PeoplePage } from './pages/PeoplePage';
import { ProgressPage } from './pages/ProgressPage';
import { ApproachModal } from './components/ApproachModal';
import { PersonFormModal } from './components/PersonFormModal';
import { PersonDetailModal } from './components/PersonDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { FireStreakCelebration } from './components/FireStreakCelebration';
import { LiveApproachCoachModal } from './components/LiveApproachCoachModal';

function AppShell() {
  const { data, celebration, dismissCelebration } = useApp();
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState<NavTab>('home');

  // Modals
  const [liveCoachOpen, setLiveCoachOpen] = useState(false);
  const [approachModalOpen, setApproachModalOpen] = useState(false);
  const [editingApproach, setEditingApproach] = useState<Approach | null>(null);
  const [preselectedPersonId, setPreselectedPersonId] = useState<string | null>(null);

  const [personFormOpen, setPersonFormOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!user) {
    return <AuthScreen onAuthenticated={(u) => setUser(u)} />;
  }

  const handleLogOut = () => {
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

        {activeTab === 'progress' && <ProgressPage />}
      </Layout>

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

      <PersonDetailModal
        personId={selectedPersonId}
        onClose={() => setSelectedPersonId(null)}
        onEdit={(person) => openEditPerson(person)}
        onLogApproachForPerson={(personId) => openNewApproach(personId)}
      />

      <PersonFormModal
        open={personFormOpen}
        editingPerson={editingPerson}
        onClose={() => {
          setPersonFormOpen(false);
          setEditingPerson(null);
        }}
      />

      <SettingsModal
        open={settingsOpen}
        user={user}
        onLogOut={handleLogOut}
        onClose={() => setSettingsOpen(false)}
      />

      <LiveApproachCoachModal
        open={liveCoachOpen}
        onClose={() => setLiveCoachOpen(false)}
      />

      <FireStreakCelebration
        payload={celebration}
        animationsEnabled={data.settings.animationsEnabled}
        onContinue={dismissCelebration}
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
