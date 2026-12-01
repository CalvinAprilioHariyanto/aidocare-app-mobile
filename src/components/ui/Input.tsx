import React, { forwardRef, useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: (color: string) => React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const Input = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(function Input(
  { label, error, helperText, icon, rightElement, containerStyle, style, onFocus, onBlur, ...props },
  ref
) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.red600 : focused ? colors.primary : colors.border;
  const iconColor = focused ? colors.primary : colors.textPlaceholder;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <AppText variant="label">{label}</AppText>}
      <View style={[styles.field, { borderColor }, focused && styles.focused]}>
        {icon && <View style={styles.icon}>{icon(iconColor)}</View>}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textPlaceholder}
          accessibilityLabel={label}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, style]}
        />
        {rightElement}
      </View>
      {(error || helperText) && (
        <AppText variant="caption" style={error ? styles.error : undefined}>
          {error || helperText}
        </AppText>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: 6 },
  field: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  focused: { shadowColor: colors.primary, shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
  icon: { marginRight: 10 },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.textPrimary, paddingVertical: 12 },
  error: { color: colors.red700, fontFamily: fonts.medium },
});
