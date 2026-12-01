import { Eye, EyeSlash, LockSimple } from 'phosphor-react-native';
import React, { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { colors } from '../../theme/tokens';
import { Input, InputProps } from './Input';

export const PasswordInput = forwardRef<React.ComponentRef<typeof TextInput>, InputProps>(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={ref}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      icon={(color) => <LockSimple size={18} color={color} />}
      rightElement={(
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          hitSlop={8}
          style={styles.toggle}
        >
          {visible ? <EyeSlash size={20} color={colors.textMuted} /> : <Eye size={20} color={colors.textMuted} />}
        </Pressable>
      )}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  toggle: { padding: 6, marginRight: -6 },
});
