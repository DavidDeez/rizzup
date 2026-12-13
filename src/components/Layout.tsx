import {
  BarChart3,
  Flame,
  Home,
  Settings,
  Users,
} from 'lucide-react';
import type { NavTab } from '../types/models';
import { useApp } from '../context/AppContext';
import { BurningFlameLogo } from './BurningFlameLogo';

interface LayoutProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'home', icon: Home },
  { id: 'people', label: 'people', icon: Users },
  { id: 'progress', label: 'progress', icon: BarChart3 },
];

export function Layout({
  activeTab,
  onSelectTab,
  onOpenSettings,
  children,
}: LayoutProps) {
  const { streakStats, xpStats } = useApp();

  return (
    <div className="min-h-screen flex justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile-first phone shell */}
      <div
        className="w-full max-w-md min-h-screen flex flex-col sm:border-x relative"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Quiet Top Header */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-primary) 92%, transparent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-3">
            <BurningFlameLogo size="sm" />
            <div className="leading-tight">
              <span className="font-display text-base font-semibold block">rizzup</span>
              <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                lvl {xpStats.level} · {xpStats.totalXp} xp
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-subtle)',
                color: streakStats.currentStreak > 0 ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <Flame className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{streakStats.currentStreak}d</span>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open settings"
              className="rounded-lg p-2 transition-colors hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Settings className="h-4.5 w-4.5" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        {/* Scrollable Screen Content */}
        <main className="flex-1 min-w-0 px-4 py-5 pb-24">
          {children}
        </main>

        {/* Fixed Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t px-3 py-2 backdrop-blur-lg"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 95%, transparent)',
            borderColor: 'var(--border-subtle)',
            paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
          }}
        >
          <div className="grid grid-cols-3 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                activeTab === item.id ||
                (item.id === 'people' && activeTab === 'approaches');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors"
                  style={{
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                  }}
                >
                  <Icon
                    className="h-4.5 w-4.5"
                    strokeWidth={1.75}
                    style={{ color: active ? 'var(--accent-primary)' : 'currentColor' }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
