import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { formatShortDate } from '../../lib/format';
import { PatientRecord } from '../../types/api';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';
import { Logo } from '../ui/Logo';

/** A prescription laid out like a clinic slip ("resep"). Shows exactly what the doctor wrote. */
export function PrescriptionSlip({ record, patientName }: { record: PatientRecord; patientName: string }) {
  const doctorName = `dr. ${[record.doctor?.firstName, record.doctor?.lastName].filter(Boolean).join(' ')}`;
  const ref = String(record.id).replace(/-/g, '').slice(0, 10).toUpperCase();

  return (
    <View style={styles.slip} accessible accessibilityLabel={`Prescription from ${doctorName} for ${patientName}`}>
      <View style={styles.header}>
        <View>
          <Logo height={22} />
          <AppText variant="caption">Aido Care Clinic</AppText>
        </View>
        <View style={styles.headerRight}>
          <AppText variant="captionStrong">{doctorName}</AppText>
          <AppText variant="caption">{record.doctor?.specialty || 'General practice'}</AppText>
          <AppText variant="caption">{formatShortDate(record.createdAt)}</AppText>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.patientRow}>
          <AppText variant="caption">
            Patient: <AppText variant="captionStrong">{patientName}</AppText>
          </AppText>
          <AppText style={styles.ref}>No. {ref}</AppText>
        </View>

        {record.prescriptions.map((rx, i) => {
          const stopped = String(rx.status || '').toUpperCase() === 'DISCONTINUED';
          return (
            <View key={rx.id || i} style={[styles.item, stopped && { opacity: 0.55 }]}>
              <AppText style={styles.rx}>R/</AppText>
              <View style={styles.itemBody}>
                <AppText variant="bodyStrong" style={stopped ? styles.strike : undefined}>
                  {rx.medication} {rx.dosage ? <AppText variant="body">{rx.dosage}</AppText> : null}
                </AppText>
                <AppText variant="caption">{[rx.frequency, rx.duration].filter(Boolean).join(', for ')}</AppText>
                {rx.instructions ? <AppText variant="caption">{rx.instructions}</AppText> : null}
                {stopped && <AppText variant="captionStrong" style={{ color: colors.red700 }}>Stopped by your doctor</AppText>}
              </View>
            </View>
          );
        })}

        <View style={styles.footer}>
          <View style={styles.qr}>
            <QRCode value={`AIDOCARE:RX:${record.id}`} size={72} color={colors.textPrimary} backgroundColor="#ffffff" />
          </View>
          <View style={styles.signature}>
            <View style={styles.signLine} />
            <AppText variant="caption">{doctorName}</AppText>
          </View>
        </View>
        <AppText variant="caption" style={styles.note}>
          Take only as written by your doctor. Show this slip at the pharmacy.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slip: { backgroundColor: '#fffef9', borderRadius: radius.lg, overflow: 'hidden' },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, padding: 18, borderBottomWidth: 2, borderBottomColor: colors.primary },
  headerRight: { alignItems: 'flex-end' },
  body: { padding: 18, gap: 14 },
  patientRow: { flexDirection: 'row', justifyContent: 'space-between' },
  ref: { fontFamily: fonts.medium, fontSize: 11, color: colors.textSecondary },
  item: { flexDirection: 'row', gap: 10 },
  rx: { fontFamily: fonts.bold, fontStyle: 'italic', fontSize: 18, color: colors.primary },
  itemBody: { flex: 1, gap: 2, paddingBottom: 10, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: colors.border },
  strike: { textDecorationLine: 'line-through' },
  footer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  qr: { padding: 4, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, backgroundColor: '#ffffff' },
  signature: { alignItems: 'center' },
  signLine: { width: 130, height: 36, borderBottomWidth: 1, borderBottomColor: colors.textSecondary },
  note: { fontSize: 11, lineHeight: 15 },
});
