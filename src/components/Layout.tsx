import {
  BarChart3,
  Flame,
  Home,
  MessageCircle,
  Settings,
  Users,
} from 'lucide-react';
import type { NavTab } from '../types/models';
import { useApp } from '../context/AppContext';

interface LayoutProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'approaches', label: 'Logs', icon: MessageCircle },
  { id: 'people', label: 'People', icon: Users },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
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
      {/* Mobile-first phone container */}
      <div
        className="w-full max-w-md min-h-screen flex flex-col sm:border-x relative"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Top Bar */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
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
            <div>
              <span className="font-display text-lg font-extrabold leading-none block">rizzup</span>
              <span className="text-[10px] leading-none" style={{ color: 'var(--text-muted)' }}>
                lvl {xpStats.level} · {xpStats.totalXp} xp
              </span>
            </div>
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
              {streakStats.currentStreak}d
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

        {/* Scrollable Screen Content */}
        <main className="flex-1 min-w-0 px-4 py-4 pb-24">
          {children}
        </main>

        {/* Fixed Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t px-2 py-2 backdrop-blur-lg"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 94%, transparent)',
            borderColor: 'var(--border-subtle)',
            paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
          }}
        >
          <div className="grid grid-cols-4 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition-colors"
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
    </div>
  );
}
