import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/constants/bookswap';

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
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], (disabled || pressed) && styles.dimmed]}>
      <Text style={[styles.label, variant === 'primary' && styles.inverseLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 46, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  primary: { backgroundColor: colors.primary },
  accent: { backgroundColor: colors.accent },
  outline: { backgroundColor: colors.white, borderColor: colors.fieldBorder, borderWidth: 1 },
  dimmed: { opacity: 0.6 },
  label: { color: colors.text, textAlign: 'center', fontSize: 15, fontWeight: '600' },
  inverseLabel: { color: colors.white },
});
