import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from './AppText';

const styleMap: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  pending: { label: 'Pending', bg: colors.amber50, text: colors.amber700, dot: colors.amber500 },
  confirmed: { label: 'Confirmed', bg: colors.primary50, text: colors.primary700, dot: colors.primary500 },
  completed: { label: 'Completed', bg: colors.slate100, text: colors.slate600, dot: colors.slate400 },
  cancelled: { label: 'Cancelled', bg: colors.red50, text: colors.red700, dot: colors.red600 },
  no_show: { label: 'No-show', bg: colors.red50, text: colors.red700, dot: colors.red600 },
  waiting: { label: 'Waiting', bg: colors.amber50, text: colors.amber700, dot: colors.amber500 },
};

export function StatusBadge({ status, inverse = false }: { status?: string; inverse?: boolean }) {
  const key = String(status || '').toLowerCase().replace(/[\s-]/g, '_');
  const s = styleMap[key] || { label: status || '', bg: colors.slate100, text: colors.slate600, dot: colors.slate400 };
  const bg = inverse ? 'rgba(255,255,255,0.16)' : s.bg;
  const fg = inverse ? colors.textInverse : s.text;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]} accessibilityLabel={`Status: ${s.label}`}>
      <View style={[styles.dot, { backgroundColor: inverse ? colors.textInverse : s.dot }]} />
      <AppText style={[styles.text, { color: fg }]}>{s.label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
});
