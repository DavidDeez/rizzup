export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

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

export function isPastReminderTime(reminderTime: string, now: Date = new Date()): boolean {
  const [hoursStr, minutesStr] = (reminderTime || '18:00').split(':');
  const targetHours = Number(hoursStr);
  const targetMinutes = Number(minutesStr);
  if (Number.isNaN(targetHours) || Number.isNaN(targetMinutes)) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetTotalMinutes = targetHours * 60 + targetMinutes;
  return currentMinutes >= targetTotalMinutes;
}
