import { Check } from 'phosphor-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '../../theme/tokens';
import { AppText } from './AppText';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
}

export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      hitSlop={6}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>{checked && <Check size={13} weight="bold" color={colors.textInverse} />}</View>
      <View style={styles.label}>{typeof label === 'string' ? <AppText variant="body" style={styles.text}>{label}</AppText> : label}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  box: {
    width: 20,
    height: 20,
    marginTop: 1,
    borderRadius: radius.sm - 3,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flex: 1 },
  text: { fontSize: 14, lineHeight: 20 },
});
