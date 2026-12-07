export type ThemeMode = 'dark' | 'light';

export type MotivationStyle = 'stoic' | 'energetic' | 'direct' | 'warm';

export interface UserSettings {
  dailyQuota: number;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  notificationsEnabled: boolean;
  reminderTime: string; // HH:MM in 24h local time, e.g. "18:00"
  theme: ThemeMode;
  onboardingCompleted: boolean;
  startingConfidence: number; // 1 - 10
  motivationStyle: MotivationStyle;
  streakResetAt?: string; // ISO string if user manually reset active streak
}

export type ApproachOutcome =
  | 'friendly_conversation'
  | 'exchanged_numbers'
  | 'exchanged_social'
  | 'unavailable'
  | 'not_interested'
  | 'no_meaningful_conversation';

export const APPROACH_OUTCOMES: {
  value: ApproachOutcome;
  label: string;
  shortLabel: string;
  contactBonus: boolean;
}[] = [
  {
    value: 'friendly_conversation',
    label: 'Friendly conversation',
    shortLabel: 'Friendly chat',
    contactBonus: false,
  },
  {
    value: 'exchanged_numbers',
    label: 'Exchanged numbers',
    shortLabel: 'Numbers',
    contactBonus: true,
  },
  {
    value: 'exchanged_social',
    label: 'Exchanged social media',
    shortLabel: 'Socials',
    contactBonus: true,
  },
  {
    value: 'unavailable',
    label: 'She was unavailable',
    shortLabel: 'Unavailable',
    contactBonus: false,
  },
  {
    value: 'not_interested',
    label: 'She was not interested',
    shortLabel: 'Not interested',
    contactBonus: false,
  },
  {
    value: 'no_meaningful_conversation',
    label: 'No meaningful conversation',
    shortLabel: 'Brief / none',
    contactBonus: false,
  },
];

export interface Approach {
  id: string;
  personId?: string;
  personName?: string;
  timestamp: string; // ISO string
  localDate: string; // YYYY-MM-DD in user's local timezone
  location?: string;
  starter?: string;
  notes?: string;
  rating?: number; // Optional 1-10 rating from Live Coach
  outcome: ApproachOutcome;
  createdAt: string;
  updatedAt: string;
}

export type PersonStatus =
  | 'approached'
  | 'talking'
  | 'planning_date'
  | 'dating'
  | 'stopped_talking';

export const PERSON_STATUSES: {
  value: PersonStatus;
  label: string;
  colorClass: string;
}[] = [
  { value: 'approached', label: 'Approached', colorClass: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  { value: 'talking', label: 'Talking', colorClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30' },
  { value: 'planning_date', label: 'Planning a date', colorClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { value: 'dating', label: 'Dating', colorClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
  { value: 'stopped_talking', label: 'Stopped talking', colorClass: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30' },
];

export type InteractionType = 'approach' | 'message' | 'call' | 'date' | 'note';

export interface Interaction {
  id: string;
  personId: string;
  date: string; // ISO string
  type: InteractionType;
  summary: string;
  approachId?: string;
}

export interface Person {
  id: string;
  name: string;
  avatarColor: string;
  firstApproachedDate: string; // ISO string
  lastInteractionDate: string; // ISO string
  whereMet?: string;
  interests?: string;
  notes?: string;
  status: PersonStatus;
  archived: boolean;
  interactions: Interaction[];
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: 'footprints' | 'target' | 'flame' | 'zap' | 'crown' | 'award' | 'trophy' | 'star' | 'shield';
  unlocked: boolean;
  progress: number;
  target: number;
  requirementLabel: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  approachCount: number;
  quotaMet: boolean;
  xpEarned: number;
  challengeCompleted: boolean;
}

export interface AppData {
  version: number;
  settings: UserSettings;
  approaches: Approach[];
  people: Person[];
  completedChallengeDates: string[]; // YYYY-MM-DD[]
  celebratedDates: string[]; // YYYY-MM-DD[]
  lastNotifiedDate?: string; // YYYY-MM-DD
  longestStreakRecord: number;
}

export type NavTab = 'home' | 'approaches' | 'people' | 'progress';

export interface CelebrationPayload {
  streak: number;
  quota: number;
  xpEarned: number;
  milestone: 3 | 7 | 14 | 30 | 100 | null;
}
