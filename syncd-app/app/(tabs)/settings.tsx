import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Input, Notice, Screen, TabHeader } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { confirmAction } from '@/lib/confirm';
import { isDemoMode } from '@/lib/mockData';
import { cancelReminders, hourLabel, isQuietHour, requestPermission, scheduleDailyReminder } from '@/lib/notifications';
import { getMyPet } from '@/lib/pet';
import { getReminderPrefs, saveReminderPrefs, type ReminderPrefs } from '@/lib/reminders';
import { deleteAccount, disconnectSpotify, getSpotifyStatus, type SpotifyStatus } from '@/lib/spotify';

// Settings: Spotify (status + disconnect), Reminders (on/off, time, quiet hours),
// About, Account (log out, delete account with a two-step confirm).

const wrap = (h: number) => (h + 24) % 24;

export default function SettingsScreen() {
  const { signOut } = useAuth();
  const [spotify, setSpotify] = useState<SpotifyStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [prefs, setPrefs] = useState<ReminderPrefs | null>(null);
  const [deleteStep, setDeleteStep] = useState(false);
  const [deleteText, setDeleteText] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      const [status, reminderPrefs] = await Promise.all([getSpotifyStatus(), getReminderPrefs()]);
      setSpotify(status);
      setPrefs(reminderPrefs);
    } catch (e: any) {
      setError(e?.message ?? "Couldn't load your settings.");
    }
  }, []);

  // Save a change, then reschedule (or cancel) the single pending reminder.
  const updatePrefs = async (change: Partial<ReminderPrefs>) => {
    if (!prefs) return;
    const next = { ...prefs, ...change };
    setPrefs(next);
    setError(null);
    try {
      if (change.enabled === true && !(await requestPermission())) {
        setPrefs({ ...next, enabled: false });
        setError('Notifications are blocked for SYNCD. You can allow them in your phone settings.');
        return;
      }
      const saved = await saveReminderPrefs(change);
      if (!saved.enabled) await cancelReminders();
      else {
        const state = await getMyPet();
        await scheduleDailyReminder({
          petName: state?.pet.name ?? 'Your pet',
          checkedInToday: state?.pet.checkedInToday ?? false,
          streakDays: state?.streak.current,
          prefs: saved,
        });
      }
    } catch (e: any) {
      setError(e?.message ?? "Couldn't save your reminder settings.");
    }
  };

  // Move the reminder hour, skipping over quiet hours.
  const stepReminder = (dir: 1 | -1) => {
    if (!prefs) return;
    let h = prefs.reminderHour;
    for (let i = 0; i < 24; i++) {
      h = wrap(h + dir);
      if (!isQuietHour(h, prefs.quietStart, prefs.quietEnd)) break;
    }
    updatePrefs({ reminderHour: h });
  };

  // Move a quiet-hours edge; if the reminder ends up inside, nudge it to the quiet end.
  const stepQuiet = (edge: 'quietStart' | 'quietEnd', dir: 1 | -1) => {
    if (!prefs) return;
    const next = { ...prefs, [edge]: wrap(prefs[edge] + dir) };
    const change: Partial<ReminderPrefs> = { [edge]: next[edge] };
    if (isQuietHour(next.reminderHour, next.quietStart, next.quietEnd)) change.reminderHour = next.quietEnd;
    updatePrefs(change);
  };

  const confirmDelete = () => {
    confirmAction({
      title: 'Delete your account?',
      message: 'This permanently deletes your pet, check-ins and Spotify connection. It cannot be undone.',
      confirmLabel: 'Continue',
      onConfirm: () => setDeleteStep(true),
    });
  };

  const doDelete = async () => {
    setBusy(true);
    setError(null);
    try {
      await cancelReminders();
      await deleteAccount(); // also signs out on this device -> back to sign in
      await signOut().catch(() => {});
    } catch (e: any) {
      setError(e?.message ?? "Couldn't delete your account.");
      setBusy(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmDisconnect = () => {
    confirmAction({
      title: 'Disconnect Spotify?',
      message: 'This deletes all your Spotify songs and history from SYNCD. Your pet stays.',
      confirmLabel: 'Disconnect',
      onConfirm: async () => {
        setBusy(true);
        setError(null);
        try {
          await disconnectSpotify();
          await load();
        } catch (e: any) {
          setError(e?.message ?? "Couldn't disconnect Spotify.");
        } finally {
          setBusy(false);
        }
      },
    });
  };

  const onLogOut = async () => {
    setBusy(true);
    try {
      await signOut();
    } catch {
      setError('Unable to log out. Please try again.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <TabHeader title="Settings" demo={isDemoMode} />
        {error ? <Notice tone="error">{error}</Notice> : null}

        <Text style={styles.section}>Spotify</Text>
        <View style={styles.card}>
          {spotify === null ? (
            <Text style={styles.muted}>Checking…</Text>
          ) : spotify.connected ? (
            <>
              <Text style={styles.text}>Connected as {spotify.displayName ?? 'your Spotify account'}</Text>
              <Button label="Disconnect" variant="secondary" onPress={confirmDisconnect} loading={busy} />
            </>
          ) : (
            <Button label="Connect Spotify" onPress={() => router.push('/connect-spotify')} />
          )}
        </View>

        <Text style={styles.section}>Reminders</Text>
        <View style={styles.card}>
          {Platform.OS === 'web' ? (
            <Text style={styles.muted}>Reminders only work in the phone app.</Text>
          ) : !prefs ? (
            <Text style={styles.muted}>Loading…</Text>
          ) : (
            <>
              <View style={styles.row}>
                <Text style={styles.text}>One friendly reminder a day</Text>
                <Switch
                  value={prefs.enabled}
                  onValueChange={(v) => updatePrefs({ enabled: v })}
                  trackColor={{ true: colors.electric, false: colors.surfaceHover }}
                  accessibilityLabel="Daily reminder"
                />
              </View>
              {prefs.enabled ? (
                <>
                  <Stepper label="Time" value={hourLabel(prefs.reminderHour)} onStep={stepReminder} />
                  <Stepper label="Quiet from" value={hourLabel(prefs.quietStart)} onStep={(d) => stepQuiet('quietStart', d)} />
                  <Stepper label="Quiet until" value={hourLabel(prefs.quietEnd)} onStep={(d) => stepQuiet('quietEnd', d)} />
                  <Text style={styles.muted}>No reminders during quiet hours. If you've already checked in, the next one is tomorrow.</Text>
                </>
              ) : null}
            </>
          )}
        </View>

        <Text style={styles.section}>About</Text>
        <View style={styles.card}>
          <Text style={styles.muted}>SYNCD is not affiliated with Spotify.</Text>
          <Text style={styles.muted}>Version {Constants.expoConfig?.version ?? '0.1.0'}{isDemoMode ? ' · Demo mode' : ''}</Text>
          <Button label="Privacy policy" variant="secondary" onPress={() => router.push('/privacy')} />
        </View>

        <Text style={styles.section}>Account</Text>
        <View style={styles.card}>
          <Button label="Log out" variant="secondary" onPress={onLogOut} disabled={busy} />
          {deleteStep ? (
            <>
              <Text style={styles.text}>Type DELETE to permanently delete your account.</Text>
              <Input value={deleteText} onChangeText={setDeleteText} autoCapitalize="characters" placeholder="DELETE" />
              <Button label="Delete my account" variant="destructive" onPress={doDelete} disabled={deleteText !== 'DELETE'} loading={busy} />
              <Button label="Cancel" variant="text" onPress={() => { setDeleteStep(false); setDeleteText(''); }} />
            </>
          ) : (
            <Button label="Delete account" variant="destructive" onPress={confirmDelete} disabled={busy} />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function Stepper({ label, value, onStep }: { label: string; value: string; onStep: (dir: 1 | -1) => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable onPress={() => onStep(-1)} accessibilityRole="button" accessibilityLabel={`${label} earlier`} hitSlop={8}>
          <Text style={styles.stepBtn}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{value}</Text>
        <Pressable onPress={() => onStep(1)} accessibilityRole="button" accessibilityLabel={`${label} later`} hitSlop={8}>
          <Text style={styles.stepBtn}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepBtn: { color: colors.electricGlow, fontSize: 24, fontWeight: '700', width: 24, textAlign: 'center' },
  stepValue: { color: colors.text, fontSize: 15, fontWeight: '600', minWidth: 56, textAlign: 'center' },
  content: { paddingBottom: spacing.xl, gap: spacing.sm },
  section: { color: colors.textFaint, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: spacing.lg, marginLeft: spacing.xs },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.textMuted, fontSize: 14 },
});
