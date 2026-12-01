import { router, useLocalSearchParams } from 'expo-router';
import { CalendarBlank, CalendarX, ClockClockwise, QrCode } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { DayStrip, TimeGrid } from '../../../components/SlotPicker';
import { VisitIntakeFlow } from '../../../components/intake/VisitIntakeFlow';
import { VisitBriefCard } from '../../../components/intake/VisitBriefCard';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { OpenDay, doctorNameOf, formatTime, formatVisitDay, getOpenDays, queueLabel, slotsFor, specialtyOf } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { cancelAppointment, getDoctor, listAppointments, rescheduleAppointment } from '../../../services/api';
import { Appointment, Doctor } from '../../../types/api';
import { colors, fonts, radius } from '../../../theme/tokens';

/** Ask before a destructive action. Alert.alert has no buttons on web, so fall back to window.confirm there. */
function confirmAction(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Keep visit', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function VisitDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, error, refresh, refreshing } = useData(async () => {
    const all = await listAppointments();
    const appointment = all.find((a) => a.id === id) || null;
    const doctor = appointment ? await getDoctor(appointment.doctorId).catch(() => null) : null;
    return { appointment, doctor };
  }, { appointment: null as Appointment | null, doctor: null as Doctor | null });

  const [rescheduling, setRescheduling] = useState(false);
  const [day, setDay] = useState<OpenDay | null>(null);
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const days = useMemo(() => getOpenDays(data.doctor), [data.doctor]);
  const slots = useMemo(() => slotsFor(data.doctor, day), [data.doctor, day]);
  const apt = data.appointment;

  if (loading) {
    return (
      <Screen back="Visits">
        <Skeleton height={140} />
        <Skeleton height={200} />
      </Screen>
    );
  }

  if (!apt) {
    return (
      <Screen back="Visits">
        <Card>
          <EmptyState icon={CalendarBlank} title="We couldn’t find this visit" description={error || 'It may have been removed, or the link is out of date.'} />
        </Card>
      </Screen>
    );
  }

  const queue = queueLabel(apt.queueNumber);
  const isActive = apt.status === 'confirmed' || apt.status === 'pending';

  async function doCancel() {
    setBusy(true);
    setActionError('');
    try {
      await cancelAppointment(apt!.id);
      await refresh();
    } catch (e: any) {
      setActionError(e?.message || 'The visit wasn’t cancelled. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function doReschedule() {
    if (!day || !time) return;
    setBusy(true);
    setActionError('');
    try {
      await rescheduleAppointment(apt!.id, day.date, time);
      setRescheduling(false);
      setDay(null);
      setTime('');
      await refresh();
    } catch (e: any) {
      setActionError(e?.message || 'The visit wasn’t moved. Try another time.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      back="Visits"
      title={formatVisitDay(apt.date)}
      subtitle={`${formatTime(apt.time)} with ${doctorNameOf(apt)}`}
      refreshing={refreshing}
      onRefresh={refresh}
    >
      <StatusBadge status={apt.status} />

      <View style={styles.queue} accessible accessibilityLabel={queue ? `Queue number ${queue}` : 'Queue number not assigned yet'}>
        <AppText variant="caption" style={styles.soft}>Queue number</AppText>
        <AppText style={styles.queueNumber}>{queue || '—'}</AppText>
        <AppText variant="caption" style={styles.soft}>
          {queue ? 'Show this at the front desk when you arrive.' : 'You’ll get a number on the day of your visit.'}
        </AppText>
        {isActive && (
          <Button
            title="Show ticket"
            size="sm"
            variant="inverse"
            icon={<QrCode size={16} weight="bold" color={colors.primary800} />}
            onPress={() => router.push(`/ticket/${apt.id}`)}
            style={styles.ticketButton}
          />
        )}
      </View>

      <Card>
        <View style={styles.doctorRow}>
          <Avatar name={doctorNameOf(apt)} size={48} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">{doctorNameOf(apt)}</AppText>
            <AppText variant="caption">{specialtyOf(apt)}</AppText>
          </View>
        </View>
        <View style={styles.details}>
          <Detail label="Date" value={formatVisitDay(apt.date)} />
          <Detail label="Time" value={formatTime(apt.time)} />
          <Detail label="Visit type" value={apt.consultationType || 'General consultation'} />
          <Detail label="Location" value={apt.location || data.doctor?.location || 'Aido Care Clinic'} />
        </View>
      </Card>

      {isActive ? (
        <VisitIntakeFlow appointmentId={apt.id} existingBrief={apt.intakeBrief} />
      ) : apt.intakeBrief ? (
        <Card title="What your doctor saw before the visit">
          <VisitBriefCard brief={apt.intakeBrief} />
        </Card>
      ) : null}

      {actionError ? <Notice message={actionError} /> : null}

      {isActive && !rescheduling && (
        <Card title="Need a change?" description="Reschedule or cancel up to your visit time.">
          <View style={styles.actions}>
            <Button
              title="Reschedule"
              variant="outline"
              size="md"
              icon={<ClockClockwise size={18} color={colors.textPrimary} />}
              onPress={() => setRescheduling(true)}
              fullWidth
            />
            <Button
              title="Cancel visit"
              variant="danger"
              size="md"
              loading={busy}
              icon={<CalendarX size={18} color={colors.red700} />}
              onPress={() =>
                confirmAction(
                  'Cancel this visit?',
                  `Your visit with ${doctorNameOf(apt)} on ${formatVisitDay(apt.date)} at ${formatTime(apt.time)} will be cancelled and your queue number released.`,
                  'Cancel visit',
                  doCancel
                )
              }
              fullWidth
            />
          </View>
        </Card>
      )}

      {rescheduling && (
        <Card title="Pick a new time" description={`Open times with ${doctorNameOf(apt)}.`}>
          <AppText variant="label">Day</AppText>
          <View style={styles.pickerGap}>
            <DayStrip
              days={days}
              value={day}
              onChange={(d) => {
                setDay(d);
                setTime('');
              }}
            />
          </View>
          {day && (
            <>
              <AppText variant="label" style={styles.timeLabel}>Time</AppText>
              <View style={styles.pickerGap}>
                <TimeGrid slots={slots} value={time} onChange={setTime} />
              </View>
            </>
          )}
          <View style={[styles.actions, styles.rescheduleActions]}>
            <Button title="Keep current time" variant="outline" size="md" onPress={() => setRescheduling(false)} style={styles.flex} />
            <Button title="Move visit" size="md" onPress={doReschedule} disabled={!day || !time} loading={busy} style={styles.flex} />
          </View>
        </Card>
      )}
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <View style={styles.detail}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  queue: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: 20, gap: 4 },
  soft: { color: colors.primary100 },
  ticketButton: { marginTop: 14, alignSelf: 'flex-start' },
  queueNumber: { fontFamily: fonts.bold, fontSize: 48, lineHeight: 54, letterSpacing: -1.2, color: colors.textInverse },
  doctorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  details: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  detail: { width: '50%', gap: 2, paddingRight: 8 },
  actions: { gap: 10 },
  rescheduleActions: { flexDirection: 'row', marginTop: 18 },
  pickerGap: { marginTop: 8 },
  timeLabel: { marginTop: 16 },
});
