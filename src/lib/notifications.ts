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

/**
 * Sends a notification reliably on both mobile (Android Chrome / iOS PWA via
 * ServiceWorkerRegistration.showNotification) and desktop (new Notification).
 */
export async function sendLocalNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;

  let perm: NotificationPermissionState = Notification.permission;
  if (perm === 'default') {
    perm = await requestNotificationPermission();
  }
  if (perm !== 'granted') return false;

  const options: NotificationOptions = {
    body,
    icon: '/app-icon.svg',
    badge: '/app-icon.svg',
    tag: `rizzup-alert-${Date.now()}`,
  };

  // Mobile Chrome & PWAs require ServiceWorkerRegistration.showNotification()
  if ('serviceWorker' in navigator) {
    try {
      const reg =
        (await navigator.serviceWorker.getRegistration()) ||
        (await navigator.serviceWorker.register('/sw.js'));
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    } catch {
      // Fall through to window.Notification
    }
  }

  try {
    new Notification(title, options);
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
