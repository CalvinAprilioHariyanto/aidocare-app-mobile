import { CheckCircle, Info, WarningCircle } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '../../theme/tokens';
import { AppText } from './AppText';

/** Inline message box for errors, notices and success states. */
export function Notice({ tone = 'error', message, style }: { tone?: 'error' | 'info' | 'success'; message: string; style?: ViewStyle }) {
  const map = {
    error: { bg: colors.red50, fg: colors.red800, Icon: WarningCircle },
    info: { bg: colors.surfaceMint, fg: colors.primary800, Icon: Info },
    success: { bg: colors.surfaceMint, fg: colors.primary800, Icon: CheckCircle },
  }[tone];
  const { Icon } = map;
  return (
    <View
      style={[styles.notice, { backgroundColor: map.bg }, style]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon size={18} weight="fill" color={map.fg} />
      <AppText variant="body" style={{ flex: 1, color: map.fg, fontSize: 14, lineHeight: 20 }}>{message}</AppText>
    </View>
  );
}

/** Empty or not-yet-available state with a next step. Pass a Phosphor icon component. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      {Icon && (
        <View style={styles.emptyIcon}>
          <Icon size={24} color={colors.primary} />
        </View>
      )}
      <AppText variant="bodyStrong" style={styles.center}>{title}</AppText>
      {description && <AppText variant="caption" style={[styles.center, styles.emptyBody]}>{description}</AppText>}
      {action && <View style={styles.emptyAction}>{action}</View>}
    </View>
  );
}

/** Grey placeholder block shown while data loads. */
export function Skeleton({ height = 72, style }: { height?: number; style?: ViewStyle }) {
  return <View style={[{ height, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }, style]} accessibilityLabel="Loading" />;
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12 },
  empty: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 20 },
  emptyIcon: { width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  center: { textAlign: 'center' },
  emptyBody: { marginTop: 4, maxWidth: 280 },
  emptyAction: { marginTop: 18 },
});
