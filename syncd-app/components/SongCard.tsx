import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

// Song row/card for Spotify songs. Album art is always square, uncropped (contain), no overlays.

type Props = {
  trackName: string;
  artistName: string;
  albumArtUrl: string | null;
  size?: 'row' | 'card';
  selected?: boolean;
  onPress?: () => void;
};

export function SongCard({ trackName, artistName, albumArtUrl, size = 'row', selected, onPress }: Props) {
  const art = size === 'card' ? 120 : 56;

  const body = (
    <View style={[styles.container, size === 'card' && styles.card, selected && styles.selected]}>
      <View style={[styles.artBox, { width: art, height: art }]}>
        {albumArtUrl ? (
          <Image
            source={{ uri: albumArtUrl }}
            style={{ width: art, height: art }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <Ionicons name="musical-notes" size={art * 0.4} color={colors.textFaint} />
        )}
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, size === 'card' && styles.titleCard]} numberOfLines={2}>
          {trackName}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {artistName}
        </Text>
      </View>
      {selected ? <Ionicons name="checkmark-circle" size={24} color={colors.electricGlow} /> : null}
    </View>
  );

  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={`${trackName} by ${artistName}`}
      style={({ pressed }) => pressed && { opacity: 0.8 }}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  card: {
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  selected: {
    borderColor: colors.electricGlow,
    backgroundColor: colors.electricDim,
  },
  artBox: {
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  titleCard: { fontSize: 18 },
  artist: { color: colors.textMuted, fontSize: 13 },
});
