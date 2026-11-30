import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PetView } from '@/components/PetView';
import { Button, Screen } from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { MOOD_LABELS, type KeepsakeKey } from '@/lib/pet';
import { useCheckIn } from '@/context/checkin';

const KEEPSAKE_NAMES: Record<KeepsakeKey, string> = {
  week_together: 'a week-together keepsake',
  two_weeks_together: 'a two-weeks-together keepsake',
  month_together: 'a month-together keepsake',
};

export default function ResultScreen() {
  const { result } = useCheckIn();

  if (!result) return <Redirect href="/check-in/song" />;

  const { pet, streak } = result;
  const lines: string[] = [];
  if (result.alreadyCheckedIn) lines.push("You've already checked in today. See you tomorrow!");
  else {
    lines.push(`${pet.name} is feeling ${MOOD_LABELS[pet.mood].toLowerCase()} with you.`);
    if (result.stageChanged) lines.push(pet.stage === 'baby' ? `${pet.name} hatched!` : `${pet.name} grew up!`);
    if (result.usedSkipDay) lines.push('A skip day kept your streak going.');
    if (result.streakReset) lines.push('A fresh start. Welcome back!');
    for (const k of result.newKeepsakes) lines.push(`You got ${KEEPSAKE_NAMES[k]}.`);
  }

  return (
    <Screen>
      <View style={styles.container}>
        <PetView
          stage={pet.stage}
          mood={pet.mood}
          colorKey={pet.colorKey}
          growth={pet.growth}
          reactKey={result.alreadyCheckedIn ? undefined : 1}
        />
        <Text style={styles.streak}>{streak.current} {streak.current === 1 ? 'day' : 'days'} in a row</Text>
        {lines.map((l) => <Text key={l} style={styles.line}>{l}</Text>)}
      </View>
      <View style={styles.footer}>
        <Button label="Done" size="lg" onPress={() => router.dismissTo('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  streak: { color: colors.text, fontSize: 20, fontWeight: '800' },
  line: { color: colors.textMuted, fontSize: 16, textAlign: 'center', lineHeight: 23 },
  footer: { paddingBottom: spacing.xl },
});
