import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { colors, radius, spacing } from '@/constants/theme';

export function PetScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function PetHeader({ title, subtitle, back = true }: { title: string; subtitle?: string; back?: boolean }) {
  return (
    <View style={styles.header}>
      {back ? (
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={23} color={colors.text} />
        </Pressable>
      ) : <View style={styles.backSpacer} />}
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.backSpacer} />
    </View>
  );
}

export function PetCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PetButton({ label, onPress, icon, secondary = false }: { label: string; onPress: () => void; icon?: React.ComponentProps<typeof Ionicons>['name']; secondary?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      {icon && <Ionicons name={icon} size={18} color={colors.text} />}
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.progressHeading}><Text style={styles.smallLabel}>{label}</Text><Text style={styles.progressValue}>{value}%</Text></View>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, value))}%` }]} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.void },
  content: { paddingHorizontal: spacing.md, paddingBottom: 44, gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.sm, paddingBottom: spacing.sm },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  backSpacer: { width: 40 },
  headerText: { flex: 1, alignItems: 'center' },
  headerTitle: { color: colors.text, fontSize: 21, fontWeight: '800' },
  headerSubtitle: { color: colors.textMuted, fontSize: 12, marginTop: 3 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  button: { minHeight: 48, borderRadius: radius.md, backgroundColor: colors.electric, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  secondaryButton: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.borderStrong },
  buttonText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  pressed: { opacity: 0.78 },
  smallLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  progressHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressValue: { color: colors.electricGlow, fontWeight: '800', fontSize: 12 },
  progressTrack: { height: 9, borderRadius: 6, backgroundColor: colors.void, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 6, backgroundColor: colors.electric },
});
