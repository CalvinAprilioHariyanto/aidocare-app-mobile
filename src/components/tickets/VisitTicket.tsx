import { Clock, MapPin, Stethoscope } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { formatTime, formatVisitDay } from '../../lib/format';
import { Appointment } from '../../types/api';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';
import { Logo } from '../ui/Logo';

/** Same QR payload as the web ticket, for front-desk check-in. */
function qrValue(apt: Appointment) {
  return `AIDOCARE:VISIT:${apt.id}:Q${apt.queueNumber ?? '-'}:${apt.date}T${apt.time}`;
}

/** Clinic queue ticket with a check-in QR code, drawn like a real paper ticket. */
export function VisitTicket({
  appointment,
  patientName,
  doctorName,
  specialty,
  notchColor = colors.slate900,
}: {
  appointment: Appointment;
  patientName: string;
  doctorName: string;
  specialty: string;
  notchColor?: string;
}) {
  const queue = appointment.queueNumber != null ? String(appointment.queueNumber).padStart(3, '0') : '—';
  const ref = String(appointment.id).replace(/-/g, '').slice(0, 10).toUpperCase();

  return (
    <View style={styles.ticket} accessible accessibilityLabel={`Queue ticket number ${queue} for ${patientName} with ${doctorName}`}>
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Logo height={22} />
        </View>
        <View style={styles.headerRight}>
          <AppText style={styles.headerSmall}>Queue ticket</AppText>
          <AppText style={styles.headerStrong}>Aido Care Clinic</AppText>
        </View>
      </View>

      <View style={styles.body}>
        <AppText variant="caption" style={styles.center}>Your queue number</AppText>
        <AppText style={styles.queue}>{queue}</AppText>
        <AppText variant="bodyStrong" style={styles.center}>{patientName}</AppText>

        <View style={styles.box}>
          <Stethoscope size={18} color={colors.primary} />
          <View style={styles.flex}>
            <AppText variant="captionStrong">{doctorName}</AppText>
            <AppText variant="caption">{specialty}</AppText>
          </View>
        </View>
        <View style={styles.row}>
          <View style={[styles.box, styles.flex]}>
            <View>
              <AppText variant="caption">Date</AppText>
              <AppText variant="captionStrong">{formatVisitDay(appointment.date)}</AppText>
            </View>
          </View>
          <View style={[styles.box, styles.flex]}>
            <Clock size={14} color={colors.textMuted} />
            <View>
              <AppText variant="caption">Time</AppText>
              <AppText variant="captionStrong">{formatTime(appointment.time)}</AppText>
            </View>
          </View>
        </View>
        <View style={styles.location}>
          <MapPin size={14} color={colors.textMuted} />
          <AppText variant="caption">{appointment.location || 'Aido Care Clinic, front desk on the ground floor'}</AppText>
        </View>
      </View>

      <View style={styles.perforation}>
        <View style={[styles.notch, styles.notchLeft, { backgroundColor: notchColor }]} />
        <View style={styles.dash} />
        <View style={[styles.notch, styles.notchRight, { backgroundColor: notchColor }]} />
      </View>

      <View style={styles.stub}>
        <View style={styles.qr}>
          <QRCode value={qrValue(appointment)} size={100} color={colors.textPrimary} backgroundColor="#ffffff" />
        </View>
        <View style={styles.flex}>
          <AppText variant="captionStrong">Scan at the front desk</AppText>
          <AppText variant="caption">Arrive 15 minutes early and bring your ID.</AppText>
          <AppText style={styles.ref}>REF {ref}</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  ticket: { backgroundColor: colors.surface, borderRadius: 24, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 14 },
  logoBox: { backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 4 },
  headerRight: { alignItems: 'flex-end' },
  headerSmall: { fontFamily: fonts.medium, fontSize: 11, color: colors.primary100 },
  headerStrong: { fontFamily: fonts.semibold, fontSize: 12, color: colors.textInverse },
  body: { padding: 18, gap: 10 },
  queue: { fontFamily: fonts.bold, fontSize: 64, lineHeight: 70, letterSpacing: -2, color: colors.primary, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: 12 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  perforation: { height: 2, justifyContent: 'center' },
  dash: { marginHorizontal: 16, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.border },
  notch: { position: 'absolute', width: 24, height: 24, borderRadius: 12, top: -11 },
  notchLeft: { left: -12 },
  notchRight: { right: -12 },
  stub: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  qr: { padding: 6, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: '#ffffff' },
  ref: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 1, color: colors.textSecondary, marginTop: 6 },
});
