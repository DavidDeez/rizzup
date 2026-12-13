import { useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Download,
  ExternalLink,
  Flame,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MotivationStyle } from '../types/models';
import { ConfirmDialog } from './ConfirmDialog';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendLocalNotification,
} from '../lib/notifications';
import { registerWebPushSubscription } from '../lib/push';

import type { AuthUser } from '../lib/auth';

interface SettingsModalProps {
  open: boolean;
  user: AuthUser | null;
  onLogOut: () => void;
  onClose: () => void;
}

export function SettingsModal({ open, user, onLogOut, onClose }: SettingsModalProps) {
  const {
    data,
    updateSettings,
    resetStreak,
    exportDataJson,
    importDataJson,
    deleteAllData,
    triggerInAppAlert,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetStreak, setConfirmResetStreak] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermission());

  if (!open) return null;

  const { settings } = data;
  const isAdmin = user?.email?.trim().toLowerCase() === 'davidolukayode2@gmail.com';

  const handleToggleNotifications = async () => {
    if (settings.notificationsEnabled) {
      updateSettings({ notificationsEnabled: false });
      return;
    }
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      updateSettings({ notificationsEnabled: true });
      if (user && !user.isGuest) {
        void registerWebPushSubscription(user.id);
      }
      setFeedback({ type: 'success', text: 'Daily quota notifications enabled.' });
    } else if (perm === 'unsupported') {
      updateSettings({ notificationsEnabled: true });
      setFeedback({
        type: 'success',
        text: 'Browser notifications aren’t supported here, so in-app quota reminders are enabled instead.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'Notification permission was denied in your browser. Enable it in site settings to receive alerts.',
      });
    }
  };

  const handleTestNotification = async () => {
    const title = 'RIZZUP Daily Quota';
    const body = `You have a daily target of ${settings.dailyQuota} approaches. Step up and keep your streak alive.`;
    triggerInAppAlert(title, body);
    const sent = await sendLocalNotification(title, body);
    setNotifPermission(getNotificationPermission());
    if (sent) {
      setFeedback({ type: 'success', text: 'Test popup & notification sent.' });
    } else {
      setFeedback({
        type: 'success',
        text: 'On-screen popup shown (OS notifications are blocked in phone settings).',
      });
    }
  };

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rizzup-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', text: 'Backup exported as JSON.' });
  };

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importDataJson(text);
      if (result.ok) {
        setFeedback({ type: 'success', text: 'Backup imported successfully.' });
      } else {
        setFeedback({ type: 'error', text: result.error });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not read the selected file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div
          className="flex max-h-[92vh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between border-b px-6 py-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h2 id="settings-modal-title" className="text-lg font-extrabold tracking-tight">
                Settings
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Customize your daily mission, preferences, and local data.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="rounded-xl p-2 transition-colors hover:bg-white/10"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto px-6 py-5 space-y-6">
            {user && (
              <div
                className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{user.name}</div>
                  <div className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {user.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogOut();
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors hover:bg-white/5"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  log out
                </button>
              </div>
            )}

            {feedback && (
              <div
                className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor:
                    feedback.type === 'success' ? 'var(--success-soft)' : 'var(--danger-soft)',
                  borderColor: feedback.type === 'success' ? 'var(--success)' : 'var(--danger)',
                  color: feedback.type === 'success' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {feedback.text}
              </div>
            )}

            {/* Daily Quota */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="settings-quota" className="flex items-center gap-2 text-sm font-semibold">
                  <Flame className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                  Daily approach quota
                </label>
                <span className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {settings.dailyQuota} / day
                </span>
              </div>
              <input
                id="settings-quota"
                type="range"
                min={1}
                max={10}
                value={settings.dailyQuota}
                onChange={(e) => updateSettings({ dailyQuota: Number(e.target.value) })}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Default is 2 approaches per day. Changing your quota recalculates your streak accurately.
              </p>
            </div>

            {/* Motivational Style */}
            <div className="space-y-2">
              <label htmlFor="settings-motivation" className="text-sm font-semibold block">
                Motivational style
              </label>
              <select
                id="settings-motivation"
                value={settings.motivationStyle}
                onChange={(e) =>
                  updateSettings({ motivationStyle: e.target.value as MotivationStyle })
                }
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="direct">Direct</option>
                <option value="stoic">Stoic</option>
                <option value="energetic">Energetic</option>
                <option value="warm">Warm</option>
              </select>
            </div>

            {/* Toggles */}
            <div className="space-y-2.5">
              <ToggleRow
                icon={settings.theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                label="Appearance"
                description={settings.theme === 'dark' ? 'Dark mode active' : 'Light mode active'}
                checked={settings.theme === 'dark'}
                toggleLabel={settings.theme === 'dark' ? 'Dark' : 'Light'}
                onToggle={() =>
                  updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                }
              />

              <ToggleRow
                icon={settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                label="Sound effects"
                description="Subtle audio feedback when logging approaches and completing streaks"
                checked={settings.soundEnabled}
                onToggle={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              />

              <ToggleRow
                icon={<Sparkles className="h-4 w-4" />}
                label="Celebration animations"
                description="Fire streak flame and ember effects when completing daily quota"
                checked={settings.animationsEnabled}
                onToggle={() => updateSettings({ animationsEnabled: !settings.animationsEnabled })}
              />

              {/* Daily Quota Notifications */}
              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent-primary)' }}>
                      {settings.notificationsEnabled ? (
                        <Bell className="h-4 w-4" />
                      ) : (
                        <BellOff className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">daily quota notifications</div>
                      <div className="text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                        Reminds you every 4 hours from 8am to 11pm ({notifPermission})
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.notificationsEnabled}
                    onClick={handleToggleNotifications}
                    className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors"
                    style={{
                      backgroundColor: settings.notificationsEnabled
                        ? 'var(--accent-primary)'
                        : 'var(--bg-card)',
                      borderColor: settings.notificationsEnabled
                        ? 'var(--accent-primary)'
                        : 'var(--border-strong)',
                      color: settings.notificationsEnabled ? '#ffffff' : 'var(--text-secondary)',
                    }}
                  >
                    {settings.notificationsEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {settings.notificationsEnabled && isAdmin && (
                  <div className="flex items-center justify-end pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={handleTestNotification}
                      className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white/5"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      test alert
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Downloads */}
            <a
              href="https://github.com/DavidDeez/rizzup/releases/latest"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold transition-colors hover:bg-white/5"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span>download desktop app (macos / linux / windows)</span>
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
            </a>

            {/* Admin Settings — strictly for davidolukayode2@gmail.com */}
            {isAdmin && (
              <div className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <ShieldCheck className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                    admin settings
                  </div>
                  <span
                    className="rounded-md border px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-ring)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    admin
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <Download className="h-4 w-4" />
                    export json
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <Upload className="h-4 w-4" />
                    import json
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportChange}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmResetStreak(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors hover:bg-amber-500/10"
                    style={{
                      borderColor: 'var(--border-strong)',
                      color: 'var(--accent-amber)',
                    }}
                  >
                    <RotateCcw className="h-4 w-4" />
                    reset active streak
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAll(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors hover:bg-red-500/10"
                    style={{
                      borderColor: 'var(--danger-soft)',
                      color: 'var(--danger)',
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    delete all data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetStreak}
        title="Reset your active streak?"
        description="Your active streak counter will restart from 0 today. Your historical logs, people profiles, and longest streak record will remain intact."
        confirmLabel="Reset streak"
        onConfirm={() => {
          resetStreak();
          setConfirmResetStreak(false);
          setFeedback({ type: 'success', text: 'Active streak reset.' });
        }}
        onCancel={() => setConfirmResetStreak(false)}
      />

      <ConfirmDialog
        open={confirmDeleteAll}
        title="Delete all RIZZUP data?"
        description="This permanently erases all logged approaches, people profiles, personal notes, streaks, and XP from this device. This action cannot be undone."
        confirmLabel="Delete everything"
        destructive
        onConfirm={() => {
          deleteAllData();
          setConfirmDeleteAll(false);
          setFeedback({ type: 'success', text: 'All local app data deleted.' });
        }}
        onCancel={() => setConfirmDeleteAll(false)}
      />
    </>
  );
}

function ToggleRow({
  icon,
  label,
  description,
  checked,
  toggleLabel,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  toggleLabel?: string;
  onToggle: () => void;
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 rounded-2xl border px-4 py-3"
      style={{
        backgroundColor: 'var(--bg-input)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 shrink-0" style={{ color: 'var(--accent-primary)' }}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </div>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors"
        style={{
          backgroundColor: checked ? 'var(--accent-primary)' : 'var(--bg-card)',
          borderColor: checked ? 'var(--accent-primary)' : 'var(--border-strong)',
          color: checked ? '#ffffff' : 'var(--text-secondary)',
        }}
      >
        {toggleLabel ?? (checked ? 'On' : 'Off')}
      </button>
    </div>
  );
}
