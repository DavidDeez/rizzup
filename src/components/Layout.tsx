import {
  BarChart3,
  Flame,
  Home,
  MessageCircle,
  Plus,
  Radar,
  Settings,
  Users,
} from 'lucide-react';
import type { NavTab } from '../types/models';
import { useApp } from '../context/AppContext';

interface LayoutProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenApproachModal: () => void;
  onOpenLiveCoach: () => void;
  onOpenSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'approaches', label: 'Approaches', icon: MessageCircle },
  { id: 'people', label: 'People', icon: Users },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

export function Layout({
  activeTab,
  onSelectTab,
  onOpenApproachModal,
  onOpenLiveCoach,
  onOpenSettings,
  children,
}: LayoutProps) {
  const { streakStats, xpStats } = useApp();

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Desktop Sidebar Rail */}
      <aside
        className="hidden md:flex md:w-64 lg:w-68 md:shrink-0 md:flex-col border-r sticky top-0 h-screen p-5 justify-between"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, #F97316, #F59E0B)',
                boxShadow: '0 6px 20px rgba(249, 115, 22, 0.3)',
              }}
            >
              <Flame className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-display text-lg font-extrabold tracking-tight leading-none">
                RIZZUP
              </div>
              <div className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Level {xpStats.level} · {xpStats.levelTitle}
              </div>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenLiveCoach}
              className="flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
              style={{
                background: 'linear-gradient(135deg, #F97316, #EA580C)',
                boxShadow: '0 8px 24px rgba(249, 115, 22, 0.3)',
              }}
            >
              <Radar className="h-4 w-4 stroke-[2.5]" />
              About to approach
            </button>
            <button
              type="button"
              onClick={onOpenApproachModal}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-colors hover:bg-white/5"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Plus className="h-4 w-4" />
              Log past approach
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-3">
          <div
            className="flex items-center justify-between rounded-2xl border px-3.5 py-3"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              <span className="text-xs font-semibold">Active streak</span>
            </div>
            <span className="font-display text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>
              {streakStats.currentStreak}d
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Settings className="h-5 w-5" />
            Settings
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header
        className="sticky top-0 z-30 flex md:hidden items-center justify-between border-b px-4 py-3 backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: 'linear-gradient(135deg, #F97316, #F59E0B)' }}
          >
            <Flame className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-base font-extrabold tracking-tight">RIZZUP</span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
            }}
          >
            <Flame className="h-3.5 w-3.5" />
            {streakStats.currentStreak}
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="rounded-xl p-2 transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t px-2 py-2 backdrop-blur-lg"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 92%, transparent)',
          borderColor: 'var(--border-subtle)',
          paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        }}
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors"
                style={{
                  color: active ? 'var(--accent-primary)' : 'var(--text-muted)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                }}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
