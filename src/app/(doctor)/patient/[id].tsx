import { useLocalSearchParams } from 'expo-router';
import { ClipboardText, Pill, UserCircle, WarningCircle } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { ageFrom, formatShortDate, formatTime } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { getPatient, listMedicalRecords } from '../../../services/api';
import { DoctorPatient, MedicalRecord } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

/**
 * Read-only patient summary for doctors on mobile: details, allergies, visits, and records.
 * Writing records and prescriptions stays on the web portal for now.
 */
export default function PatientDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, refreshing, refresh, error } = useData(async () => {
    const [patient, records] = await Promise.all([getPatient(String(id)), listMedicalRecords(String(id)).catch(() => [] as MedicalRecord[])]);
    return { patient, records };
  }, { patient: null as DoctorPatient | null, records: [] as MedicalRecord[] });

  if (loading) {
    return (
      <Screen back="Patients">
        <Skeleton height={100} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  const p = data.patient;
  if (!p) {
    return (
      <Screen back="Patients">
        <Card>
          <EmptyState icon={UserCircle} title="This patient isn’t available" description={error || 'The link may be out of date.'} />
        </Card>
      </Screen>
    );
  }

  const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Unnamed patient';
  const age = ageFrom(p.dateOfBirth);
  const visits = [...(p.appointments || [])].sort((a, b) => String(b.appointmentDate).localeCompare(String(a.appointmentDate)));

  return (
    <Screen back="Patients" refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.header}>
        <Avatar name={name} size={64} />
        <View style={styles.flex}>
          <AppText variant="title" accessibilityRole="header">{name}</AppText>
          <AppText variant="caption">{[age != null ? `${age} years` : null, p.gender, p.user?.email].filter(Boolean).join(', ') || 'No details on file'}</AppText>
        </View>
      </View>

      {p.allergies && p.allergies.length > 0 && (
        <View style={styles.allergy} accessibilityRole="alert">
          <WarningCircle size={18} weight="fill" color={colors.red800} />
          <AppText variant="body" style={styles.allergyText}>
            <AppText variant="bodyStrong" style={styles.allergyText}>Allergies: </AppText>
            {p.allergies.join(', ')}
          </AppText>
        </View>
      )}

      <Card title="Details">
        <View style={styles.details}>
          <Detail label="Phone" value={p.phone} />
          <Detail label="Date of birth" value={p.dateOfBirth ? formatShortDate(p.dateOfBirth) : undefined} />
        </View>
      </Card>

      <Card title="Medical records" description="Newest first. Write new records from the web portal." padded={false}>
        <View style={styles.listTop}>
          {data.records.length === 0 ? (
            <AppText variant="caption" style={styles.pad}>No records yet.</AppText>
          ) : (
            data.records.map((r, i) => (
              <View key={r.id} style={[styles.record, i > 0 && styles.divider]}>
                <View style={styles.recordIcon}>
                  <ClipboardText size={18} color={colors.primary} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{r.title}</AppText>
                  {r.diagnosis ? <AppText variant="caption">Diagnosis: {r.diagnosis}</AppText> : null}
                  <View style={styles.recordMeta}>
                    <AppText variant="caption">{formatShortDate(r.createdAt)}</AppText>
                    {r.prescriptions && r.prescriptions.length > 0 && (
                      <View style={styles.rx}>
                        <Pill size={13} color={colors.primary700} />
                        <AppText variant="caption" style={{ color: colors.primary700 }}>
                          {r.prescriptions.length} {r.prescriptions.length === 1 ? 'prescription' : 'prescriptions'}
                        </AppText>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </Card>

      <Card title="Visits" padded={false}>
        <View style={styles.listTop}>
          {visits.length === 0 ? (
            <AppText variant="caption" style={styles.pad}>No visits yet.</AppText>
          ) : (
            visits.map((v, i) => (
              <View key={v.id} style={[styles.visit, i > 0 && styles.divider]}>
                <View style={styles.flex}>
                  <AppText variant="label">{formatShortDate(String(v.appointmentDate))}</AppText>
                  <AppText variant="caption">
                    {[v.startTime ? formatTime(new Date(v.startTime).toISOString().slice(11, 16)) : null, v.queueNumber ? `queue ${String(v.queueNumber).padStart(2, '0')}` : null]
                      .filter(Boolean)
                      .join(', ')}
                  </AppText>
                </View>
                <StatusBadge status={v.status} />
              </View>
            ))
          )}
        </View>
      </Card>
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <View style={styles.detail}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong">{value || 'Not given'}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { paddingHorizontal: 18, paddingBottom: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  allergy: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: colors.red50, borderRadius: radius.md, padding: 12 },
  allergyText: { color: colors.red800, flex: 1, fontSize: 14, lineHeight: 20 },
  details: { flexDirection: 'row', gap: 12 },
  detail: { flex: 1, gap: 2 },
  listTop: { marginTop: 10 },
  record: { flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
  recordIcon: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center' },
  recordMeta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  rx: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  visit: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
});
