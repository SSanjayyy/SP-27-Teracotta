import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PetView } from '@/components/PetView';
import { SongCard } from '@/components/SongCard';
import { SpotifyAttribution, spotifyTrackUrl } from '@/components/SpotifyAttribution';
import { Button, ErrorState, LoadingState, Screen, TabHeader } from '@/components/ui';
import { colors, radius, spacing } from '@/constants/theme';
import { isDemoMode } from '@/lib/mockData';
import {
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

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} tintColor={colors.electric} onRefresh={() => { setRefreshing(true); load(); }} />
        }
      >
        <TabHeader title="Pet" demo={isDemoMode} />

        <View style={styles.petArea}>
          <PetView
            stage={pet.stage}
            mood={pet.mood}
            colorKey={pet.colorKey}
            missedDays={pet.missedDays}
            growth={pet.growth}
          />
          <Text style={styles.name}>{pet.name}</Text>
          <Text style={styles.streak}>
            {streak.current} {streak.current === 1 ? 'day' : 'days'} in a row
          </Text>
          <View style={styles.pills}>
            <Pill icon="bed-outline" text={`${streak.skipDaysAvailable} skip ${streak.skipDaysAvailable === 1 ? 'day' : 'days'} saved`} />
            {pet.nextStageAt ? (
              <Pill icon="sparkles-outline" text={`${Math.max(0, pet.nextStageAt - pet.growth)} more to grow up`} />
            ) : null}
          </View>
          {streak.skipDayPending ? (
            <Text style={styles.gentle}>Yesterday was a skip day, your streak is safe.</Text>
          ) : null}
        </View>

        {pet.checkedInToday ? (
          <View style={styles.todayBox}>
            <Text style={styles.sectionTitle}>Today's song</Text>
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
          <Button label="Today's check-in" size="lg" onPress={() => router.push('/check-in/song')} />
        )}

        <Text style={styles.sectionTitle}>Keepsakes</Text>
        <View style={styles.shelf}>
          {KEEPSAKE_SLOTS.map((slot) => {
            const have = data.keepsakes.includes(slot.key);
            return (
              <View key={slot.key} style={[styles.slot, have && styles.slotHave]}>
                <Ionicons name={slot.icon} size={28} color={have ? colors.text : colors.textFaint} />
                <Text style={styles.slotText}>{have ? slot.label : 'Soon'}</Text>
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

function Pill({ icon, text }: { icon: 'bed-outline' | 'sparkles-outline'; text: string }) {
  return (
    <View style={styles.pill}>
      <Ionicons name={icon} size={14} color={colors.textMuted} />
      <Text style={styles.pillText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xl, gap: spacing.md },
  petArea: { alignItems: 'center', gap: spacing.xs, marginVertical: spacing.md },
  name: { color: colors.text, fontSize: 26, fontWeight: '800' },
  streak: { color: colors.textMuted, fontSize: 16, fontWeight: '600' },
  pills: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap', justifyContent: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  pillText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  gentle: { color: colors.textMuted, fontSize: 14, marginTop: spacing.sm, textAlign: 'center' },
  todayBox: { gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.sm },
  seeYou: { color: colors.electricGlow, fontSize: 16, fontWeight: '700', textAlign: 'center', marginTop: spacing.sm },
  shelf: { flexDirection: 'row', gap: spacing.sm },
  slot: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
  },
  slotHave: { borderStyle: 'solid', backgroundColor: colors.surface },
  slotText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  caption: { color: colors.textFaint, fontSize: 12, textAlign: 'center' },
});
