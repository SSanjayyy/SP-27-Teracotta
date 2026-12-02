import * as AuthSession from 'expo-auth-session';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { SpotifyAttribution } from '@/components/SpotifyAttribution';
import { Button, Muted, Notice, Screen, Title } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { isDemoMode } from '@/lib/mockData';
import { SPOTIFY_CLIENT_ID, SPOTIFY_DISCOVERY, SPOTIFY_SCOPES, connectSpotify } from '@/lib/spotify';

// Connect Spotify with PKCE. The app NEVER exchanges the code or sees tokens: it sends
// code + codeVerifier + redirectUri to Maurice's spotify-auth Edge Function (connectSpotify()).
// The redirect URI (syncd://spotify-callback) must be registered in the Spotify Dashboard, and Expo Go
// uses exp:// addresses, so test this screen in the development build.

WebBrowser.maybeCompleteAuthSession();
const redirectUri = Platform.OS === 'web'
  ? 'http://127.0.0.1:8081/spotify-callback'
  : AuthSession.makeRedirectUri({ scheme: 'syncd', path: 'spotify-callback' });


export default function ConnectSpotifyScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: SPOTIFY_CLIENT_ID,
      scopes: SPOTIFY_SCOPES,
      redirectUri,
      usePKCE: true,
      responseType: AuthSession.ResponseType.Code,
    },
    SPOTIFY_DISCOVERY
  );

  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const code = response.params.code;
      const verifier = request?.codeVerifier;
      if (!code || !verifier) {
        setError('Spotify sent back an incomplete answer. Please try again.');
        setBusy(false);
        return;
      }
      connectSpotify(code, verifier, redirectUri)
        .then(() => router.replace('/'))
        .catch((e: any) => {
          const msg = String(e?.message ?? '');
          setError(
            /403|allow|not registered|developer/i.test(msg)
              ? "This Spotify account isn't on SYNCD's tester list yet. Ask the SYNCD team to add your Spotify email, then try again."
              : msg || "Couldn't connect Spotify. Please try again."
          );
        })
        .finally(() => setBusy(false));
    } else if (response.type === 'cancel' || response.type === 'dismiss') {
      setError('No problem, you can connect any time.');
      setBusy(false);
    } else if (response.type === 'error') {
      setError(response.error?.message ?? "Couldn't connect Spotify. Please try again.");
      setBusy(false);
    }
  }, [response, request]);

  const onConnect = async () => {
    setError(null);
    if (isDemoMode) {
      router.replace('/'); // demo: Spotify counts as connected, Pet sends you on to Adopt
      return;
    }
    if (!SPOTIFY_CLIENT_ID) {
      setError('EXPO_PUBLIC_SPOTIFY_CLIENT_ID is missing from syncd-app/.env.');
      return;
    }
    setBusy(true);
    await promptAsync();
  };

  return (
    <Screen>
      <View style={styles.container}>
        <Title>Connect Spotify</Title>
        <Muted>
          SYNCD reads only your recently played songs and top artists, so you can pick a song of the day. It never
          changes anything in your Spotify account, and you can disconnect any time in Settings.
        </Muted>
        {error ? <Notice tone="error">{error}</Notice> : null}
      </View>
      <View style={styles.footer}>
        <Button label="Connect with Spotify" size="lg" onPress={onConnect} loading={busy} disabled={!request && !isDemoMode} />
        <SpotifyAttribution variant="footer" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.md },
  footer: { paddingBottom: spacing.xl, gap: spacing.sm },
});
