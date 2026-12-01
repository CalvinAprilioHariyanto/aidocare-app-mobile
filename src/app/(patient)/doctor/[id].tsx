import { router, useLocalSearchParams } from 'expo-router';
import { CalendarPlus, MapPin, Star, Stethoscope } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { doctorDisplayName, formatRupiah, formatTime } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { getDoctor } from '../../../services/api';
import { Doctor } from '../../../types/api';
import { colors } from '../../../theme/tokens';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={styles.detail}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyStrong" style={styles.detailValue}>{value}</AppText>
    </View>
  );
}

export default function DoctorProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: doctor, loading, error } = useData(() => getDoctor(String(id)), null as Doctor | null);

  if (loading) {
    return (
      <Screen back="Doctors">
        <Skeleton height={90} />
        <Skeleton height={220} />
      </Screen>
    );
  }

  if (error || !doctor) {
    return (
      <Screen back="Doctors">
        <Card>
          <EmptyState icon={Stethoscope} title="This profile isn’t available" description={error || 'The link may be out of date.'} />
        </Card>
      </Screen>
    );
  }

  const availability = doctor.availability || {};

  return (
    <Screen
      back="Doctors"
      edges={['top', 'bottom']}
      footer={(
        <Button
          title="Book a visit"
          icon={<CalendarPlus size={18} weight="bold" color={colors.textInverse} />}
          onPress={() => router.push(`/book/${doctor.id}`)}
          fullWidth
        />
      )}
    >
      <View style={styles.header}>
        <Avatar name={`${doctor.firstName} ${doctor.lastName}`} size={72} />
        <View style={styles.flex}>
          <AppText variant="title" accessibilityRole="header">{doctorDisplayName(doctor)}</AppText>
          <AppText variant="body" style={styles.muted}>{doctor.title || doctor.specialty}</AppText>
          <View style={styles.meta}>
            {typeof doctor.rating === 'number' && (
              <View style={styles.metaItem}>
                <Star size={14} weight="fill" color={colors.amber500} />
                <AppText variant="captionStrong">{doctor.rating.toFixed(1)}</AppText>
                {doctor.reviewCount ? <AppText variant="caption">({doctor.reviewCount})</AppText> : null}
              </View>
            )}
            {doctor.location && (
              <View style={styles.metaItem}>
                <MapPin size={14} color={colors.textMuted} />
                <AppText variant="caption">{doctor.location}</AppText>
              </View>
            )}
          </View>
        </View>
      </View>

      {doctor.bio ? (
        <Card title="About">
          <AppText variant="body">{doctor.bio}</AppText>
        </Card>
      ) : null}

      <Card title="Details">
        <View style={styles.details}>
          <Detail label="Specialties" value={(doctor.specialties || [doctor.specialty]).filter(Boolean).join(', ')} />
          <Detail label="Years of practice" value={doctor.experience ? `${doctor.experience} years` : null} />
          <Detail label="Languages" value={doctor.languages?.join(', ')} />
          <Detail label="Consultation fee" value={formatRupiah(doctor.consultationFee)} />
        </View>
      </Card>

      <Card title="Weekly hours" description="Pick an exact time when you book." padded={false}>
        <View style={styles.hours}>
          {WEEK_ORDER.map((day, i) => {
            const slots = availability[day] || availability[String(day)] || [];
            return (
              <View key={day} style={[styles.hourRow, i > 0 && styles.divider]}>
                <AppText variant={slots.length ? 'label' : 'caption'}>{DAY_NAMES[day]}</AppText>
                <AppText variant="caption" style={slots.length ? styles.hoursOpen : undefined}>
                  {slots.length ? `${formatTime(slots[0])} to ${formatTime(slots[slots.length - 1])}` : 'Closed'}
                </AppText>
              </View>
            );
          })}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  muted: { color: colors.textMuted },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 6 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  details: { gap: 14 },
  detail: { gap: 2 },
  detailValue: { fontSize: 15 },
  hours: { marginTop: 8, paddingBottom: 6 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  hoursOpen: { color: colors.textSecondary },
});
