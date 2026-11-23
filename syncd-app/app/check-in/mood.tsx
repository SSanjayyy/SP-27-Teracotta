import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SongCard } from '@/components/SongCard';
import { Button, Input, Notice, Screen, Title } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { scheduleDailyReminder } from '@/lib/notifications';
import { MOODS, MOOD_LABELS, checkIn, type Mood } from '@/lib/pet';
import { useCheckIn } from '@/context/checkin';

// Step 2: mood (required) + optional note (max 140), then "Check in".
// On a network error the picks stay so the user can just retry.

const MOOD_COLORS: Record<Mood, string> = {
  joyful: colors.moodJoyful,
  calm: colors.moodCalm,
  sleepy: colors.moodSleepy,
  fired_up: colors.moodFiredUp,
  thoughtful: colors.moodThoughtful,
};

const NOTE_MAX = 140;

export default function MoodStep() {
  const { song, mood, setMood, note, setNote, setResult } = useCheckIn();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!song) {
    // Opened directly without a song (e.g. reload): back to step 1.
    return <Redirect href="/check-in/song" />;
  }

  const submit = async () => {
    if (!mood) return;
    setBusy(true);
    setError(null);
    try {
      const result = await checkIn(song, mood, note);
      setResult(result);
      // Today's done, so the next reminder moves to tomorrow.
      scheduleDailyReminder({ petName: result.pet.name, checkedInToday: true }).catch(() => {});
      router.replace('/check-in/result');
    } catch (e: any) {
      setError(e?.message ?? "Couldn't check in. Your picks are saved, try again.");
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.step}>Step 2 of 2</Text>
        <Title>How are you feeling?</Title>

        <View style={styles.chips}>
          {MOODS.map((m) => {
            const on = mood === m;
            return (
              <Pressable
                key={m}
                onPress={() => setMood(m)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                style={[styles.chip, on && { backgroundColor: MOOD_COLORS[m], borderColor: MOOD_COLORS[m] }]}
              >
                <View style={[styles.dot, { backgroundColor: MOOD_COLORS[m] }]} />
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{MOOD_LABELS[m]}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Add a note (optional)</Text>
        <Input
          value={note}
          onChangeText={(t) => setNote(t.slice(0, NOTE_MAX))}
          placeholder="What's on your mind?"
          autoCapitalize="sentences"
          autoCorrect
          multiline
          maxLength={NOTE_MAX}
          style={styles.note}
        />
        <Text style={styles.counter}>{note.length}/{NOTE_MAX}</Text>

        <Text style={styles.label}>Song of the day</Text>
        <SongCard trackName={song.trackName} artistName={song.artistName} albumArtUrl={song.albumArtUrl} />

        {error ? <Notice tone="error">{error}</Notice> : null}

        <View style={styles.footer}>
          <Button label="Check in" size="lg" onPress={submit} loading={busy} disabled={!mood} />
          <Button label="Back" variant="text" onPress={() => router.back()} disabled={busy} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl, gap: spacing.sm },
  step: { color: colors.textFaint, fontSize: 12, fontWeight: '700', marginTop: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  chipText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  chipTextOn: { color: '#1b1b1b' },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700', marginTop: spacing.md },
  note: { minHeight: 80, textAlignVertical: 'top' },
  counter: { color: colors.textFaint, fontSize: 12, textAlign: 'right' },
  footer: { marginTop: spacing.lg, gap: spacing.sm },
});
