import type { Approach, DailyActivity, UserSettings } from '../types/models';
import { addDays, getTodayKey, toLocalDateKey } from './dates';
import { XP_VALUES, hasContactBonus } from './xp';

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  todayCount: number;
  todayQuotaMet: boolean;
  todayFrozen: boolean;
  freezesAvailable: number;
  totalCompletedDays: number;
  dailyCompletionRate: number; // 0 - 100
  activityByDate: Record<string, DailyActivity>;
}

export function computeStreakStats(
  approaches: Approach[],
  completedChallengeDates: string[],
  settings: UserSettings,
  longestStreakRecord: number,
  todayKey: string = getTodayKey(),
  frozenDates: string[] = []
): StreakStats {
  const quota = Math.max(1, settings.dailyQuota || 2);
  const challengeSet = new Set(completedChallengeDates);
  const resetTimestamp = settings.streakResetAt ? new Date(settings.streakResetAt).getTime() : null;

  // Group all approaches by localDate
  const allCounts: Record<string, number> = {};
  const activeCounts: Record<string, number> = {};
  const contactBonusCounts: Record<string, number> = {};

  for (const approach of approaches) {
    const dateKey = approach.localDate || toLocalDateKey(approach.timestamp);
    allCounts[dateKey] = (allCounts[dateKey] || 0) + 1;

    if (hasContactBonus(approach.outcome)) {
      contactBonusCounts[dateKey] = (contactBonusCounts[dateKey] || 0) + 1;
    }

    const ts = new Date(approach.timestamp).getTime();
    if (!resetTimestamp || ts >= resetTimestamp) {
      activeCounts[dateKey] = (activeCounts[dateKey] || 0) + 1;
    }
  }

  // Build DailyActivity map for all dates with any activity
  const allDateKeys = new Set<string>([
    ...Object.keys(allCounts),
    ...completedChallengeDates,
  ]);

  const activityByDate: Record<string, DailyActivity> = {};
  const metDateKeys: string[] = [];

  for (const dateKey of allDateKeys) {
    const count = allCounts[dateKey] || 0;
    const quotaMet = count >= quota;
    const challengeCompleted = challengeSet.has(dateKey);
    const contactBonuses = contactBonusCounts[dateKey] || 0;

    const xpEarned =
      count * XP_VALUES.APPROACH +
      contactBonuses * XP_VALUES.CONTACT_EXCHANGE +
      (quotaMet ? XP_VALUES.DAILY_QUOTA : 0) +
      (challengeCompleted ? XP_VALUES.DAILY_CHALLENGE : 0);

    activityByDate[dateKey] = {
      date: dateKey,
      approachCount: count,
      quotaMet,
      xpEarned,
      challengeCompleted,
    };

    if (quotaMet) {
      metDateKeys.push(dateKey);
    }
  }

  // Compute active current streak (respecting optional resetTimestamp and earned frozen rest days)
  const frozenSet = new Set(frozenDates);
  const activeMetSet = new Set<string>();
  for (const [dateKey, count] of Object.entries(activeCounts)) {
    if (count >= quota) {
      activeMetSet.add(dateKey);
    }
  }

  const todayCount = allCounts[todayKey] || 0;
  const todayQuotaMet = todayCount >= quota;
  const todayFrozen = frozenSet.has(todayKey);

  // A frozen day bridges consecutive active days without inflating completed mission days
  let currentStreak = 0;
  const yesterdayKey = addDays(todayKey, -1);

  if (activeMetSet.has(todayKey) || frozenSet.has(todayKey)) {
    let cursor = todayKey;
    while (activeMetSet.has(cursor) || frozenSet.has(cursor)) {
      if (activeMetSet.has(cursor)) currentStreak += 1;
      cursor = addDays(cursor, -1);
    }
  } else if (activeMetSet.has(yesterdayKey) || frozenSet.has(yesterdayKey)) {
    let cursor = yesterdayKey;
    while (activeMetSet.has(cursor) || frozenSet.has(cursor)) {
      if (activeMetSet.has(cursor)) currentStreak += 1;
      cursor = addDays(cursor, -1);
    }
  }

  const freezesEarned = Math.floor(metDateKeys.length / 7);
  const freezesAvailable = Math.max(0, freezesEarned - frozenDates.length);

  // Compute longest streak across all historical met days
  metDateKeys.sort();
  let computedLongest = 0;
  let running = 0;
  let prevKey: string | null = null;

  for (const key of metDateKeys) {
    if (prevKey && addDays(prevKey, 1) === key) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > computedLongest) {
      computedLongest = running;
    }
    prevKey = key;
  }

  const longestStreak = Math.max(computedLongest, currentStreak, longestStreakRecord);

  // Daily completion rate: % of days since first activity (up to today) where quota was met
  let dailyCompletionRate = 0;
  const sortedApproachDates = Object.keys(allCounts).sort();
  if (sortedApproachDates.length > 0) {
    const firstDate = sortedApproachDates[0];
    let totalDays = 0;
    let cursor = firstDate;
    while (cursor <= todayKey && totalDays < 3650) {
      totalDays += 1;
      cursor = addDays(cursor, 1);
    }
    if (totalDays > 0) {
      dailyCompletionRate = Math.min(100, Math.round((metDateKeys.length / totalDays) * 100));
    }
  }

  return {
    currentStreak,
    longestStreak,
    todayCount,
    todayQuotaMet,
    todayFrozen,
    freezesAvailable,
    totalCompletedDays: metDateKeys.length,
    dailyCompletionRate,
    activityByDate,
  };
}

export function getMilestoneTier(streak: number): 3 | 7 | 14 | 30 | 100 | null {
  if (streak === 100) return 100;
  if (streak === 30) return 30;
  if (streak === 14) return 14;
  if (streak === 7) return 7;
  if (streak === 3) return 3;
  return null;
}
