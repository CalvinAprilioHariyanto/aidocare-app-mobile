import { router } from 'expo-router';
import { CalendarBlank, CalendarPlus } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NextVisitCard } from '../../../components/NextVisitCard';
import { VisitRow } from '../../../components/VisitRow';
import { AppText } from '../../../components/ui/AppText';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { useAuth } from '../../../context/AuthContext';
import { doctorNameOf, greeting, isUpcoming, specialtyOf } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { getPatientProfile, listAppointments } from '../../../services/api';
import { Appointment, PatientProfile } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

const profileFields: { key: keyof PatientProfile; label: string }[] = [
  { key: 'firstName', label: 'first name' },
  { key: 'lastName', label: 'last name' },
  { key: 'phone', label: 'phone number' },
  { key: 'dateOfBirth', label: 'date of birth' },
  { key: 'gender', label: 'sex' },
];

export default function PatientHome() {
  const { user } = useAuth();
  const { data, loading, refreshing, error, refresh } = useData(
    async () => {
      const [appointments, profile] = await Promise.all([listAppointments(), getPatientProfile().catch(() => null)]);
      return { appointments, profile };
    },
    { appointments: [] as Appointment[], profile: null as PatientProfile | null }
  );

  const upcoming = data.appointments.filter(isUpcoming).sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  const next = upcoming[0];
  const others = [...data.appointments]
    .filter((a) => a.id !== next?.id)
    .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`))
    .slice(0, 4);

  const missing = data.profile ? profileFields.filter((f) => !data.profile?.[f.key]).map((f) => f.label) : [];
  const percent = data.profile ? Math.round(((profileFields.length - missing.length) / profileFields.length) * 100) : 0;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <Screen title={`${greeting()}, ${user?.firstName || 'there'}`} subtitle={today} refreshing={refreshing} onRefresh={refresh}>
      {error && <Notice message={`Your visits didn’t load. ${error}`} />}

      {loading ? (
        <Skeleton height={210} />
      ) : next ? (
        <NextVisitCard appointment={next} />
      ) : (
        <Card>
          <EmptyState
            icon={CalendarBlank}
            title="No visits booked"
            description="Find a doctor and pick a time. Your queue number will show up here."
            action={<Button title="Find a doctor" size="sm" onPress={() => router.push('/doctors')} />}
          />
        </Card>
      )}

      {data.profile && percent < 100 && (
        <Card title="Finish your health profile" description="Doctors see this before your visit.">
          <View style={styles.progressRow}>
            <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: percent }}>
              <View style={[styles.fill, { width: `${percent}%` }]} />
            </View>
            <AppText variant="captionStrong">{percent}%</AppText>
          </View>
          <AppText variant="caption" style={styles.missing}>Still missing: {missing.join(', ')}.</AppText>
          <Button title="Complete profile" variant="outline" size="sm" onPress={() => router.push('/profile')} style={styles.cta} />
        </Card>
      )}

      <Card title={next ? 'Other visits' : 'Your visits'} action={<AppText variant="label" style={styles.link} onPress={() => router.push('/appointments')} accessibilityRole="link">See all</AppText>} padded={false}>
        <View style={styles.listTop}>
          {others.length === 0 ? (
            <AppText variant="caption" style={styles.emptyList}>{next ? 'No other visits yet.' : 'Visits you book will be listed here.'}</AppText>
          ) : (
            others.map((apt, i) => (
              <VisitRow
                key={apt.id}
                first={i === 0}
                date={apt.date}
                time={apt.time}
                title={doctorNameOf(apt)}
                subtitle={specialtyOf(apt)}
                status={apt.status}
                onPress={() => router.push(`/appointment/${apt.id}`)}
              />
            ))
          )}
        </View>
      </Card>

      <Button title="Book a visit" icon={<CalendarPlus size={18} weight="bold" color={colors.textInverse} />} onPress={() => router.push('/doctors')} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { flex: 1, height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.primary },
  missing: { marginTop: 10 },
  cta: { marginTop: 14 },
  link: { color: colors.primary },
  listTop: { marginTop: 10 },
  emptyList: { paddingHorizontal: 18, paddingBottom: 18 },
});
