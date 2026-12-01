import { CaretRight } from 'phosphor-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatTime, queueLabel } from '../lib/format';
import { colors, fonts, radius } from '../theme/tokens';
import { AppText } from './ui/AppText';
import { StatusBadge } from './ui/StatusBadge';

/** One appointment in a list: calendar leaf, who, when, status. */
export function VisitRow({
  date,
  time,
  title,
  subtitle,
  status,
  queueNumber,
  showQueue,
  onPress,
  first,
}: {
  date: string;
  time?: string;
  title: string;
  subtitle?: string;
  status?: string;
  queueNumber?: number | null;
  showQueue?: boolean;
  onPress?: () => void;
  first?: boolean;
}) {
  const d = new Date(`${date}T00:00:00`);
  const queue = showQueue ? queueLabel(queueNumber) : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.row, !first && styles.divider, pressed && styles.pressed]}
    >
      <View style={styles.leaf} accessibilityElementsHidden importantForAccessibility="no">
        <AppText variant="caption" style={styles.month}>{d.toLocaleDateString('en-US', { month: 'short' })}</AppText>
        <AppText style={styles.day}>{d.getDate()}</AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong" numberOfLines={1}>{title}</AppText>
        <AppText variant="caption" numberOfLines={1}>
          {[subtitle, formatTime(time), queue ? `queue ${queue}` : null].filter(Boolean).join(', ')}
        </AppText>
        {status && <View style={styles.badge}><StatusBadge status={status} /></View>}
      </View>
      {onPress && <CaretRight size={18} color={colors.textPlaceholder} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: colors.surface },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  pressed: { backgroundColor: colors.surfaceMuted },
  leaf: { width: 50, alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingVertical: 6 },
  month: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14 },
  day: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 23, color: colors.textPrimary },
  body: { flex: 1, gap: 2 },
  badge: { marginTop: 4 },
});
