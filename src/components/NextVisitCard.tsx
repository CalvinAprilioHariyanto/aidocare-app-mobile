import { router } from 'expo-router';
import { CalendarBlank, Clock, MapPin, QrCode } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { doctorNameOf, formatTime, formatVisitDay, queueLabel, specialtyOf } from '../lib/format';
import { Appointment } from '../types/api';
import { colors, fonts, radius } from '../theme/tokens';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

/** The patient's next visit drawn as a teal queue ticket, like the web dashboard. */
export function NextVisitCard({ appointment }: { appointment: Appointment }) {
  const queue = queueLabel(appointment.queueNumber);
  return (
    <View style={styles.card}>
      <View style={styles.main}>
        <View style={styles.row}>
          <AppText variant="caption" style={styles.soft}>Your next visit</AppText>
          <StatusBadge status={appointment.status} inverse />
        </View>
        <AppText style={styles.doctor} numberOfLines={1}>{doctorNameOf(appointment)}</AppText>
        <AppText variant="body" style={styles.soft}>{specialtyOf(appointment)}</AppText>

        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <CalendarBlank size={16} color={colors.primary200} />
            <AppText style={styles.metaText}>{formatVisitDay(appointment.date)}</AppText>
          </View>
          <View style={styles.metaItem}>
            <Clock size={16} color={colors.primary200} />
            <AppText style={styles.metaText}>{formatTime(appointment.time)}</AppText>
          </View>
          <View style={styles.metaItem}>
            <MapPin size={16} color={colors.primary200} />
            <AppText style={styles.metaText}>{appointment.location || 'Aido Care Clinic'}</AppText>
          </View>
        </View>
      </View>

      <View style={styles.stub}>
        <View>
          <AppText variant="caption" style={styles.soft}>Queue number</AppText>
          <AppText style={styles.queue}>{queue || '—'}</AppText>
        </View>
        <View style={styles.stubActions}>
          <Button title="Ticket" size="sm" variant="inverse" icon={<QrCode size={16} weight="bold" color={colors.primary800} />} onPress={() => router.push(`/ticket/${appointment.id}`)} />
          <AppText style={styles.detailsLink} onPress={() => router.push(`/appointment/${appointment.id}`)} accessibilityRole="link">
            View details
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: radius.xl, overflow: 'hidden' },
  main: { padding: 20, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  soft: { color: colors.primary100 },
  doctor: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: colors.textInverse },
  meta: { marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textInverse },
  stub: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: 'rgba(255,255,255,0.35)',
  },
  stubActions: { alignItems: 'flex-end', gap: 4 },
  detailsLink: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textInverse, textDecorationLine: 'underline', paddingVertical: 6 },
  queue: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 44, letterSpacing: -1, color: colors.textInverse },
});
