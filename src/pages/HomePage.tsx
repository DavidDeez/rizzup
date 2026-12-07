import { useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Radar,
  Snowflake,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InstallAppBanner } from '../components/InstallAppBanner';
import {
  formatDisplayTime,
  formatRelativeDate,
  formatShortDay,
  getLastNDays,
} from '../lib/dates';
import { getDailyChallenge, getDailyMotivation } from '../lib/motivation';
import { APPROACH_OUTCOMES, type Approach, type NavTab } from '../types/models';

interface HomePageProps {
  userName: string;
  onOpenApproachModal: () => void;
  onOpenLiveCoach: () => void;
  onEditApproach: (approach: Approach) => void;
  onNavigate: (tab: NavTab) => void;
}

export function HomePage({
  userName,
  onOpenApproachModal,
  onOpenLiveCoach,
  onEditApproach,
  onNavigate,
}: HomePageProps) {
  const {
    data,
    todayKey,
    streakStats,
    isQuotaReminderDue,
    toggleDailyChallenge,
    activateStreakFreeze,
    updateSettings,
  } = useApp();

  const quota = data.settings.dailyQuota;
  const remaining = Math.max(0, quota - streakStats.todayCount);
  const progressRatio = Math.min(1, streakStats.todayCount / Math.max(1, quota));
  const ringRadius = 44;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const motivation = getDailyMotivation(todayKey, data.settings.motivationStyle);
  const dailyChallenge = getDailyChallenge(todayKey);
  const challengeDone = data.completedChallengeDates.includes(todayKey);

  const weeklyDays = useMemo(() => {
    const keys = getLastNDays(7, todayKey);
    return keys.map((key) => {
      const activity = streakStats.activityByDate[key];
      return {
        key,
        label: formatShortDay(key),
        count: activity?.approachCount || 0,
        quotaMet: Boolean(activity?.quotaMet),
        isToday: key === todayKey,
      };
    });
  }, [todayKey, streakStats.activityByDate]);

  const maxWeeklyCount = Math.max(quota, ...weeklyDays.map((d) => d.count), 2);

  const recentApproaches = useMemo(
    () =>
      [...data.approaches]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 3),
    [data.approaches]
  );

  const missionSubtext = streakStats.todayQuotaMet
    ? 'daily quota complete'
    : remaining === 1
      ? '1 more conversation to complete today'
      : `${remaining} more conversations to complete today`;

  return (
    <div className="space-y-4">
      {/* Context Header */}
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-xl font-semibold">today’s mission</h1>
        {userName && userName !== 'Guest' && (
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {userName}
          </span>
        )}
      </div>

      {/* Install on Phone Banner */}
      <InstallAppBanner />

      {/* Daily Quota Reminder Banner */}
      {isQuotaReminderDue && !streakStats.todayQuotaMet && (
        <div
          className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--accent-ring)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="h-4 w-4 shrink-0" strokeWidth={1.75} style={{ color: 'var(--accent-primary)' }} />
            <p className="text-xs font-medium leading-snug tabular-nums">
              {remaining} {remaining === 1 ? 'approach' : 'approaches'} left today
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLiveCoach}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:opacity-95"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            go now
          </button>
        </div>
      )}

      {/* Main Mission Card (The Moment) */}
      <section
        className="rounded-2xl border p-5 space-y-5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: streakStats.todayQuotaMet ? 'var(--accent-ring)' : 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-5">
          {/* Progress Ring */}
          <div className="relative flex h-26 w-26 shrink-0 items-center justify-center">
            <svg className="h-26 w-26 -rotate-90" viewBox="0 0 104 104" aria-hidden="true">
              <circle
                cx="52"
                cy="52"
                r={ringRadius}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="7"
              />
              <circle
                cx="52"
                cy="52"
                r={ringRadius}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 0.45s var(--ease-ui)' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
              <span className="font-display text-2xl font-semibold leading-none">
                {streakStats.todayCount}
                <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                  /{quota}
                </span>
              </span>
              <span className="mt-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                done
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
              <Flame className="h-4 w-4" strokeWidth={1.75} />
              <span>{streakStats.currentStreak}-day streak</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {missionSubtext}
            </p>
          </div>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onOpenLiveCoach}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-colors hover:opacity-95 active:scale-[0.99]"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <Radar className="h-4 w-4" strokeWidth={1.75} />
            about to approach
          </button>

          <button
            type="button"
            onClick={onOpenApproachModal}
            className="flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-colors hover:bg-white/5"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            log an approach
          </button>

          {streakStats.todayFrozen ? (
            <div
              className="flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Snowflake className="h-3.5 w-3.5" strokeWidth={1.75} />
              streak freeze active today
            </div>
          ) : !streakStats.todayQuotaMet && streakStats.freezesAvailable > 0 ? (
            <button
              type="button"
              onClick={activateStreakFreeze}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition-colors hover:bg-white/5"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <Snowflake className="h-3.5 w-3.5" strokeWidth={1.75} />
              use streak freeze ({streakStats.freezesAvailable} left)
            </button>
          ) : null}
        </div>
      </section>

      {/* Compact 3-Stat Row */}
      <section className="grid grid-cols-3 gap-2">
        <CompactStat label="streak" value={`${streakStats.currentStreak}d`} accent />
        <CompactStat label="best" value={`${streakStats.longestStreak}d`} />
        <CompactStat label="total" value={String(data.approaches.length)} />
      </section>

      {/* Daily Mindset & Challenge */}
      <section
        className="rounded-2xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: challengeDone ? 'var(--success)' : 'var(--border-subtle)',
        }}
      >
        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          “{motivation}”
        </p>

        <div
          className="flex items-center justify-between gap-3 border-t pt-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
              daily challenge · +25 xp
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {dailyChallenge.title.replace(/\.$/, '')}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleDailyChallenge}
            aria-label={challengeDone ? 'Unmark daily challenge' : 'Complete daily challenge'}
            className="shrink-0 rounded-lg border p-2 transition-colors hover:bg-white/5"
            style={{
              backgroundColor: challengeDone ? 'var(--success-soft)' : 'var(--bg-input)',
              borderColor: challengeDone ? 'var(--success)' : 'var(--border-subtle)',
              color: challengeDone ? 'var(--success)' : 'var(--text-muted)',
            }}
          >
            {challengeDone ? (
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Circle className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </section>

      {/* Daily Approach Quota */}
      <section
        className="rounded-2xl border p-4 space-y-2.5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="home-daily-quota" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            daily approach quota
          </label>
          <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
            {quota} / day
          </span>
        </div>
        <input
          id="home-daily-quota"
          type="range"
          min={1}
          max={10}
          value={quota}
          onChange={(e) => updateSettings({ dailyQuota: Number(e.target.value) })}
          className="w-full accent-orange-500 cursor-pointer"
        />
      </section>

      {/* 7-Day Activity */}
      <section
        className="rounded-2xl border p-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            last 7 days
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-medium transition-colors hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            full stats
          </button>
        </div>
        <div className="grid grid-cols-7 gap-2 items-end h-28">
          {weeklyDays.map((day) => {
            const heightPct =
              day.count === 0 ? 6 : Math.max(16, Math.round((day.count / maxWeeklyCount) * 100));
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span
                  className="text-[11px] font-medium tabular-nums"
                  style={{
                    color: day.quotaMet
                      ? 'var(--accent-primary)'
                      : day.count > 0
                        ? 'var(--text-secondary)'
                        : 'var(--text-muted)',
                  }}
                >
                  {day.count}
                </span>
                <div
                  className="w-full max-w-[24px] flex-1 flex items-end rounded-md p-0.5"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <div
                    className="w-full rounded-sm"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: day.quotaMet
                        ? 'var(--accent-primary)'
                        : day.count > 0
                          ? 'rgba(249, 115, 22, 0.35)'
                          : 'var(--border-subtle)',
                    }}
                  />
                </div>
                <span
                  className="text-[11px] font-medium"
                  style={{
                    color: day.isToday ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      {recentApproaches.length > 0 && (
        <section
          className="rounded-2xl border p-4 space-y-2"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between pb-1">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              recent
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('approaches')}
              className="text-xs font-medium transition-colors hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              see all
            </button>
          </div>
          {recentApproaches.map((item) => {
            const outcomeMeta = APPROACH_OUTCOMES.find((o) => o.value === item.outcome);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEditApproach(item)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold">
                    {item.personName || 'anonymous'}
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatRelativeDate(item.timestamp)} · {formatDisplayTime(item.timestamp)}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {outcomeMeta?.shortLabel}
                  {typeof item.rating === 'number' ? ` · ${item.rating}/10` : ''}
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
}

function CompactStat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className="rounded-xl border px-3 py-3 text-center"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="font-display text-lg font-semibold leading-none tabular-nums"
        style={{ color: accent ? 'var(--accent-primary)' : 'var(--text-primary)' }}
      >
        {value}
      </div>
      <div className="mt-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        {label}
      </div>
    </div>
  );
}
