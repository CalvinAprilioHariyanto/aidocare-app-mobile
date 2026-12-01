import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '../../theme/tokens';
import { AppText } from './AppText';

interface CardProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}

/** Content section: white surface, hairline border, no shadow (same as the web Panel). */
export function Card({ title, description, action, children, style, padded = true }: CardProps) {
  return (
    <View style={[styles.card, style]}>
      {(title || action) && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title && <AppText variant="heading">{title}</AppText>}
            {description && <AppText variant="caption">{description}</AppText>}
          </View>
          {action}
        </View>
      )}
      <View style={padded ? styles.body : undefined}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, paddingTop: 18 },
  headerText: { flex: 1, gap: 2 },
  body: { padding: 18 },
});
