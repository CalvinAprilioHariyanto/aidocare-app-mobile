import { ClipboardText, FileText, Pill, X } from 'phosphor-react-native';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrescriptionSlip } from '../../components/tickets/PrescriptionSlip';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState, Notice, Skeleton } from '../../components/ui/Feedback';
import { Screen } from '../../components/ui/Screen';
import { useAuth } from '../../context/AuthContext';
import { formatShortDate } from '../../lib/format';
import { useData } from '../../lib/useData';
import { listMyRecords } from '../../services/api';
import { PatientRecord } from '../../types/api';
import { colors, radius } from '../../theme/tokens';

/** The patient's records from past visits, with prescriptions shown as slips. */
export default function MyRecords() {
  const { user } = useAuth();
  const { data: records, loading, error, refresh, refreshing } = useData(listMyRecords, [] as PatientRecord[]);
  const [open, setOpen] = useState<PatientRecord | null>(null);
  const patientName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Patient';

  return (
    <Screen back="Profile" title="Medical records" subtitle="Notes and prescriptions your doctors wrote." refreshing={refreshing} onRefresh={refresh}>
      {error && <Notice message={`Your records didn’t load. ${error}`} />}
      {loading ? (
        <Skeleton height={180} />
      ) : records.length === 0 ? (
        <Card>
          <EmptyState icon={FileText} title="No records yet" description="After a visit, your doctor’s notes and prescriptions appear here." />
        </Card>
      ) : (
        records.map((r) => (
          <Card key={r.id}>
            <View style={styles.head}>
              <View style={styles.icon}>
                <ClipboardText size={20} color={colors.primary} />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{r.title}</AppText>
                <AppText variant="caption">
                  dr. {[r.doctor?.firstName, r.doctor?.lastName].filter(Boolean).join(' ')}, {formatShortDate(r.createdAt)}
                </AppText>
              </View>
            </View>
            <View style={styles.fields}>
              {[
                ['Summary', r.summary],
                ['Diagnosis', r.diagnosis],
                ['Treatment', r.treatment],
                ['Notes from your doctor', r.notes],
              ]
                .filter(([, v]) => v)
                .map(([label, value]) => (
                  <View key={label} style={styles.field}>
                    <AppText variant="caption">{label}</AppText>
                    <AppText variant="body" style={styles.value}>{value}</AppText>
                  </View>
                ))}
            </View>
            {r.prescriptions.length > 0 && (
              <Button
                title={`View prescription (${r.prescriptions.length})`}
                variant="outline"
                size="sm"
                icon={<Pill size={16} color={colors.textPrimary} />}
                onPress={() => setOpen(r)}
                style={styles.rxButton}
              />
            )}
          </Card>
        ))
      )}

      <Modal visible={Boolean(open)} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <SafeAreaView style={styles.sheet}>
          <View style={styles.sheetTop}>
            <AppText style={styles.sheetTitle}>Prescription</AppText>
            <Pressable onPress={() => setOpen(null)} accessibilityRole="button" accessibilityLabel="Close prescription" style={styles.close}>
              <X size={20} color={colors.textInverse} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetBody}>{open && <PrescriptionSlip record={open} patientName={patientName} />}</ScrollView>
        </SafeAreaView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { flexDirection: 'row', gap: 12 },
  icon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center' },
  fields: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border, gap: 10 },
  field: { gap: 2 },
  value: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  rxButton: { marginTop: 14 },
  sheet: { flex: 1, backgroundColor: 'rgba(15,23,42,0.94)' },
  sheetTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  sheetTitle: { color: colors.textInverse },
  close: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  sheetBody: { padding: 20 },
});
