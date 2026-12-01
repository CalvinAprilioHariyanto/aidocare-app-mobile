import { router } from 'expo-router';
import { CalendarBlank } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { VisitRow } from '../../../components/VisitRow';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Tabs } from '../../../components/ui/Chip';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { doctorNameOf, isUpcoming, specialtyOf } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { listAppointments } from '../../../services/api';
import { Appointment } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

type Group = 'upcoming' | 'past' | 'cancelled';

const emptyCopy: Record<Group, { title: string; description: string }> = {
  upcoming: { title: 'Nothing booked yet', description: 'Find a doctor and choose a time that works for you.' },
  past: { title: 'No past visits', description: 'Visits move here after they’re done.' },
  cancelled: { title: 'No cancelled visits', description: 'Visits you cancel will be listed here.' },
};

export default function Appointments() {
  const { data, loading, refreshing, error, refresh } = useData(listAppointments, [] as Appointment[]);
  const [group, setGroup] = useState<Group>('upcoming');

  const groups = useMemo(() => {
    const asc = (a: Appointment, b: Appointment) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
    return {
      upcoming: data.filter(isUpcoming).sort(asc),
      past: data.filter((a) => a.status !== 'cancelled' && !isUpcoming(a)).sort((a, b) => asc(b, a)),
      cancelled: data.filter((a) => a.status === 'cancelled').sort((a, b) => asc(b, a)),
    };
  }, [data]);

  const list = groups[group];

  return (
    <Screen title="Visits" subtitle="Your booked, past, and cancelled visits." refreshing={refreshing} onRefresh={refresh}>
      <Tabs<Group>
        value={group}
        onChange={setGroup}
        tabs={[
          { id: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
          { id: 'past', label: 'Past', count: groups.past.length },
          { id: 'cancelled', label: 'Cancelled', count: groups.cancelled.length },
        ]}
      />

      {error ? (
        <Notice message={`Your visits didn’t load. ${error} Pull down to try again.`} />
      ) : loading ? (
        <View style={styles.gap}>
          <Skeleton height={76} />
          <Skeleton height={76} />
        </View>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarBlank}
            title={emptyCopy[group].title}
            description={emptyCopy[group].description}
            action={group === 'upcoming' ? <Button title="Find a doctor" size="sm" onPress={() => router.push('/doctors')} /> : undefined}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {list.map((apt, i) => (
            <VisitRow
              key={apt.id}
              first={i === 0}
              date={apt.date}
              time={apt.time}
              title={doctorNameOf(apt)}
              subtitle={specialtyOf(apt)}
              status={apt.status}
              queueNumber={apt.queueNumber}
              showQueue={group === 'upcoming'}
              onPress={() => router.push(`/appointment/${apt.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 10 },
  list: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
});
