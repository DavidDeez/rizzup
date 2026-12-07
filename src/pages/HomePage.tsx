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
  Target,
  TrendingUp,
  Trophy,
  Zap,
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
  onOpenApproachModal: () => void;
  onOpenLiveCoach: () => void;
  onEditApproach: (approach: Approach) => void;
  onNavigate: (tab: NavTab) => void;
}

export function HomePage({
  onOpenApproachModal,
  onOpenLiveCoach,
  onEditApproach,
  onNavigate,
}: HomePageProps) {
  const { data, todayKey, streakStats, xpStats, isQuotaReminderDue, toggleDailyChallenge } = useApp();

  const quota = data.settings.dailyQuota;
  const remaining = Math.max(0, quota - streakStats.todayCount);
  const progressRatio = Math.min(1, streakStats.todayCount / Math.max(1, quota));
  const ringRadius = 52;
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
        .slice(0, 5),
    [data.approaches]
  );

  const missionSubtext = streakStats.todayQuotaMet
    ? 'Daily mission complete. Keep the momentum going or rest strong.'
    : remaining === 1
      ? 'One more conversation to complete today’s mission.'
      : `${remaining} more conversations to complete today’s mission.`;

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            {greeting}
          </p>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Today’s mission
          </h1>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Zap className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
          <span>{xpStats.totalXp.toLocaleString()} XP</span>
          <span style={{ color: 'var(--text-muted)' }}>|</span>
          <span style={{ color: 'var(--accent-primary)' }}>Lvl {xpStats.level}</span>
        </div>
      </div>

      {/* Daily Quota Reminder Banner */}
      {isQuotaReminderDue && !streakStats.todayQuotaMet && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-ring)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BellRing className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <p className="text-xs sm:text-sm font-semibold">
              Daily quota reminder: {remaining} {remaining === 1 ? 'approach' : 'approaches'} left today to keep your {streakStats.currentStreak}-day streak alive.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLiveCoach}
            className="shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Go now
          </button>
        </div>
      )}

      {/* Hero Mission Card */}
      <section
        className="relative overflow-hidden rounded-3xl border p-6 sm:p-7"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: streakStats.todayQuotaMet ? 'var(--accent-ring)' : 'var(--border-subtle)',
          backgroundImage: streakStats.todayQuotaMet
            ? 'radial-gradient(circle at 90% 10%, rgba(249, 115, 22, 0.16), transparent 55%)'
            : 'radial-gradient(circle at 90% 10%, rgba(245, 158, 11, 0.08), transparent 50%)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
          {/* Fitness-style Radial Ring */}
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="10"
              />
              <circle
                cx="64"
                cy="64"
                r={ringRadius}
                fill="none"
                stroke="url(#missionRingGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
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
              <span className="font-display text-3xl font-extrabold leading-none">
                {streakStats.todayCount}
                <span className="text-lg font-bold" style={{ color: 'var(--text-muted)' }}>
                  /{quota}
                </span>
              </span>
              <span className="mt-1 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                approaches
              </span>
            </div>
          </div>

          {/* Mission Copy & Primary CTA */}
          <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <Flame className="h-4 w-4" />
              {streakStats.currentStreak}-day streak
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {streakStats.todayCount} / {quota} approaches completed
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                {missionSubtext}
              </p>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenLiveCoach}
                className="inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold tracking-wide text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  boxShadow: '0 10px 26px rgba(249, 115, 22, 0.35)',
                }}
              >
                <Radar className="h-4 w-4 stroke-[2.5]" />
                ABOUT TO APPROACH
              </button>
              <button
                type="button"
                onClick={onOpenApproachModal}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-bold transition-colors hover:bg-white/5"
                style={{
                  borderColor: 'var(--accent-ring)',
                  color: 'var(--accent-primary)',
                  backgroundColor: 'var(--accent-soft)',
                }}
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                LOG AN APPROACH
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Core Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatTile
          icon={<Flame className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />}
          label="Current streak"
          value={`${streakStats.currentStreak} ${streakStats.currentStreak === 1 ? 'day' : 'days'}`}
          subtext={streakStats.todayQuotaMet ? 'Secured today' : 'Log to lock in'}
        />
        <StatTile
          icon={<Trophy className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />}
          label="Longest streak"
          value={`${streakStats.longestStreak} ${streakStats.longestStreak === 1 ? 'day' : 'days'}`}
          subtext="Personal best"
        />
        <StatTile
          icon={<Target className="h-4 w-4" style={{ color: 'var(--success)' }} />}
          label="Total approaches"
          value={String(data.approaches.length)}
          subtext={`${streakStats.totalCompletedDays} missions won`}
        />
        <StatTile
          icon={<TrendingUp className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />}
          label="Confidence"
          value={`${xpStats.confidenceScore}/100`}
          subtext={`Lvl ${xpStats.level} · ${xpStats.levelTitle}`}
        />
      </section>

      {/* Daily Motivation & Daily Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Motivation */}
        <div
          className="rounded-3xl border p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-amber)' }}>
            <Quote className="h-4 w-4" />
            Daily mindset
          </div>
          <p className="font-display text-lg font-bold leading-snug">
            “{motivation}”
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>Level {xpStats.level} progress</span>
              <span>
                {xpStats.currentLevelXp} / {xpStats.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-input)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${xpStats.levelProgressPct}%`,
                  background: 'linear-gradient(90deg, #F97316, #FBBF24)',
                  transition: 'transform 0.3s ease',
                }}
              />
            </div>
          </div>
        </div>

        {/* Daily Challenge */}
        <div
          className="rounded-3xl border p-5 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: challengeDone ? 'var(--success)' : 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              <Sparkles className="h-4 w-4" />
              Daily challenge
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-bold"
              style={{
                backgroundColor: challengeDone ? 'var(--success-soft)' : 'var(--accent-soft)',
                color: challengeDone ? 'var(--success)' : 'var(--accent-primary)',
              }}
            >
              {challengeDone ? 'Completed +25 XP' : '+25 XP'}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold">{dailyChallenge.title}</h3>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {dailyChallenge.tip}
            </p>
          </div>

          <button
            type="button"
            onClick={toggleDailyChallenge}
            className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors"
            style={{
              backgroundColor: challengeDone ? 'var(--success-soft)' : 'var(--bg-input)',
              borderColor: challengeDone ? 'var(--success)' : 'var(--border-strong)',
              color: challengeDone ? 'var(--success)' : 'var(--text-primary)',
            }}
          >
            {challengeDone ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Challenge completed
              </>
            ) : (
              <>
                <Circle className="h-4 w-4" />
                Mark challenge done
              </>
            )}
          </button>
        </div>
      </section>

      {/* Weekly Activity Chart & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Weekly Chart */}
        <div
          className="lg:col-span-3 rounded-3xl border p-5 sm:p-6 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold">Weekly activity</h3>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Last 7 days · Daily quota: {quota}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              Full stats
            </button>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-3 items-end h-44">
            {weeklyDays.map((day) => {
              const heightPct = day.count === 0 ? 6 : Math.max(14, Math.round((day.count / maxWeeklyCount) * 100));
              return (
                <div key={day.key} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span
                    className="text-xs font-bold"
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
                    className="w-full max-w-[34px] flex-1 flex items-end rounded-xl p-1"
                    style={{ backgroundColor: 'var(--bg-input)' }}
                  >
                    <div
                      className="w-full rounded-lg"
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
                    className="text-[11px] font-semibold"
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
        </div>

        {/* Recent Activity */}
        <div
          className="lg:col-span-2 rounded-3xl border p-5 sm:p-6 flex flex-col"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-base font-bold">Recent activity</h3>
            {data.approaches.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('approaches')}
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                View all
              </button>
            )}
          </div>

          {recentApproaches.length === 0 ? (
            <div
              className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <Flame className="h-7 w-7 mb-2" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-sm font-semibold">No approaches logged yet</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Log your first conversation to ignite your streak.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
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
                      <span className="truncate text-sm font-semibold">
                        {item.personName || 'Anonymous approach'}
                      </span>
                      <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {formatRelativeDate(item.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <span className="truncate">{outcomeMeta?.shortLabel}</span>
                      <span className="shrink-0">{formatDisplayTime(item.timestamp)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatTile({
  icon,
  label,
  value,
  subtext,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <div
      className="rounded-3xl border p-4 sm:p-5"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-2 font-display text-xl sm:text-2xl font-extrabold tracking-tight">
        {value}
      </div>
      <div className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
        {subtext}
      </div>
    </div>
  );
}
