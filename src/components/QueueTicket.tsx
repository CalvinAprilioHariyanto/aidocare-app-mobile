import { Clock } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors, fonts, radius } from '../theme/tokens';
import { AppText } from './ui/AppText';

interface QueueTicketProps {
  number: string;
  doctor: string;
  detail: string;
  serving?: string;
  wait?: string;
  status?: string;
  style?: ViewStyle;
  /** Color behind the ticket, used to "cut" the notches in the perforation. */
  notchColor?: string;
}

/**
 * The Aido Care signature element: a clinic queue ticket with a perforated stub.
 * Used as an illustration on the login screen.
 */
export function QueueTicket({ number, doctor, detail, serving, wait, status = 'Waiting', style, notchColor = colors.primary900 }: QueueTicketProps) {
  return (
    <View style={[styles.ticket, style]} accessible accessibilityLabel={`Example queue ticket, number ${number}`}>
      <View style={styles.top}>
        <View style={styles.row}>
          <AppText variant="caption" style={styles.muted}>Your queue number</AppText>
          <View style={styles.pill}>
            <View style={styles.dot} />
            <AppText style={styles.pillText}>{status}</AppText>
          </View>
        </View>
        <AppText style={styles.number}>{number}</AppText>
        <AppText variant="captionStrong" style={styles.doctor}>{doctor}</AppText>
        <AppText variant="caption">{detail}</AppText>
      </View>

      <View style={styles.perforation}>
        <View style={[styles.notch, styles.notchLeft, { backgroundColor: notchColor }]} />
        <View style={styles.dash} />
        <View style={[styles.notch, styles.notchRight, { backgroundColor: notchColor }]} />
      </View>

      {(serving || wait) && (
        <View style={[styles.row, styles.bottom]}>
          {serving && (
            <AppText variant="caption">
              Now serving <AppText variant="captionStrong">{serving}</AppText>
            </AppText>
          )}
          {wait && (
            <View style={styles.wait}>
              <Clock size={13} weight="bold" color={colors.textSecondary} />
              <AppText variant="caption" style={{ color: colors.textSecondary }}>{wait}</AppText>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: { width: 240, backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden', transform: [{ rotate: '-1.5deg' }] },
  top: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { fontSize: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.amber50, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.amber500 },
  pillText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.amber700 },
  number: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 42, letterSpacing: -1, color: colors.primary, marginTop: 2 },
  doctor: { marginTop: 6 },
  perforation: { height: 1, justifyContent: 'center' },
  dash: { marginHorizontal: 14, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  notch: { position: 'absolute', width: 16, height: 16, borderRadius: 8, top: -8 },
  notchLeft: { left: -8 },
  notchRight: { right: -8 },
  bottom: { paddingHorizontal: 16, paddingVertical: 11 },
  wait: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
