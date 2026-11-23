import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PetView } from '@/components/PetView';
import { Button, Input, Muted, Notice, Screen, Title } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { adoptPet, colorKeyForGenre, type ColorKey } from '@/lib/pet';
import { getTopArtists } from '@/lib/spotify';

// Adopt the egg + name it. Top artists only preview the colour here (the backend sets the real one);
// no artist names or images are shown, so no attribution is needed on this screen.
// After adopting, the user is asked about reminders (lib/notifications.ts), then goes to Pet.

const MAX = 24;

export default function AdoptScreen() {
  const [name, setName] = useState('');
  const [colorKey, setColorKey] = useState<ColorKey>('green');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // No top artists yet just means the default colour. Never block on this.
    getTopArtists()
      .then((artists) => artists[0] && setColorKey(colorKeyForGenre(artists[0].genre)))
      .catch(() => {});
  }, []);

  const onAdopt = async () => {
    setBusy(true);
    setError(null);
    try {
      await adoptPet(name);
      router.replace('/reminders-offer');
    } catch (e: any) {
      setError(e?.message ?? "Couldn't adopt your pet. Please try again.");
      setBusy(false);
    }
  };

  const trimmed = name.trim();

  return (
    <Screen>
      <View style={styles.container}>
        <Title>Meet your egg</Title>
        <Muted>Check in each day and it will hatch and grow up with you.</Muted>
        <View style={styles.pet}>
          <PetView stage="egg" mood="calm" colorKey={colorKey} />
        </View>
        <Input
          value={name}
          onChangeText={(t) => setName(t.slice(0, MAX))}
          placeholder="Give it a name"
          autoCapitalize="words"
          maxLength={MAX}
          accessibilityLabel="Pet name"
        />
        <Text style={styles.counter}>{trimmed.length}/{MAX}</Text>
        {error ? <Notice tone="error">{error}</Notice> : null}
      </View>
      <View style={styles.footer}>
        <Button label="Adopt" size="lg" onPress={onAdopt} loading={busy} disabled={!trimmed} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  pet: { alignItems: 'center', marginVertical: spacing.md },
  counter: { color: colors.textFaint, fontSize: 12, textAlign: 'right' },
  footer: { paddingBottom: spacing.xl },
});
