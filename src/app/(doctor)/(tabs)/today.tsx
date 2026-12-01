import { CalendarBlank, CaretDown, CheckCircle, Sparkle, UserMinus, WarningCircle } from 'phosphor-react-native';
import { VisitBriefCard } from '../../../components/intake/VisitBriefCard';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Screen } from '../../../components/ui/Screen';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { useAuth } from '../../../context/AuthContext';
import { formatTime, greeting, patientNameOf, queueLabel, toLocalIso } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { listAppointments, updateAppointment } from '../../../services/api';
import { Appointment } from '../../../types/api';
import { colors, fonts, radius } from '../../../theme/tokens';

export default function Today() {
  const { user } = useAuth();
  const { data, loading, refreshing, error, refresh } = useData(listAppointments, [] as Appointment[]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [openBrief, setOpenBrief] = useState<string | null>(null);

  const todayIso = toLocalIso(new Date());
  const today = useMemo(
    () =>
      data
        .filter((a) => a.date === todayIso && a.status !== 'cancelled')
        .sort((a, b) => (a.queueNumber ?? 999) - (b.queueNumber ?? 999) || a.time.localeCompare(b.time)),
    [data, todayIso]
  );
  const comingUp = useMemo(() => {
    const end = new Date();
    end.setDate(end.getDate() + 7);
    const endIso = toLocalIso(end);
    return data
      .filter((a) => a.date > todayIso && a.date <= endIso && a.status !== 'cancelled')
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
      .slice(0, 6);
  }, [data, todayIso]);

  const waiting = today.filter((a) => a.status === 'confirmed' || a.status === 'pending');
  const done = today.filter((a) => a.status === 'completed');
  const next = waiting[0];

  async function setStatus(apt: Appointment, status: 'COMPLETED' | 'NO_SHOW') {
    setBusyId(apt.id);
    setActionError('');
    try {
      await updateAppointment(apt.id, { status });
      await refresh();
    } catch (e: any) {
      setActionError(e?.message || 'That change wasn’t saved. Try again.');
    } finally {
      setBusyId(null);
    }
  }

  const name = user?.lastName || user?.firstName;
  const summary = loading
    ? 'Loading today’s visits'
    : today.length === 0
      ? 'No visits booked for today.'
      : `${waiting.length} still to see, ${done.length} done.`;

  return (
    <Screen title={name ? `${greeting()}, dr. ${name}` : greeting()} subtitle={summary} refreshing={refreshing} onRefresh={refresh}>
      {(error || actionError) && <Notice message={actionError || `Visits didn’t load. ${error}`} />}

      <View style={styles.next} accessible accessibilityLabel={next ? `Next patient ${patientNameOf(next)}, queue ${queueLabel(next.queueNumber)}` : 'No one is waiting'}>
        <AppText variant="caption" style={styles.soft}>Next patient</AppText>
        {next ? (
          <>
            <View style={styles.nextRow}>
              <View style={styles.flex}>
                <AppText style={styles.nextName} numberOfLines={1}>{patientNameOf(next)}</AppText>
                <AppText variant="caption" style={styles.soft}>{formatTime(next.time)}</AppText>
              </View>
              <AppText style={styles.nextQueue}>{queueLabel(next.queueNumber) || '—'}</AppText>
            </View>
            <AppText variant="caption" style={[styles.soft, styles.nextFoot]}>
              {waiting.length > 1 ? `${waiting.length - 1} more after this.` : 'Last patient of the day.'}
            </AppText>
          </>
        ) : (
          <AppText style={styles.nextName}>{today.length ? 'Everyone has been seen.' : 'No one is waiting.'}</AppText>
        )}
      </View>

      <Card title="Today’s queue" description="In queue order. Mark each visit when it ends." padded={false}>
        <View style={styles.queueList}>
          {loading ? (
            <View style={styles.pad}>
              <Skeleton height={64} />
            </View>
          ) : today.length === 0 ? (
            <EmptyState icon={CalendarBlank} title="A quiet day" description="Patients who book for today appear here in queue order." />
          ) : (
            today.map((apt, i) => {
              const open = apt.status === 'confirmed' || apt.status === 'pending';
              return (
                <View key={apt.id} style={[styles.item, i > 0 && styles.divider, apt.id === next?.id && styles.itemNext]}>
                  <View style={styles.itemTop}>
                    <AppText style={[styles.itemQueue, !open && styles.itemQueueDone]}>{queueLabel(apt.queueNumber) || '—'}</AppText>
                    <Avatar name={patientNameOf(apt)} size={40} />
                    <View style={styles.flex}>
                      <AppText variant="bodyStrong" numberOfLines={1} style={!open ? styles.dim : undefined}>{patientNameOf(apt)}</AppText>
                      <AppText variant="caption">{formatTime(apt.time)}</AppText>
                      {apt.intakeBrief && (
                        <Pressable
                          onPress={() => setOpenBrief(openBrief === apt.id ? null : apt.id)}
                          accessibilityRole="button"
                          accessibilityState={{ expanded: openBrief === apt.id }}
                          accessibilityLabel={`Visit brief: ${apt.intakeBrief.mainConcern}`}
                          hitSlop={6}
                          style={styles.briefLink}
                        >
                          {apt.intakeBrief.emergency ? (
                            <WarningCircle size={14} weight="fill" color={colors.red700} />
                          ) : (
                            <Sparkle size={14} color={colors.primary800} />
                          )}
                          <AppText variant="captionStrong" numberOfLines={1} style={[styles.flex, { color: apt.intakeBrief.emergency ? colors.red700 : colors.primary800 }]}>
                            {apt.intakeBrief.mainConcern}
                          </AppText>
                          <CaretDown size={12} color={colors.textMuted} />
                        </Pressable>
                      )}
                    </View>
                    {!open && <StatusBadge status={apt.status} />}
                  </View>
                  {apt.intakeBrief && openBrief === apt.id && (
                    <View style={styles.briefBox}>
                      <VisitBriefCard brief={apt.intakeBrief} allergies={apt.patient?.allergies || []} />
                    </View>
                  )}
                  {open && (
                    <View style={styles.itemActions}>
                      <Button
                        title="No-show"
                        variant="outline"
                        size="sm"
                        icon={<UserMinus size={16} color={colors.textPrimary} />}
                        onPress={() => setStatus(apt, 'NO_SHOW')}
                        disabled={busyId === apt.id}
                        style={styles.flex}
                      />
                      <Button
                        title="Done"
                        size="sm"
                        icon={busyId === apt.id ? undefined : <CheckCircle size={16} weight="bold" color={colors.textInverse} />}
                        onPress={() => setStatus(apt, 'COMPLETED')}
                        loading={busyId === apt.id}
                        style={styles.flex}
                      />
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </Card>

      <Card title="Coming up" description="The next 7 days.">
        {comingUp.length === 0 ? (
          <AppText variant="caption">Nothing booked yet.</AppText>
        ) : (
          <View style={styles.upcoming}>
            {comingUp.map((apt) => (
              <View key={apt.id} style={styles.upcomingRow}>
                <AppText variant="caption" style={styles.upcomingWhen}>
                  {new Date(`${apt.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })}, {formatTime(apt.time)}
                </AppText>
                <AppText variant="label" numberOfLines={1} style={styles.flex}>{patientNameOf(apt)}</AppText>
              </View>
            ))}
          </View>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { padding: 18 },
  next: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: 20 },
  soft: { color: colors.primary100 },
  nextRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 6 },
  nextName: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, color: colors.textInverse },
  nextQueue: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 48, letterSpacing: -1, color: colors.textInverse },
  nextFoot: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: 'rgba(255,255,255,0.35)' },
  queueList: { marginTop: 10 },
  item: { paddingHorizontal: 18, paddingVertical: 14, gap: 12 },
  itemNext: { backgroundColor: colors.surfaceMint },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemQueue: { width: 34, fontFamily: fonts.bold, fontSize: 22, color: colors.primary, letterSpacing: -0.5 },
  itemQueueDone: { color: colors.textPlaceholder },
  dim: { color: colors.textMuted },
  itemActions: { flexDirection: 'row', gap: 8, paddingLeft: 46 },
  briefLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  briefBox: { paddingLeft: 46 },
  upcoming: { gap: 10 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upcomingWhen: { width: 108 },
});
