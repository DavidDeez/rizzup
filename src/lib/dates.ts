/**
 * Pure local-timezone date helpers.
 * All calendar day keys use YYYY-MM-DD in the user's local timezone.
 */

export function toLocalDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) {
    return toLocalDateKey(new Date());
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toLocalDateKey(new Date());
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(key: string, delta: number): string {
  const d = parseLocalDateKey(key);
  d.setDate(d.getDate() + delta);
  return toLocalDateKey(d);
}

export function getLastNDays(n: number, endKey: string = getTodayKey()): string[] {
  const result: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    result.push(addDays(endKey, -i));
  }
  return result;
}

/**
 * Returns an ISO-week-like Monday-anchored week key (YYYY-MM-DD of that week's Monday).
 */
export function getWeekStartKey(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  const day = d.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toLocalDateKey(d);
}

export function getTimeOfDayGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 5) return 'Late night grind';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
}

export function formatShortDay(key: string): string {
  const d = parseLocalDateKey(key);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatDisplayDate(isoOrKey: string): string {
  const d = isoOrKey.length === 10 ? parseLocalDateKey(isoOrKey) : new Date(isoOrKey);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}

export function formatDisplayTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeDate(iso: string): string {
  const key = iso.length === 10 ? iso : toLocalDateKey(iso);
  const today = getTodayKey();
  const yesterday = addDays(today, -1);
  if (key === today) return 'Today';
  if (key === yesterday) return 'Yesterday';
  return formatDisplayDate(iso);
}

export function toDateTimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return toDateTimeLocalValue(new Date().toISOString());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${h}:${min}`;
}
