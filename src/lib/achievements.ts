import type { Achievement } from '../types/models';

export function computeAchievements(
  totalApproaches: number,
  totalCompletedDays: number,
  longestStreak: number
): Achievement[] {
  const defs: Array<{
    id: string;
    title: string;
    description: string;
    icon: Achievement['icon'];
    progress: number;
    target: number;
    requirementLabel: string;
  }> = [
    {
      id: 'first_approach',
      title: 'First Approach',
      description: 'Broke the inertia and logged your very first conversation.',
      icon: 'footprints',
      progress: totalApproaches,
      target: 1,
      requirementLabel: '1 approach',
    },
    {
      id: 'first_daily_mission',
      title: 'First Daily Mission',
      description: 'Completed your full daily approach quota for the first time.',
      icon: 'target',
      progress: totalCompletedDays,
      target: 1,
      requirementLabel: '1 daily mission',
    },
    {
      id: 'streak_3',
      title: '3-Day Streak',
      description: 'Showed up three calendar days in a row.',
      icon: 'flame',
      progress: longestStreak,
      target: 3,
      requirementLabel: '3-day streak',
    },
    {
      id: 'streak_7',
      title: '7-Day Streak',
      description: 'A full week of consistent social momentum.',
      icon: 'zap',
      progress: longestStreak,
      target: 7,
      requirementLabel: '7-day streak',
    },
    {
      id: 'streak_30',
      title: '30-Day Streak',
      description: 'A month of discipline. Approach anxiety has lost its grip.',
      icon: 'crown',
      progress: longestStreak,
      target: 30,
      requirementLabel: '30-day streak',
    },
    {
      id: 'approaches_50',
      title: '50 Approaches',
      description: 'Fifty real-world introductions under your belt.',
      icon: 'award',
      progress: totalApproaches,
      target: 50,
      requirementLabel: '50 approaches',
    },
    {
      id: 'approaches_100',
      title: '100 Approaches',
      description: 'Triple digits. Starting conversations is now second nature.',
      icon: 'trophy',
      progress: totalApproaches,
      target: 100,
      requirementLabel: '100 approaches',
    },
    {
      id: 'approaches_250',
      title: '250 Approaches',
      description: 'Relentless consistency and genuine social mastery.',
      icon: 'star',
      progress: totalApproaches,
      target: 250,
      requirementLabel: '250 approaches',
    },
    {
      id: 'approaches_500',
      title: '500 Approaches',
      description: 'Elite social confidence built one honest conversation at a time.',
      icon: 'shield',
      progress: totalApproaches,
      target: 500,
      requirementLabel: '500 approaches',
    },
  ];

  return defs.map((def) => ({
    ...def,
    progress: Math.min(def.progress, def.target),
    unlocked: def.progress >= def.target,
  }));
}
