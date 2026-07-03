/**
 * Module 34 — After-Sun Routine Alerts. Local (not push) notifications, so no
 * Apple Developer account / APNs is required — a perfect fit for the sideload
 * deployment plan. Schedules a recovery reminder 3h after a session ends.
 */
import * as Notifications from 'expo-notifications';

import i18n from '@/lib/i18n';

const AFTER_SUN_HOURS = 3;

// Foreground presentation.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Schedule the after-sun recovery reminder. Returns the notification id (or null). */
export async function scheduleAfterSun(): Promise<string | null> {
  const ok = await ensureNotificationPermission();
  if (!ok) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: i18n.t('health.afterSunTitle'),
      body: i18n.t('health.afterSunBody'),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: AFTER_SUN_HOURS * 3600,
    },
  });
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
