import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'captionStrong';

const variants = StyleSheet.create({
  display: { fontFamily: fonts.semibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6, color: colors.textPrimary },
  title: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: colors.textPrimary },
  heading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: colors.textPrimary },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSecondary },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  captionStrong: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.textPrimary },
});

export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: Variant }) {
  return <Text {...props} style={[variants[variant], style]} />;
}
