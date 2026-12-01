import React from 'react';
import { ActivityIndicator, Pressable, PressableProps, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from './AppText';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'inverse';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const palette: Record<Variant, { bg: string; bgPressed: string; text: string; border?: string }> = {
  primary: { bg: colors.primary, bgPressed: colors.primary800, text: colors.textInverse },
  outline: { bg: colors.surface, bgPressed: colors.surfaceMuted, text: colors.textPrimary, border: colors.border },
  ghost: { bg: 'transparent', bgPressed: colors.primary50, text: colors.primary },
  danger: { bg: colors.surface, bgPressed: colors.red50, text: colors.red700, border: colors.red200 },
  inverse: { bg: colors.surface, bgPressed: colors.primary50, text: colors.primary800 },
};

const heights: Record<Size, number> = { sm: 38, md: 46, lg: 52 };

export function Button({ title, variant = 'primary', size = 'lg', loading, disabled, icon, style, fullWidth, ...props }: ButtonProps) {
  const p = palette[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      {...props}
      style={({ pressed }) => [
        styles.base,
        {
          height: heights[size],
          paddingHorizontal: size === 'sm' ? 14 : 20,
          borderRadius: size === 'sm' ? radius.sm + 2 : radius.md,
          backgroundColor: pressed ? p.bgPressed : p.bg,
          borderColor: p.border || 'transparent',
          borderWidth: p.border ? 1 : 0,
          opacity: isDisabled && !loading ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : undefined,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator size="small" color={p.text} /> : icon}
        <AppText style={{ fontFamily: fonts.semibold, fontSize: size === 'sm' ? 14 : 15, color: p.text }}>{title}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
