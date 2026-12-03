import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/constants/theme';

/** Full-screen dark container that respects the notch / status bar. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {/* On wide screens (web on a laptop) keep the app in a phone-width column. */}
      <View style={styles.column}>{children}</View>
    </SafeAreaView>
  );
}

/** Standard page heading. */
export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

/** Secondary text for descriptions and supporting information. */
export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

/** Consistent text input that can still accept standard TextInput props. */
export function Input(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.textFaint}
      autoCapitalize="none"
      autoCorrect={false}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'destructive' | 'text';
  /** Optional icon shown before the label. */
  icon?: ComponentProps<typeof Ionicons>['name'];
};

/** Reusable button with consistent variants, sizes, and loading states. */
export function Button({
  label,
  onPress,
  loading = false,
  disabled = false,
  fullWidth = true,
  size = 'md',
  variant = 'primary',
  icon,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={loading ? `${label}, loading` : label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        size === 'sm' && styles.buttonSizeSM,
        size === 'md' && styles.buttonSizeMD,
        size === 'lg' && styles.buttonSizeLG,
        variant === 'primary' && styles.buttonVariantPrimary,
        variant === 'secondary' && styles.buttonVariantSecondary,
        variant === 'destructive' && styles.buttonVariantDestructive,
        variant === 'text' && styles.buttonVariantText,
        fullWidth && styles.buttonFullWidth,
        pressed && !isDisabled && styles.buttonPressed,
        isDisabled && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === 'lg' ? 20 : 17}
              color={variant === 'text' ? colors.electricGlow : colors.text}
            />
          ) : null}
          <Text
            style={[
              styles.buttonLabel,
              variant === 'text' && styles.buttonTextVariant,
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

/** Displays an informational or error message. */
export function Notice({
  tone,
  children,
}: {
  tone: 'error' | 'info';
  children: ReactNode;
}) {
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      style={[
        styles.notice,
        { borderColor: tone === 'error' ? colors.danger : colors.electric },
      ]}
    >
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.void,
    paddingHorizontal: spacing.md,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },

  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },

  muted: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 21,
  },

  input: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },

  button: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },

  buttonFullWidth: {
    alignSelf: 'stretch',
  },

  buttonSizeSM: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },

  buttonSizeMD: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
  },

  buttonSizeLG: {
    minHeight: 54,
    paddingHorizontal: spacing.lg,
    paddingVertical: 16,
  },

  buttonVariantPrimary: {
    backgroundColor: colors.electric,
  },

  buttonVariantSecondary: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },

  buttonVariantDestructive: {
    backgroundColor: colors.danger,
  },

  buttonVariantText: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
  },

  buttonLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },

  buttonTextVariant: {
    color: colors.electricGlow,
  },

  buttonPressed: {
    opacity: 0.75,
  },

  buttonDisabled: {
    opacity: 0.55,
  },

  notice: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },

  noticeText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
});

// ---- The four screen states (see SANJAY_BRIEF.md "Every screen: the four states") ----------

/** Centered spinner that fills the space, so nothing jumps when data arrives. */
export function LoadingState({ label }: { label?: string }) {
  return (
    <View style={stateStyles.center} accessibilityLabel={label ?? 'Loading'}>
      <ActivityIndicator color={colors.electric} size="large" />
      {label ? <Text style={stateStyles.caption}>{label}</Text> : null}
    </View>
  );
}

/** Friendly empty line plus the next action. */
export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={stateStyles.center}>
      <Text style={stateStyles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <View style={stateStyles.action}>
          <Button label={actionLabel} onPress={onAction} fullWidth={false} />
        </View>
      ) : null}
    </View>
  );
}

/** Error from lib (safe to show) plus "Try again". Never a blank screen. */
export function ErrorState({
  message,
  onRetry,
  extra,
}: {
  message: string;
  onRetry?: () => void;
  extra?: ReactNode;
}) {
  return (
    <View style={stateStyles.center}>
      <Notice tone="error">{message}</Notice>
      {onRetry ? (
        <View style={stateStyles.action}>
          <Button label="Try again" onPress={onRetry} variant="secondary" fullWidth={false} />
        </View>
      ) : null}
      {extra}
    </View>
  );
}

/** Small "Demo mode" pill for tab headers. Renders nothing outside demo mode. */
export function DemoBadge({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <View style={stateStyles.badge} accessibilityLabel="Demo mode">
      <Text style={stateStyles.badgeText}>Demo mode</Text>
    </View>
  );
}

/** Tab page heading with an optional demo badge on the right. */
export function TabHeader({ title, demo }: { title: string; demo: boolean }) {
  return (
    <View style={stateStyles.header}>
      <Text style={styles.title}>{title}</Text>
      <DemoBadge visible={demo} />
    </View>
  );
}

const stateStyles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  caption: { color: colors.textMuted, fontSize: 14 },
  message: { color: colors.textMuted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  action: { marginTop: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.warn,
  },
  badgeText: { color: colors.warn, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
});
