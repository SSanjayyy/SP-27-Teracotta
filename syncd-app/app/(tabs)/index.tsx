import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/PetUI';
import { PetView } from '@/components/PetView';
import { SongCard } from '@/components/SongCard';
import { SpotifyAttribution, spotifyTrackUrl } from '@/components/SpotifyAttribution';
import { Button, ErrorState, LoadingState, Screen, TabHeader } from '@/components/ui';
import { colors, moodColors, radius, spacing } from '@/constants/theme';
import { isDemoMode } from '@/lib/mockData';
import {
  MOOD_LABELS,
  PET_RULES,
  getMyCheckIns,
  getMyKeepsakes,
  getMyPet,
  todayLocal,
  type CheckIn,
  type KeepsakeKey,
  type PetState,
} from '@/lib/pet';
import { scheduleDailyReminder } from '@/lib/notifications';
import { getSpotifyStatus } from '@/lib/spotify';

// Pet (home tab). Also the gate after login: no Spotify -> Connect Spotify, no pet -> Adopt.

const KEEPSAKE_SLOTS: { key: KeepsakeKey; label: string; icon: 'ribbon-outline' | 'snow-outline' | 'headset-outline' }[] = [
  { key: 'week_together', label: '7 check-ins', icon: 'ribbon-outline' },
  { key: 'two_weeks_together', label: '14 check-ins', icon: 'snow-outline' },
  { key: 'month_together', label: '30 check-ins', icon: 'headset-outline' },
];

type Loaded = { state: PetState; today: CheckIn | null; keepsakes: KeepsakeKey[] };

export default function PetScreen() {
  const [data, setData] = useState<Loaded | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const spotify = await getSpotifyStatus();
      if (!spotify.connected) {
        router.replace('/connect-spotify');
        return;
      }
      const state = await getMyPet();
      if (!state) {
        router.replace('/adopt');
        return;
      }
      const [todayRows, keepsakes] = await Promise.all([
        state.pet.checkedInToday ? getMyCheckIns(todayLocal(), todayLocal()) : Promise.resolve([]),
        getMyKeepsakes(),
      ]);
      // Keep the one pending reminder in step with today (no-op unless the user opted in).
      scheduleDailyReminder({ petName: state.pet.name, checkedInToday: state.pet.checkedInToday, streakDays: state.streak.current }).catch(() => {});
      setData({ state, today: todayRows[0] ?? null, keepsakes: keepsakes.map((k) => k.key) });
    } catch (e: any) {
      setError(e?.message ?? 'Something went wrong loading your pet.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload whenever the tab comes back into view (e.g. after the check-in modal closes).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading && !data) {
    return (
      <Screen>
        <TabHeader title="Pet" demo={isDemoMode} />
        <LoadingState />
      </Screen>
    );
  }

  if (error && !data) {
    return (
      <Screen>
        <TabHeader title="Pet" demo={isDemoMode} />
        <ErrorState message={error} onRetry={() => { setLoading(true); load(); }} />
      </Screen>
    );
  }

  if (!data) return null;
  const { pet, streak } = data.state;
  const shownMood = pet.missedDays > 0 ? 'sleepy' : pet.mood;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.electric} onRefresh={() => { setRefreshing(true); load(); }} />
        }
      >
        <TabHeader title="Pet" demo={isDemoMode} />

        <View style={styles.hero}>
          <View style={styles.glow} />
          <PetView
            stage={pet.stage}
            mood={pet.mood}
            colorKey={pet.colorKey}
            missedDays={pet.missedDays}
            growth={pet.growth}
          />
          <Text style={styles.name}>{pet.name}</Text>
          <View style={[styles.moodChip, { backgroundColor: moodColors[shownMood] }]}>
            <Text style={styles.moodChipText}>Feeling {MOOD_LABELS[shownMood].toLowerCase()}</Text>
          </View>
          {pet.nextStageAt ? (
            <View style={styles.progress}>
              <ProgressBar
                label={pet.stage === 'egg' ? 'Hatching' : 'Growing up'}
                value={Math.round((pet.growth / pet.nextStageAt) * 100)}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.stats}>
          <Stat icon="flame" value={streak.current} label="day streak" />
          <Stat icon="bed" value={streak.skipDaysAvailable} label={streak.skipDaysAvailable === 1 ? 'skip day' : 'skip days'} />
          <Stat icon="heart" value={pet.growth} label="days together" />
        </View>
        {streak.skipDayPending ? (
          <Text style={styles.gentle}>Yesterday was a skip day, your streak is safe.</Text>
        ) : null}

        {pet.checkedInToday ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Today's song</Text>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            </View>
            {data.today?.trackName ? (
              <>
                <SongCard
                  size="card"
                  trackName={data.today.trackName}
                  artistName={data.today.artistName ?? ''}
                  albumArtUrl={data.today.albumArtUrl}
                />
                <SpotifyAttribution url={spotifyTrackUrl(data.today.spotifyTrackId)} />
              </>
            ) : null}
            <Text style={styles.seeYou}>See you tomorrow</Text>
          </View>
        ) : (
          <View style={styles.cta}>
            <Text style={styles.ctaText}>{pet.name} is waiting for today's song.</Text>
            <Button label="Today's check-in" size="lg" icon="musical-notes" onPress={() => router.push('/check-in/song')} />
          </View>
        )}

        <Text style={styles.sectionTitle}>Keepsakes</Text>
        <View style={styles.shelf}>
          {KEEPSAKE_SLOTS.map((slot) => {
            const have = data.keepsakes.includes(slot.key);
            return (
              <View key={slot.key} style={[styles.slot, have && styles.slotHave]}>
                <View style={[styles.slotIcon, have && styles.slotIconHave]}>
                  <Ionicons name={have ? slot.icon : 'lock-closed'} size={22} color={have ? colors.electricGlow : colors.textFaint} />
                </View>
                <Text style={[styles.slotText, have && styles.slotTextHave]}>{slot.label}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.caption}>
          Keepsakes arrive at {Object.values(PET_RULES.keepsakes).join(', ')} check-ins together.
        </Text>
      </ScrollView>
    </Screen>
  );
}

function Stat({ icon, value, label }: { icon: 'flame' | 'bed' | 'heart'; value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={18} color={colors.electricGlow} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl, gap: spacing.md },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  // Soft blue light behind the pet.
  glow: {
    position: 'absolute',
    top: 30,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.electricDim,
  },
  name: { color: colors.text, fontSize: 28, fontWeight: '800', marginTop: -spacing.sm },
  moodChip: { paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.lg },
  moodChipText: { color: colors.void, fontSize: 13, fontWeight: '800' },
  progress: { alignSelf: 'stretch', marginTop: spacing.sm },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  gentle: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  cta: { gap: spacing.sm },
  ctaText: { color: colors.textMuted, fontSize: 15, textAlign: 'center' },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.sm },
  seeYou: { color: colors.electricGlow, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  shelf: { flexDirection: 'row', gap: spacing.sm },
  slot: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  slotHave: { borderStyle: 'solid', borderColor: colors.electric, backgroundColor: colors.surface },
  slotIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  slotIconHave: { backgroundColor: colors.electricDim },
  slotText: { color: colors.textFaint, fontSize: 12, fontWeight: '600' },
  slotTextHave: { color: colors.text },
  caption: { color: colors.textFaint, fontSize: 12, textAlign: 'center' },
});
