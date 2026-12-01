import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle, Stethoscope } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DayStrip, TimeGrid } from '../../../components/SlotPicker';
import { VisitIntakeFlow } from '../../../components/intake/VisitIntakeFlow';
import { ChatAttachCard } from '../../../components/intake/ChatAttachCard';
import { readChatHandoff } from '../../../lib/chatHandoff';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Option } from '../../../components/ui/Chip';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { visitTypes } from '../../../constants/visitTypes';
import { OpenDay, doctorDisplayName, formatRupiah, formatTime, formatVisitDay, getOpenDays, queueLabel, slotsFor } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { bookAppointment, getDoctor } from '../../../services/api';
import { Appointment, Doctor } from '../../../types/api';
import { colors, fonts } from '../../../theme/tokens';

function Step({ n, title, done }: { n: number; title: string; done: boolean }) {
  return (
    <View style={styles.step}>
      <View style={[styles.stepDot, done && styles.stepDotDone]}>
        <AppText style={[styles.stepNumber, done && { color: colors.textInverse }]}>{n}</AppText>
      </View>
      <AppText variant="heading">{title}</AppText>
    </View>
  );
}

export default function BookVisit() {
  const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
  const { data: doctor, loading } = useData(() => getDoctor(String(doctorId)), null as Doctor | null);
  const [day, setDay] = useState<OpenDay | null>(null);
  const [time, setTime] = useState('');
  const [type, setType] = useState<string>('general');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState<Appointment | null>(null);
  const [chatHandoff] = useState(() => readChatHandoff());

  const days = useMemo(() => getOpenDays(doctor), [doctor]);
  const slots = useMemo(() => slotsFor(doctor, day), [doctor, day]);
  const typeLabel = visitTypes.find((t) => t.id === type)?.label;

  async function confirm() {
    if (!doctor || !day || !time || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const apt = await bookAppointment({ doctorId: doctor.id, appointmentDate: day.date, startTime: time, type: typeLabel });
      setBooked(apt);
    } catch (e: any) {
      setError(e?.message || 'The booking didn’t go through. Try another time.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <Screen back>
        <Skeleton height={300} />
      </Screen>
    );
  }

  if (!doctor) {
    return (
      <Screen back>
        <Card>
          <EmptyState icon={Stethoscope} title="Choose a doctor first" description="Booking starts from a doctor’s profile." />
        </Card>
      </Screen>
    );
  }

  if (booked && day) {
    const queue = queueLabel(booked.queueNumber);
    return (
      <Screen
        edges={['top', 'bottom']}
        footer={(
          <View style={styles.footerRow}>
            <Button title="Back to home" variant="outline" onPress={() => router.replace('/home')} style={styles.flex} />
            <Button title="View visit" onPress={() => router.replace(`/appointment/${booked.id}`)} style={styles.flex} />
          </View>
        )}
      >
        <View style={styles.done}>
          <CheckCircle size={56} weight="fill" color={colors.primary} />
          <AppText variant="display" style={styles.center}>You’re booked</AppText>
          <AppText variant="body" style={[styles.center, styles.muted]}>We’ve saved this visit to your visits.</AppText>
        </View>
        <Card padded={false}>
          <View style={styles.summaryHead}>
            <Avatar name={`${doctor.firstName} ${doctor.lastName}`} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{doctorDisplayName(doctor)}</AppText>
              <AppText variant="caption">{doctor.specialty}</AppText>
            </View>
          </View>
          <View style={styles.summaryGrid}>
            <Summary label="Day" value={formatVisitDay(day.date)} />
            <Summary label="Time" value={formatTime(time)} />
            <Summary label="Visit type" value={typeLabel} />
            <Summary label="Queue number" value={queue || 'Given on the day'} highlight />
          </View>
        </Card>
        {chatHandoff ? <ChatAttachCard appointmentId={booked.id} messages={chatHandoff.messages} /> : <VisitIntakeFlow appointmentId={booked.id} />}
      </Screen>
    );
  }

  const fee = formatRupiah(doctor.consultationFee);

  return (
    <Screen
      back={doctorDisplayName(doctor)}
      title="Book a visit"
      subtitle="Choose a day, a time, and how you’d like to meet."
      edges={['top', 'bottom']}
      footer={(
        <View style={styles.footer}>
          <View style={styles.footerSummary}>
            <AppText variant="captionStrong" numberOfLines={1}>
              {day && time ? `${formatVisitDay(day.date)}, ${formatTime(time)}` : 'Pick a day and time'}
            </AppText>
            {fee && <AppText variant="caption">{fee}</AppText>}
          </View>
          <Button title={submitting ? 'Booking' : 'Confirm booking'} onPress={confirm} disabled={!day || !time} loading={submitting} />
        </View>
      )}
    >
      {error ? <Notice message={error} /> : null}

      <Card>
        <Step n={1} title="Day" done={!!day} />
        <View style={styles.stepBody}>
          <DayStrip
            days={days}
            value={day}
            onChange={(d) => {
              setDay(d);
              setTime('');
            }}
          />
        </View>
      </Card>

      <Card>
        <Step n={2} title="Time" done={!!time} />
        <View style={styles.stepBody}>
          {day ? <TimeGrid slots={slots} value={time} onChange={setTime} /> : <AppText variant="caption">Pick a day to see open times.</AppText>}
        </View>
      </Card>

      <Card>
        <Step n={3} title="Visit type" done={!!type} />
        <View style={[styles.stepBody, styles.types]}>
          {visitTypes.map((t) => (
            <Option key={t.id} selected={type === t.id} onPress={() => setType(t.id)} style={styles.type} label={t.label}>
              <AppText variant="bodyStrong" style={type === t.id ? { color: colors.primary800 } : undefined}>{t.label}</AppText>
              <AppText variant="caption">{t.description}</AppText>
            </Option>
          ))}
        </View>
      </Card>
    </Screen>
  );
}

function Summary({ label, value, highlight }: { label: string; value?: string; highlight?: boolean }) {
  return (
    <View style={styles.summaryItem}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong" style={highlight ? { color: colors.primary } : undefined}>{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepDot: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  stepDotDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepNumber: { fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted },
  stepBody: { marginTop: 14 },
  types: { gap: 8 },
  type: { padding: 14, gap: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerSummary: { flex: 1 },
  footerRow: { flexDirection: 'row', gap: 10 },
  done: { alignItems: 'center', gap: 6, marginTop: 24, marginBottom: 8 },
  summaryHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: colors.border, padding: 18, rowGap: 14 },
  summaryItem: { width: '50%', gap: 2 },
});
