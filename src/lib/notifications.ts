export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

// Every 4 hours between 8:00 AM and 11:00 PM local time
export const REMINDER_HOURS = [8, 12, 16, 20] as const;

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function sendLocalNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    new Notification(title, {
      body,
      icon: '/icon.svg',
      badge: '/icon.svg',
      tag: 'rizzup-daily-quota',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the active 4-hour reminder slot key (e.g. "2026-12-07-12")
 * if current local time is between 8:00 AM and 11:00 PM (23:00),
 * or null outside that window.
 */
export function getActiveReminderSlot(todayKey: string, now: Date = new Date()): string | null {
  const hour = now.getHours();
  if (hour < 8 || hour >= 23) return null;

  let activeHour: number = REMINDER_HOURS[0];
  for (const h of REMINDER_HOURS) {
    if (hour >= h) {
      activeHour = h;
    }
  }
  return `${todayKey}-${String(activeHour).padStart(2, '0')}`;
}
