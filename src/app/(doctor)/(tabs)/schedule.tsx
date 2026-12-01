import { CalendarBlank } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Card } from '../../../components/ui/Card';
import { Tabs } from '../../../components/ui/Chip';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { formatTime, patientNameOf, queueLabel, toLocalIso } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { getDoctorSchedules, listAppointments } from '../../../services/api';
import { Appointment, WorkingHours } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

const WEEK = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
type View_ = 'upcoming' | 'past';

export default function Schedule() {
  const { data, loading, refreshing, error, refresh } = useData(
    async () => {
      const [appointments, hours] = await Promise.all([listAppointments(), getDoctorSchedules().catch(() => [] as WorkingHours[])]);
      return { appointments, hours };
    },
    { appointments: [] as Appointment[], hours: [] as WorkingHours[] }
  );
  const [view, setView] = useState<View_>('upcoming');
  const todayIso = toLocalIso(new Date());

  const groups = useMemo(() => {
    const list = data.appointments
      .filter((a) => (view === 'upcoming' ? a.date >= todayIso : a.date < todayIso))
      .sort((a, b) => {
        const c = `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
        return view === 'upcoming' ? c : -c;
      });
    const map = new Map<string, Appointment[]>();
    list.forEach((a) => map.set(a.date, [...(map.get(a.date) || []), a]));
    return [...map.entries()];
  }, [data.appointments, view, todayIso]);

  const hoursByDay = useMemo(() => {
    const map: Record<string, WorkingHours[]> = {};
    data.hours.filter((h) => h.isActive !== false).forEach((h) => {
      const key = String(h.dayOfWeek).toUpperCase();
      (map[key] ||= []).push(h);
    });
    return map;
  }, [data.hours]);

  return (
    <Screen title="Schedule" subtitle="Every booked visit and your weekly hours." refreshing={refreshing} onRefresh={refresh}>
      {error && <Notice message={`The schedule didn’t load. ${error}`} />}

      <Tabs<View_> value={view} onChange={setView} tabs={[{ id: 'upcoming', label: 'Upcoming' }, { id: 'past', label: 'Past' }]} />

      {loading ? (
        <Skeleton height={160} />
      ) : groups.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarBlank}
            title={view === 'upcoming' ? 'No upcoming bookings' : 'No past visits yet'}
            description={view === 'upcoming' ? 'New bookings from patients will show up here.' : 'Finished visits are listed here.'}
          />
        </Card>
      ) : (
        groups.map(([date, list]) => (
          <View key={date} style={styles.group}>
            <AppText variant="captionStrong">
              {date === todayIso ? 'Today, ' : ''}
              {new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              <AppText variant="caption">{`  ${list.length} ${list.length === 1 ? 'visit' : 'visits'}`}</AppText>
            </AppText>
            <View style={styles.list}>
              {list.map((apt, i) => (
                <View key={apt.id} style={[styles.row, i > 0 && styles.divider]}>
                  <AppText variant="captionStrong" style={styles.time}>{formatTime(apt.time)}</AppText>
                  <Avatar name={patientNameOf(apt)} size={34} />
                  <View style={styles.flex}>
                    <AppText variant="label" numberOfLines={1}>{patientNameOf(apt)}</AppText>
                    <AppText variant="caption">{queueLabel(apt.queueNumber) ? `Queue ${queueLabel(apt.queueNumber)}` : 'No queue number yet'}</AppText>
                  </View>
                  <StatusBadge status={apt.status} />
                </View>
              ))}
            </View>
          </View>
        ))
      )}

      <Card title="Weekly hours" description="From your clinic profile." padded={false}>
        <View style={styles.hours}>
          {WEEK.map((day, i) => {
            const slots = hoursByDay[day] || [];
            return (
              <View key={day} style={[styles.hourRow, i > 0 && styles.divider]}>
                <AppText variant={slots.length ? 'label' : 'caption'}>{day.charAt(0) + day.slice(1).toLowerCase()}</AppText>
                <AppText variant="caption" style={slots.length ? { color: colors.textSecondary } : undefined}>
                  {slots.length ? slots.map((s) => `${formatTime(s.startTime)} to ${formatTime(s.endTime)}`).join(', ') : 'Off'}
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
  group: { gap: 8 },
  list: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  time: { width: 42 },
  hours: { marginTop: 8, paddingBottom: 6 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 10 },
});
