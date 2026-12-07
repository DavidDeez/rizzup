import type { AppData, UserSettings } from '../types/models';

const STORAGE_KEY = 'rizzup_app_data_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  dailyQuota: 2,
  soundEnabled: true,
  animationsEnabled: true,
  notificationsEnabled: false,
  reminderTime: '18:00',
  theme: 'dark',
  onboardingCompleted: false,
  startingConfidence: 4,
  motivationStyle: 'direct',
};

export function createInitialData(): AppData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    approaches: [],
    people: [],
    completedChallengeDates: [],
    celebratedDates: [],
    frozenDates: [],
    longestStreakRecord: 0,
  };
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

const AVATAR_COLORS = [
  '#F97316',
  '#F59E0B',
  '#EF4444',
  '#10B981',
  '#06B6D4',
  '#8B5CF6',
  '#EC4899',
  '#3B82F6',
];

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return normalizeAppData(parsed);
  } catch {
    return createInitialData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to persist RIZZUP data:', err);
  }
}

export function clearAppData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear RIZZUP data:', err);
  }
}

export function normalizeAppData(input: Partial<AppData>): AppData {
  const base = createInitialData();
  return {
    version: 1,
    settings: {
      ...base.settings,
      ...(input.settings || {}),
      dailyQuota: Math.max(1, Math.min(20, Number(input.settings?.dailyQuota) || 2)),
      startingConfidence: Math.max(1, Math.min(10, Number(input.settings?.startingConfidence) || 4)),
    },
    approaches: Array.isArray(input.approaches) ? input.approaches : [],
    people: Array.isArray(input.people)
      ? input.people.map((p) => ({
          ...p,
          archived: Boolean(p.archived),
          interactions: Array.isArray(p.interactions) ? p.interactions : [],
        }))
      : [],
    completedChallengeDates: Array.isArray(input.completedChallengeDates)
      ? input.completedChallengeDates
      : [],
    celebratedDates: Array.isArray(input.celebratedDates) ? input.celebratedDates : [],
    frozenDates: Array.isArray(input.frozenDates) ? input.frozenDates : [],
    lastNotifiedSlot: typeof input.lastNotifiedSlot === 'string' ? input.lastNotifiedSlot : undefined,
    longestStreakRecord: Number(input.longestStreakRecord) || 0,
  };
}

export function parseImportedJson(jsonText: string): { ok: true; data: AppData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON file format.' };
    }
    if (!Array.isArray(parsed.approaches) && !Array.isArray(parsed.people)) {
      return { ok: false, error: 'This file does not look like a RIZZUP backup.' };
    }
    return { ok: true, data: normalizeAppData(parsed as Partial<AppData>) };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Please select a valid backup file.' };
  }
}
