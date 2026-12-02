import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Button, Muted, Notice, Screen, Title } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { getMyPet } from '@/lib/pet';
import { hourLabel, requestPermission, scheduleDailyReminder } from '@/lib/notifications';
import { DEFAULT_REMINDER_PREFS, saveReminderPrefs } from '@/lib/reminders';

// Our own friendly ask, shown once right after adopting. Only "Turn on" shows the system prompt.
// Saying no changes nothing else in the app.

export default function RemindersOfferScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finish = () => router.replace('/');

  const turnOn = async () => {
    setBusy(true);
    setError(null);
    try {
      const granted = await requestPermission();
      await saveReminderPrefs({ enabled: granted });
      if (granted) {
        const state = await getMyPet();
        await scheduleDailyReminder({
          petName: state?.pet.name ?? 'Your pet',
          checkedInToday: state?.pet.checkedInToday ?? false,
          streakDays: state?.streak.current,
        });
      }
      finish();
    } catch (e: any) {
      setError(e?.message ?? "Couldn't save your reminder choice. You can change it in Settings.");
      setBusy(false);
    }
  };

  const notNow = async () => {
    setBusy(true);
    await saveReminderPrefs({ enabled: false }).catch(() => {});
    finish();
  };

  return (
    <Screen>
      <View style={styles.container}>
        <Title>A gentle nudge?</Title>
        <Muted>
          We can send one friendly reminder a day around {hourLabel(DEFAULT_REMINDER_PREFS.reminderHour)}, never during
          quiet hours ({hourLabel(DEFAULT_REMINDER_PREFS.quietStart)} to {hourLabel(DEFAULT_REMINDER_PREFS.quietEnd)}). You can
          change the time or turn it off in Settings.
        </Muted>
        {Platform.OS === 'web' ? <Notice tone="info">Reminders only work in the phone app.</Notice> : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
      </View>
      <View style={styles.footer}>
        <Button label="Turn on reminders" size="lg" onPress={turnOn} loading={busy} />
        <Button label="Not now" variant="text" onPress={notNow} disabled={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.md },
  footer: { paddingBottom: spacing.xl, gap: spacing.sm },
});
