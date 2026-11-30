import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { SongCard } from '@/components/SongCard';
import { SpotifyAttribution, spotifyTrackUrl } from '@/components/SpotifyAttribution';
import { Button, EmptyState, ErrorState, LoadingState, Screen, Title } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { getMyPet } from '@/lib/pet';
import { getRecentSongs, type SpotifySong } from '@/lib/spotify';
import { useCheckIn } from '@/context/checkin';

// Step 1: song of the day, from the user's recently played tracks.
// One check-in per day: if today is already done, go straight to the result.

export default function SongStep() {
  const { song, setSong, setResult } = useCheckIn();
  const [songs, setSongs] = useState<SpotifySong[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const state = await getMyPet();
      if (state?.pet.checkedInToday) {
        setResult({ ...state, alreadyCheckedIn: true, usedSkipDay: false, streakReset: false, stageChanged: false, newKeepsakes: [] });
        router.replace('/check-in/result');
        return;
      }
      setSongs(await getRecentSongs({ refresh: true }));
    } catch (e: any) {
      setError(e?.message ?? "Couldn't load your recent songs.");
    }
  }, [setResult]);

  useEffect(() => { load(); }, [load]);

  const notConnected = !!error && /spotify/i.test(error) && /connect/i.test(error);

  return (
    <Screen>
      <Text style={styles.step}>Step 1 of 2</Text>
      <Title>Song of the day</Title>

      {error ? (
        <ErrorState
          message={error}
          onRetry={load}
          extra={notConnected ? <Button label="Connect Spotify" onPress={() => router.replace('/connect-spotify')} fullWidth={false} /> : null}
        />
      ) : !songs ? (
        <LoadingState />
      ) : songs.length === 0 ? (
        <EmptyState message="No recent songs found yet. Once you've played something on Spotify it will show up here." onAction={load} actionLabel="Refresh" />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(s, i) => `${s.spotifyTrackId}-${i}`}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <SongCard
              trackName={item.trackName}
              artistName={item.artistName}
              albumArtUrl={item.albumArtUrl}
              selected={song?.spotifyTrackId === item.spotifyTrackId && song?.playedAt === item.playedAt}
              onPress={() => setSong(item)}
            />
          )}
        />
      )}

      <View style={styles.footer}>
        <SpotifyAttribution url={spotifyTrackUrl(song?.spotifyTrackId)} />
        <Button label="Next" onPress={() => router.push('/check-in/mood')} disabled={!song} />
        <Button label="Cancel" variant="text" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { color: colors.textFaint, fontSize: 12, fontWeight: '700', marginTop: spacing.md },
  list: { gap: spacing.xs, paddingVertical: spacing.sm },
  footer: { gap: spacing.sm, paddingVertical: spacing.md },
});
