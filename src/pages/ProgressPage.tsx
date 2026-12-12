import { useMemo } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Crown,
  Flame,
  Footprints,
  Lock,
  Share2,
  Shield,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLastNDays } from '../lib/dates';
import type { Achievement } from '../types/models';
import type { AuthUser } from '../lib/auth';
import { PeersSection } from '../components/PeersSection';

const ACHIEVEMENT_ICONS: Record<Achievement['icon'], typeof Flame> = {
  footprints: Footprints,
  target: Target,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  award: Award,
  trophy: Trophy,
  star: Star,
  shield: Shield,
};

interface ProgressPageProps {
  user: AuthUser;
  onOpenShareCard: () => void;
}

export function ProgressPage({ user, onOpenShareCard }: ProgressPageProps) {
  const { data, todayKey, streakStats, xpStats, achievements } = useApp();

  const { weeklyApproaches, monthlyApproaches, last30Days } = useMemo(() => {
    const last7Keys = new Set(getLastNDays(7, todayKey));
    const last30Keys = getLastNDays(30, todayKey);
    const last30Set = new Set(last30Keys);

    let weekCount = 0;
    let monthCount = 0;

    for (const app of data.approaches) {
      if (last7Keys.has(app.localDate)) weekCount += 1;
      if (last30Set.has(app.localDate)) monthCount += 1;
    }

    const days = last30Keys.map((dateKey) => {
      const act = streakStats.activityByDate[dateKey];
      return {
        dateKey,
        count: act?.approachCount || 0,
        quotaMet: Boolean(act?.quotaMet),
        isToday: dateKey === todayKey,
      };
    });

    return {
      weeklyApproaches: weekCount,
      monthlyApproaches: monthCount,
      last30Days: days,
    };
  }, [data.approaches, streakStats.activityByDate, todayKey]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">progress</h1>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            streaks, xp and milestones
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenShareCard}
          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          share card
        </button>
      </div>

      {/* Level & Confidence Hero */}
      <section className="grid grid-cols-1 gap-3.5">
        <div
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                level {xpStats.level} · {xpStats.levelTitle}
              </span>
              <div className="mt-1 font-display text-2xl font-semibold tabular-nums">
                {xpStats.totalXp.toLocaleString()} xp
              </div>
            </div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-primary)',
              }}
            >
              <Zap className="h-5 w-5" strokeWidth={1.75} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>Next level ({xpStats.level + 1})</span>
              <span>
                {xpStats.currentLevelXp} / {xpStats.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-input)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${xpStats.levelProgressPct}%`,
                  background: 'linear-gradient(90deg, #F97316, #FBBF24)',
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" style={{ color: 'var(--success)' }} />
              Confidence score
            </span>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              {xpStats.confidenceScore} / 100
            </span>
          </div>
        </div>

        {/* Weekly Challenge Card */}
        <div
          className="rounded-3xl border p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: xpStats.currentWeekCompleted ? 'var(--success)' : 'var(--border-subtle)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold" style={{ color: 'var(--accent-amber)' }}>
                Weekly challenge
              </span>
              <h2 className="mt-1 text-lg font-extrabold tracking-tight">
                Complete {xpStats.weeklyChallengeTargetDays} daily missions this week
              </h2>
            </div>
            <span
              className="shrink-0 rounded-full px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: xpStats.currentWeekCompleted
                  ? 'var(--success-soft)'
                  : 'var(--accent-soft)',
                color: xpStats.currentWeekCompleted ? 'var(--success)' : 'var(--accent-primary)',
              }}
            >
              {xpStats.currentWeekCompleted ? 'Earned +200 XP' : '+200 XP'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>
                {xpStats.currentWeekMetDays} / {xpStats.weeklyChallengeTargetDays} days completed
              </span>
              <span>
                {xpStats.weeklyChallengesCompleted} weekly{' '}
                {xpStats.weeklyChallengesCompleted === 1 ? 'win' : 'wins'} total
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: xpStats.weeklyChallengeTargetDays }, (_, i) => {
                const filled = i < xpStats.currentWeekMetDays;
                return (
                  <div
                    key={i}
                    className="h-2.5 rounded-full"
                    style={{
                      background: filled
                        ? 'linear-gradient(90deg, #F97316, #FBBF24)'
                        : 'var(--bg-input)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            XP guide: +50 per approach · +100 daily mission · +25 contact exchange · +25 daily challenge · +200 weekly challenge.
          </p>
        </div>
      </section>

      {/* Core Stats Grid */}
      <section className="grid grid-cols-2 gap-2.5">
        <MetricCard label="Total approaches" value={String(data.approaches.length)} />
        <MetricCard label="Completion rate" value={`${streakStats.dailyCompletionRate}%`} />
        <MetricCard label="Current streak" value={`${streakStats.currentStreak}d`} accent />
        <MetricCard label="Longest streak" value={`${streakStats.longestStreak}d`} />
        <MetricCard label="Last 7 days" value={String(weeklyApproaches)} />
        <MetricCard label="Last 30 days" value={String(monthlyApproaches)} />
      </section>

      {/* Peer Tracking (Opt-In Friends) */}
      <PeersSection user={user} />

      {/* 30-Day Activity Calendar */}
      <section
        className="rounded-3xl border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="text-base font-bold">30-day consistency</h2>
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: 'var(--bg-input)' }} />
              None
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-orange-500/45" />
              Partial
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
              Quota met
            </span>
          </div>
        </div>

        <div className="grid grid-cols-10 gap-1.5">
          {last30Days.map((day) => (
            <div
              key={day.dateKey}
              title={`${day.dateKey}: ${day.count} ${day.count === 1 ? 'approach' : 'approaches'}${day.quotaMet ? ' (Mission complete)' : ''}`}
              className="aspect-square rounded-lg border flex items-center justify-center text-[10px] font-bold"
              style={{
                backgroundColor: day.quotaMet
                  ? 'var(--accent-primary)'
                  : day.count > 0
                    ? 'rgba(249, 115, 22, 0.35)'
                    : 'var(--bg-input)',
                borderColor: day.isToday ? 'var(--accent-gold)' : 'transparent',
                color: day.quotaMet || day.count > 0 ? '#ffffff' : 'var(--text-muted)',
              }}
            >
              {day.count > 0 ? day.count : ''}
            </div>
          ))}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold tracking-tight">Achievements</h2>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {unlockedCount} / {achievements.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {achievements.map((ach) => {
            const Icon = ACHIEVEMENT_ICONS[ach.icon];
            const pct = Math.min(100, Math.round((ach.progress / Math.max(1, ach.target)) * 100));
            return (
              <div
                key={ach.id}
                className="rounded-3xl border p-5 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: ach.unlocked ? 'var(--accent-ring)' : 'var(--border-subtle)',
                  opacity: ach.unlocked ? 1 : 0.78,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                    style={{
                      background: ach.unlocked
                        ? 'linear-gradient(135deg, #F97316, #F59E0B)'
                        : 'var(--bg-input)',
                      color: ach.unlocked ? '#ffffff' : 'var(--text-muted)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  {ach.unlocked ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--success-soft)',
                        color: 'var(--success)',
                      }}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Unlocked
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold">{ach.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {ach.description}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    <span>{ach.requirementLabel}</span>
                    <span>
                      {ach.progress} / {ach.target}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-input)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: ach.unlocked
                          ? 'linear-gradient(90deg, #22C55E, #16A34A)'
                          : 'linear-gradient(90deg, #F97316, #F59E0B)',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function MetricCard({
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
      className="rounded-2xl border p-4"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>
      <div
        className="mt-1.5 font-display text-2xl font-extrabold tracking-tight"
        style={{ color: accent ? 'var(--accent-primary)' : 'var(--text-primary)' }}
      >
        {value}
      </div>
    </div>
  );
}
