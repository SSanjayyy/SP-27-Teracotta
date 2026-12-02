import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getReminderPrefs, type ReminderPrefs } from '@/lib/reminders';

// The one friendly reminder a day, as a LOCAL scheduled notification (no server push, no Apple
// paid account). Rules:
//   * Permission is only asked after the pet is adopted (app/reminders-offer.tsx), never at launch.
//   * At most 1 pending: we always cancel everything before scheduling.
//   * Never inside quiet hours. If today's check-in is done (or the time passed), it's for tomorrow.
//   * Kind wording only. Turning reminders off cancels everything.
// Expo Go doesn't support notifications well since SDK 53 -> test in the development build.
// Notifications don't exist on web, so every function here is a no-op there.

const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** True if `hour` (0-23) falls inside quiet hours. Handles ranges that wrap midnight (22 -> 8). */
export function isQuietHour(hour: number, quietStart: number, quietEnd: number): boolean {
  if (quietStart === quietEnd) return false;
  return quietStart < quietEnd
    ? hour >= quietStart && hour < quietEnd
    : hour >= quietStart || hour < quietEnd;
}

/** "7 PM" style label for an hour. */
export function hourLabel(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${hour < 12 ? 'AM' : 'PM'}`;
}

export async function hasPermission(): Promise<boolean> {
  if (!supported) return false;
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

/** Shows the system prompt (call only after our own friendly screen). */
export async function requestPermission(): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const { granted } = await Notifications.requestPermissionsAsync();
  if (granted && Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-reminder', {
      name: 'Daily check-in reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  return granted;
}

export async function cancelReminders(): Promise<void> {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * (Re)schedules the single reminder. Call after adopting, after each check-in, when Settings
 * change, and when the Pet tab opens. Does nothing unless reminders are on AND permission was given.
 */
/**
 * The reminder text, in the pet's own voice, from the team's approved reminder list
 * (SYNCD Companion: Reminders and Diary). Always an invitation, never guilt. The sad art and
 * any "I miss you" style lines are left out on purpose.
 */
export function reminderMessage(hour: number, streakDays = 0): string {
  if (streakDays > 1) return `Your ${streakDays}-day streak is cheering you on. One song keeps it going!`;
  if (hour < 12) return "Good morning! I'm warmed up and ready. Want to pick our song of the day?";
  if (hour < 17) return "Psst... the perfect song for right now is out there. Let's go find it!";
  return 'Cozy hour! Something mellow is waiting whenever you are.';
}

export async function scheduleDailyReminder(opts: {
  petName: string;
  checkedInToday: boolean;
  /** Current streak, so the reminder can mention it. */
  streakDays?: number;
  prefs?: ReminderPrefs;
}): Promise<Date | null> {
  if (!supported) return null;
  await cancelReminders(); // never more than one pending

  const prefs = opts.prefs ?? (await getReminderPrefs());
  if (!prefs.enabled || !(await hasPermission())) return null;
  if (isQuietHour(prefs.reminderHour, prefs.quietStart, prefs.quietEnd)) return null;

  const now = new Date();
  const when = new Date(now);
  when.setHours(prefs.reminderHour, 0, 0, 0);
  if (opts.checkedInToday || when <= now) when.setDate(when.getDate() + 1);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: opts.petName,
      body: reminderMessage(prefs.reminderHour, opts.streakDays),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
      ...(Platform.OS === 'android' ? { channelId: 'daily-reminder' } : {}),
    },
  });
  return when;
}
