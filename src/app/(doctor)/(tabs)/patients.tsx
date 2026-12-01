import { router } from 'expo-router';
import { CaretRight, MagnifyingGlass, UsersThree } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Card } from '../../../components/ui/Card';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Input } from '../../../components/ui/Input';
import { Screen } from '../../../components/ui/Screen';
import { ageFrom, formatShortDate } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { listPatients } from '../../../services/api';
import { DoctorPatient } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

export default function Patients() {
  const { data: patients, loading, refreshing, error, refresh } = useData(listPatients, [] as DoctorPatient[]);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => `${p.firstName || ''} ${p.lastName || ''}`.toLowerCase().includes(q) || (p.user?.email || '').toLowerCase().includes(q));
  }, [patients, search]);

  return (
    <Screen title="Patients" subtitle="Everyone who has booked a visit with you." refreshing={refreshing} onRefresh={refresh}>
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or email"
        accessibilityLabel="Search patients"
        autoCapitalize="none"
        icon={(c) => <MagnifyingGlass size={18} color={c} />}
      />

      {error ? (
        <Notice message={`The patient list didn’t load. ${error} Pull down to try again.`} />
      ) : loading ? (
        <Skeleton height={220} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={UsersThree}
            title={search ? 'No patients match' : 'No patients yet'}
            description={search ? 'Try another name or email.' : 'Patients appear here after they book a visit with you.'}
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {filtered.map((p, i) => {
            const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Unnamed patient';
            const age = ageFrom(p.dateOfBirth);
            const details = [age != null ? `${age} years` : null, p.gender, p.lastVisit ? `last visit ${formatShortDate(p.lastVisit)}` : null].filter(Boolean).join(', ');
            return (
              <Pressable
                key={p.id}
                onPress={() => router.push(`/patient/${p.id}`)}
                accessibilityRole="button"
                accessibilityLabel={name}
                style={({ pressed }) => [styles.row, i > 0 && styles.divider, pressed && styles.pressed]}
              >
                <Avatar name={name} size={40} />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" numberOfLines={1}>{name}</AppText>
                  <AppText variant="caption" numberOfLines={1}>{details || p.user?.email || 'No details on file'}</AppText>
                </View>
                <CaretRight size={18} color={colors.textPlaceholder} />
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  pressed: { backgroundColor: colors.surfaceMuted },
});
