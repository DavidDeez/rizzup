import { useMemo } from 'react';
import {
  BellRing,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Quote,
  Radar,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatDisplayTime,
  formatRelativeDate,
  formatShortDay,
  getLastNDays,
  getTimeOfDayGreeting,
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
  const { data, todayKey, streakStats, isQuotaReminderDue, toggleDailyChallenge } = useApp();

  const quota = data.settings.dailyQuota;
  const remaining = Math.max(0, quota - streakStats.todayCount);
  const progressRatio = Math.min(1, streakStats.todayCount / Math.max(1, quota));
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressRatio);

  const greeting = getTimeOfDayGreeting();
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
    ? 'Daily mission complete. Great work today.'
    : remaining === 1
      ? '1 more conversation to complete today.'
      : `${remaining} more conversations to complete today.`;

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <div>
        <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          {greeting}{userName && userName !== 'Guest' ? `, ${userName}` : ''}
        </p>
        <h1 className="text-2xl font-extrabold">today’s mission</h1>
      </div>

      {/* Daily Quota Reminder Banner */}
      {isQuotaReminderDue && !streakStats.todayQuotaMet && (
        <div
          className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-ring)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <BellRing className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <p className="text-xs font-semibold leading-snug">
              {remaining} {remaining === 1 ? 'approach' : 'approaches'} left today!
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLiveCoach}
            className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            go now
          </button>
        </div>
      )}

      {/* Main Mission Card */}
      <section
        className="rounded-3xl border p-5 space-y-5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: streakStats.todayQuotaMet ? 'var(--accent-ring)' : 'var(--border-subtle)',
          backgroundImage:
            'radial-gradient(circle at 90% 10%, rgba(249, 115, 22, 0.14), transparent 55%)',
        }}
      >
        <div className="flex items-center gap-5">
          {/* Compact Radial Ring */}
          <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
            <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="9"
              />
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                stroke="url(#missionRingGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <defs>
                <linearGradient id="missionRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="50%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-2xl font-extrabold leading-none">
                {streakStats.todayCount}
                <span className="text-base font-bold" style={{ color: 'var(--text-muted)' }}>
                  /{quota}
                </span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                done
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <Flame className="h-3.5 w-3.5" />
              {streakStats.currentStreak}-day streak
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {missionSubtext}
            </p>
          </div>
        </div>

        {/* Big Mobile Thumb Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onOpenLiveCoach}
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-lg transition-transform active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              boxShadow: '0 8px 24px rgba(249, 115, 22, 0.35)',
            }}
          >
            <Radar className="h-4 w-4 stroke-[2.5]" />
            about to approach
          </button>

          <button
            type="button"
            onClick={onOpenApproachModal}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-bold transition-colors hover:bg-white/5"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Plus className="h-4 w-4" />
            log an approach
          </button>
        </div>
      </section>

      {/* Simple 3-Stat Row */}
      <section className="grid grid-cols-3 gap-2.5">
        <CompactStat label="streak" value={`${streakStats.currentStreak}d`} accent />
        <CompactStat label="best" value={`${streakStats.longestStreak}d`} />
        <CompactStat label="total" value={String(data.approaches.length)} />
      </section>

      {/* Daily Challenge & Mindset */}
      <section
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: challengeDone ? 'var(--success)' : 'var(--border-subtle)',
        }}
      >
        <div className="flex items-start gap-2.5">
          <Quote className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-amber)' }} />
          <p className="text-xs font-semibold leading-relaxed">“{motivation}”</p>
        </div>

        <div
          className="flex items-center justify-between gap-3 border-t pt-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
              <Sparkles className="h-3.5 w-3.5" />
              daily challenge (+25 xp)
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {dailyChallenge.title}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleDailyChallenge}
            aria-label={challengeDone ? 'Unmark daily challenge' : 'Complete daily challenge'}
            className="shrink-0 rounded-xl p-2 transition-colors"
            style={{
              backgroundColor: challengeDone ? 'var(--success-soft)' : 'var(--bg-input)',
              color: challengeDone ? 'var(--success)' : 'var(--text-muted)',
            }}
          >
            {challengeDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
          </button>
        </div>
      </section>

      {/* Compact 7-Day Activity */}
      <section
        className="rounded-3xl border p-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold">last 7 days</h2>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            stats
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 items-end h-28">
          {weeklyDays.map((day) => {
            const heightPct =
              day.count === 0 ? 8 : Math.max(18, Math.round((day.count / maxWeeklyCount) * 100));
            return (
              <div key={day.key} className="flex flex-col items-center gap-1 h-full justify-end">
                <span
                  className="text-[11px] font-bold"
                  style={{
                    color: day.quotaMet
                      ? 'var(--accent-primary)'
                      : day.count > 0
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)',
                  }}
                >
                  {day.count}
                </span>
                <div
                  className="w-full max-w-[26px] flex-1 flex items-end rounded-lg p-0.5"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <div
                    className="w-full rounded-md"
                    style={{
                      height: `${heightPct}%`,
                      background: day.quotaMet
                        ? 'linear-gradient(180deg, #FBBF24, #F97316)'
                        : day.count > 0
                          ? 'rgba(249, 115, 22, 0.45)'
                          : 'var(--border-subtle)',
                    }}
                  />
                </div>
                <span
                  className="text-[10px] font-bold"
                  style={{
                    color: day.isToday ? 'var(--accent-primary)' : 'var(--text-secondary)',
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
          className="rounded-3xl border p-4 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">recent</h2>
            <button
              type="button"
              onClick={() => onNavigate('approaches')}
              className="text-xs font-semibold"
              style={{ color: 'var(--accent-primary)' }}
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
                className="w-full rounded-2xl border p-3 text-left transition-colors hover:bg-white/[0.03]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold">
                    {item.personName || 'Anonymous'}
                  </span>
                  <span className="shrink-0 text-[10px]" style={{ color: 'var(--text-muted)' }}>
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
      className="rounded-2xl border px-3 py-3 text-center"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="font-display text-xl font-extrabold leading-none"
        style={{ color: accent ? 'var(--accent-primary)' : 'var(--text-primary)' }}
      >
        {value}
      </div>
      <div className="mt-1 text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>
    </div>
  );
}
