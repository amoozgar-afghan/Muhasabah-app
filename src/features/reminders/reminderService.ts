import * as Notifications from 'expo-notifications';
import { useRouter, useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import type { Settings } from '@/domain/types';
import { t } from '@/i18n/t';

export const CHANNEL_ID = 'muhasabah';
const TARGET = '/(tabs)/muhasabah';
const NUDGE_HOUR = 23;

/** Scheduled local notifications exist only in the phone app. */
export const REMINDERS_SUPPORTED = Platform.OS !== 'web';

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: t('reminders.channelName'),
    // eslint-disable-next-line import/namespace -- enum re-exported via export *
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function ensurePermission(): Promise<boolean> {
  if (!REMINDERS_SUPPORTED) return false;
  try {
    await ensureChannel(); // Android 13+ only prompts once a channel exists
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

export async function syncReminders(s: Settings): Promise<void> {
  if (!REMINDERS_SUPPORTED) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!s.reminderEnabled) return;
    const granted = (await Notifications.getPermissionsAsync()).granted;
    if (!granted) return;
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t('reminders.title'),
        body: t('reminders.body'),
        data: { url: '/muhasabah' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: s.reminderTime.hour,
        minute: s.reminderTime.minute,
        channelId: CHANNEL_ID,
      },
    });
    const sameAsNudge = s.reminderTime.hour === NUDGE_HOUR && s.reminderTime.minute === 0;
    if (s.nudgeEnabled && !sameAsNudge) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: t('reminders.nudgeTitle'),
          body: t('reminders.nudgeBody'),
          data: { url: '/muhasabah' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: NUDGE_HOUR,
          minute: 0,
          channelId: CHANNEL_ID,
        },
      });
    }
    if (__DEV__) {
      const all = await Notifications.getAllScheduledNotificationsAsync();
      console.log('[reminders] scheduled:', all.length);
    }
  } catch (e) {
    if (__DEV__) console.warn('[reminders] sync failed', e);
  }
}

/**
 * Android 12+: without the exact-alarm permission, Android may deliver the reminder minutes late
 * (Android 14+ denies it by default for new installs). true on iOS and older Android.
 */
export async function hasExactAlarms(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch {
    return true;
  }
}

/** Opens Android's "Alarms & reminders" setting. false if the app can't ask (e.g. inside Expo Go). */
export async function requestExactAlarms(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Fires one reminder after `seconds` (Settings › Send a test reminder). false without permission. */
export async function scheduleTestReminder(seconds: number): Promise<boolean> {
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: t('reminders.title'),
      body: t('reminders.body'),
      data: { url: '/muhasabah' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: CHANNEL_ID,
    },
  });
  return true;
}

/** Root layout: opens Muhasabah when a reminder is tapped (cold start or running). */
export function useNotificationDeepLink(): void {
  const router = useRouter();
  const navReady = !!useRootNavigationState()?.key;

  useEffect(() => {
    if (!navReady || !REMINDERS_SUPPORTED) return;
    const open = (r: Notifications.NotificationResponse | null) => {
      if (!r || r.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
      router.push(TARGET);
      Notifications.clearLastNotificationResponse();
    };
    open(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [navReady, router]);
}

/**
 * Root layout: re-schedule once per launch, so reminders exist after paths that skip setup
 * (sample data, restore) or after the phone was offline for long. Never prompts.
 */
export function useReminderSync(enabled: boolean, settings: Settings): void {
  useEffect(() => {
    if (enabled) void syncReminders(settings);
    // once per launch (and when onboarding flips `enabled`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
