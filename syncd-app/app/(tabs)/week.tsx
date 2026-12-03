import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SongCard } from '@/components/SongCard';
import { EmptyState, ErrorState, LoadingState, Screen, TabHeader } from '@/components/ui';
import { colors, moodColors, radius, spacing } from '@/constants/theme';
import { isDemoMode } from '@/lib/mockData';
import {
  GENRE_LABELS,
  MOOD_LABELS,
  daysBefore,
  getDailySummaries,
  getMyCheckIns,
  todayLocal,
  type CheckIn,
  type DailySummary,
  type Mood,
} from '@/lib/pet';

// My Week: the last 7 days of check-ins, newest first, with the mood, song and note for each day.

type Day = { date: string; checkIn: CheckIn | null; summary: DailySummary | null };

function dayLabel(date: string, today: string) {
  if (date === today) return 'Today';
  if (date === daysBefore(1, today)) return 'Yesterday';
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

// Pet diary lines from the team's diary templates, kept to what a check-in tells us.
// The pick is based on the date, so a day always shows the same line.
const QUIET = [
  'Today was a quiet one. I napped, stretched, and daydreamed about our next song.',
  'Not much music today, so I counted clouds instead. Tomorrow might be a good song day!',
  "A cozy do-nothing day. I'm rested and ready whenever you are.",
];
const SONG = [
  'A little music went a long way today. {track} was my favorite part.',
  "{artist} was our pick today, and I'm not mad about it one bit.",
  'We picked {track} today. I think it might be our song.',
];
const STREAK = "That's {n} days in a row! I did a little dance when you weren't looking.";
const SKIP = 'We took a little break today. Our streak is safe with me.';

function pick<T>(list: T[], date: string): T {
  const seed = date.split('-').reduce((sum, part) => sum + Number(part), 0);
  return list[seed % list.length];
}

function diaryLine(day: Day, streak: number, isToday: boolean): string | null {
  const { checkIn } = day;
  if (!checkIn) return isToday ? null : pick(QUIET, day.date);
  if (checkIn.wasSkipDay) return SKIP;
  if (streak >= 3) return STREAK.replace('{n}', String(streak));
  if (checkIn.trackName) {
    return pick(SONG, day.date)
      .replace('{track}', checkIn.trackName)
      .replace('{artist}', checkIn.artistName ?? checkIn.trackName);
  }
  return null;
}

// Days in a row with a check-in, ending on each day (newest first list).
function streaksFor(days: Day[]): number[] {
  return days.map((_, i) => {
    let count = 0;
    for (let j = i; j < days.length && days[j].checkIn; j++) count++;
    return count;
  });
}

function weekdayLetter(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'narrow' });
}

function topMood(days: Day[]): Mood | null {
  const counts = new Map<Mood, number>();
  for (const day of days) {
    const mood = day.checkIn?.mood;
    if (mood) counts.set(mood, (counts.get(mood) ?? 0) + 1);
  }
  let best: Mood | null = null;
  for (const [mood, count] of counts) {
    if (!best || count > (counts.get(best) ?? 0)) best = mood;
  }
  return best;
}

export default function WeekScreen() {
  const [days, setDays] = useState<Day[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const today = todayLocal();
      const from = daysBefore(6, today);
      const [checkIns, summaries] = await Promise.all([getMyCheckIns(from, today), getDailySummaries(from, today)]);
      const list: Day[] = [];
      for (let i = 0; i < 7; i++) {
        const date = daysBefore(i, today);
        list.push({
          date,
          checkIn: checkIns.find((c) => c.date === date) ?? null,
          summary: summaries.find((s) => s.date === date) ?? null,
        });
      }
      setDays(list);
    } catch (e: any) {
      setError(e?.message ?? 'Something went wrong loading your week.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading && !days) {
    return (
      <Screen>
        <TabHeader title="My Week" demo={isDemoMode} />
        <LoadingState />
      </Screen>
    );
  }

  if (error && !days) {
    return (
      <Screen>
        <TabHeader title="My Week" demo={isDemoMode} />
        <ErrorState message={error} onRetry={() => { setLoading(true); load(); }} />
      </Screen>
    );
  }

  if (!days) return null;
  const today = todayLocal();
  const checkedIn = days.filter((d) => d.checkIn && !d.checkIn.wasSkipDay).length;

  if (!days.some((d) => d.checkIn)) {
    return (
      <Screen>
        <TabHeader title="My Week" demo={isDemoMode} />
        <EmptyState
          message="Nothing here yet. Check in today and your week will start filling up."
          actionLabel="Go to my pet"
          onAction={() => router.navigate('/')}
        />
      </Screen>
    );
  }

  const mood = topMood(days);
  const streaks = streaksFor(days);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.electric} onRefresh={() => { setRefreshing(true); load(); }} />
        }
      >
        <TabHeader title="My Week" demo={isDemoMode} />

        <View style={styles.summary}>
          <Text style={styles.summaryBig}>
            {checkedIn} of 7 days
          </Text>
          <Text style={styles.summaryText}>
            {mood ? `Mostly ${MOOD_LABELS[mood].toLowerCase()} this week.` : 'Checked in this week.'}
          </Text>
          <View style={styles.dots}>
            {[...days].reverse().map((d) => (
              <View key={d.date} style={styles.dotCol}>
                <View
                  accessibilityLabel={`${dayLabel(d.date, today)}: ${d.checkIn?.mood ? MOOD_LABELS[d.checkIn.mood] : 'no check-in'}`}
                  style={[
                    styles.dot,
                    d.checkIn?.mood ? { backgroundColor: moodColors[d.checkIn.mood], borderColor: moodColors[d.checkIn.mood] } : null,
                  ]}
                />
                <Text style={[styles.dotDay, d.date === today && styles.dotToday]}>{weekdayLetter(d.date)}</Text>
              </View>
            ))}
          </View>
        </View>

        {days.map((day, i) => (
          <DayRow
            key={day.date}
            day={day}
            label={dayLabel(day.date, today)}
            diary={diaryLine(day, streaks[i], day.date === today)}
          />
        ))}
      </ScrollView>
    </Screen>
  );
}

function DayRow({ day, label, diary }: { day: Day; label: string; diary: string | null }) {
  const { checkIn, summary } = day;
  return (
    <View style={[styles.day, checkIn?.mood ? { borderLeftColor: moodColors[checkIn.mood] } : null]}>
      <View style={styles.dayHeader}>
        <Text style={styles.dayLabel}>{label}</Text>
        {checkIn?.mood ? (
          <View style={[styles.moodPill, { backgroundColor: moodColors[checkIn.mood] }]}>
            <Text style={styles.moodText}>{MOOD_LABELS[checkIn.mood]}</Text>
          </View>
        ) : null}
      </View>

      {!checkIn ? <Text style={styles.muted}>No check-in</Text> : null}
      {checkIn?.wasSkipDay ? <Text style={styles.muted}>Skip day, streak kept safe</Text> : null}
      {checkIn?.trackName ? (
        <SongCard trackName={checkIn.trackName} artistName={checkIn.artistName ?? ''} albumArtUrl={checkIn.albumArtUrl} />
      ) : null}
      {checkIn?.note ? <Text style={styles.note}>"{checkIn.note}"</Text> : null}
      {diary ? <Text style={styles.diary}>{diary}</Text> : null}
      {summary && summary.trackCount > 0 ? (
        <Text style={styles.recap}>
          {summary.trackCount} {summary.trackCount === 1 ? 'song' : 'songs'} played
          {summary.topArtist ? `, mostly ${summary.topArtist}` : ''}
          {summary.topGenre ? ` (${GENRE_LABELS[summary.topGenre]})` : ''}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl, gap: spacing.md },
  summary: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryBig: { color: colors.text, fontSize: 28, fontWeight: '800' },
  summaryText: { color: colors.textMuted, fontSize: 15 },
  dots: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  dotCol: { alignItems: 'center', gap: 6 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.borderStrong },
  dotDay: { color: colors.textFaint, fontSize: 11, fontWeight: '700' },
  dotToday: { color: colors.electricGlow },
  day: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.borderStrong,
  },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayLabel: { color: colors.text, fontSize: 16, fontWeight: '700' },
  moodPill: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.lg },
  moodText: { color: colors.void, fontSize: 12, fontWeight: '700' },
  muted: { color: colors.textFaint, fontSize: 14 },
  note: { color: colors.textMuted, fontSize: 14, fontStyle: 'italic' },
  recap: { color: colors.textFaint, fontSize: 12 },
  diary: { color: colors.electricGlow, fontSize: 14, lineHeight: 20 },
});
