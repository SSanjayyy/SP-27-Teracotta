import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

// Required on EVERY screen that shows Spotify data (Connect, Adopt if artists show, Pet song card,
// Check-in step 1, My Week, day detail). See SANJAY_BRIEF.md "<SpotifyAttribution/>".
//
// TODO(logo): Donalthea is downloading the official full logo (icon + wordmark) into
// syncd-app/assets/spotify/spotify_full_logo_white.png. Once it's there, replace <LogoSlot/> with:
//
//   <Image
//     source={require('@/assets/spotify/spotify_full_logo_white.png')}
//     style={{ width: 90, height: 27 }}   // >= 70 px wide, keep the file's aspect ratio
//     resizeMode="contain"
//     accessibilityLabel="Spotify"
//   />
//
// Never redraw, recolour, stretch or crop the logo. White logo on our dark background.

const SPOTIFY_HOME = 'https://open.spotify.com';

type Props = {
  /** The Spotify URL of the item shown (track/artist). Falls back to open.spotify.com. */
  url?: string;
  variant?: 'inline' | 'footer';
};

export function SpotifyAttribution({ url, variant = 'inline' }: Props) {
  const open = () => Linking.openURL(url || SPOTIFY_HOME).catch(() => {});

  return (
    <View style={[styles.row, variant === 'footer' && styles.footer]}>
      <LogoSlot />
      <Pressable
        onPress={open}
        accessibilityRole="link"
        accessibilityLabel="Open Spotify"
        hitSlop={8}
      >
        <Text style={styles.link}>OPEN SPOTIFY</Text>
      </Pressable>
    </View>
  );
}

/** Temporary stand-in until the official logo file is in assets/spotify/. Not a logo drawing. */
function LogoSlot() {
  return (
    <View style={styles.logoSlot} accessibilityLabel="Spotify">
      <Text style={styles.logoSlotText}>Spotify</Text>
    </View>
  );
}

/** Track link from a Spotify track id (demo ids just open Spotify's home page). */
export function spotifyTrackUrl(trackId: string | null | undefined): string | undefined {
  if (!trackId || trackId.startsWith('demo-')) return undefined;
  return `https://open.spotify.com/track/${trackId}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footer: {
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  logoSlot: {
    minWidth: 90,
    height: 27,
    justifyContent: 'center',
  },
  logoSlotText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
