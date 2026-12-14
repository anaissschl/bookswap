import { Pressable, StyleSheet, Text } from 'react-native';

import { bodyText, colors } from '@/constants/bookswap';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'accent' | 'outline';
};

export function ActionButton({ label, onPress, disabled, variant = 'primary' }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={3}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], (disabled || pressed) && styles.dimmed]}>
      <Text style={[styles.label, variant === 'primary' && styles.inverseLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 38, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 6 },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  accent: { backgroundColor: colors.accent, borderColor: colors.accent },
  outline: { backgroundColor: colors.white, borderColor: '#6c757d' },
  dimmed: { opacity: 0.6 },
  label: { ...bodyText, color: '#000000', textAlign: 'center', fontWeight: '600' },
  inverseLabel: { color: colors.white },
});
