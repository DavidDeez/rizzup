import type { Approach, ApproachOutcome, DailyActivity, UserSettings } from '../types/models';
import { getWeekStartKey } from './dates';

export const XP_VALUES = {
  APPROACH: 50,
  DAILY_QUOTA: 100,
  CONTACT_EXCHANGE: 25,
  DAILY_CHALLENGE: 25,
  WEEKLY_CHALLENGE: 200,
} as const;

export function hasContactBonus(outcome: ApproachOutcome): boolean {
  return outcome === 'exchanged_numbers' || outcome === 'exchanged_social';
}

export interface XpStats {
  totalXp: number;
  level: number;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  levelProgressPct: number;
  confidenceScore: number; // 0 - 100
  weeklyChallengesCompleted: number;
  currentWeekMetDays: number;
  weeklyChallengeTargetDays: number;
  currentWeekCompleted: boolean;
}

const LEVEL_TITLES = [
  'Observer',
  'Icebreaker',
  'Initiator',
  'Connector',
  'Social Athlete',
  'Magnetic',
  'Unshakeable',
  'Catalyst',
  'Vanguard',
  'Master of Presence',
];

export function xpForLevel(level: number): number {
  // Progressive curve: L1->L2 = 250, L2->L3 = 350, L3->L4 = 450...
  return 150 + level * 100;
}

export function computeXpStats(
  approaches: Approach[],
  activityByDate: Record<string, DailyActivity>,
  settings: UserSettings,
  currentStreak: number,
  todayKey: string
): XpStats {
  // Sum daily activity XP
  let totalXp = 0;
  const metDaysByWeek: Record<string, number> = {};

  for (const activity of Object.values(activityByDate)) {
    totalXp += activity.xpEarned;
    if (activity.quotaMet) {
      const weekKey = getWeekStartKey(activity.date);
      metDaysByWeek[weekKey] = (metDaysByWeek[weekKey] || 0) + 1;
    }
  }

  // Weekly challenge: complete daily quota on at least 5 days in a calendar week -> +200 XP
  const weeklyChallengeTargetDays = 5;
  let weeklyChallengesCompleted = 0;
  for (const metCount of Object.values(metDaysByWeek)) {
    if (metCount >= weeklyChallengeTargetDays) {
      weeklyChallengesCompleted += 1;
      totalXp += XP_VALUES.WEEKLY_CHALLENGE;
    }
  }

  const currentWeekKey = getWeekStartKey(todayKey);
  const currentWeekMetDays = metDaysByWeek[currentWeekKey] || 0;
  const currentWeekCompleted = currentWeekMetDays >= weeklyChallengeTargetDays;

  // Calculate Level from totalXp
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }

  const nextLevelXp = xpForLevel(level);
  const levelProgressPct = Math.min(100, Math.round((remaining / nextLevelXp) * 100));
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  // Confidence score (0-100): transparent formula anchored on startingConfidence + real progress
  const baseConfidence = Math.max(10, Math.min(60, (settings.startingConfidence || 4) * 6));
  const approachBoost = Math.min(25, approaches.length * 0.5);
  const streakBoost = Math.min(15, currentStreak * 1.5);
  const confidenceScore = Math.min(100, Math.round(baseConfidence + approachBoost + streakBoost));

  return {
    totalXp,
    level,
    levelTitle,
    currentLevelXp: remaining,
    nextLevelXp,
    levelProgressPct,
    confidenceScore,
    weeklyChallengesCompleted,
    currentWeekMetDays,
    weeklyChallengeTargetDays,
    currentWeekCompleted,
  };
}
