import { router, useLocalSearchParams } from 'expo-router';
import { CaretRight, MagnifyingGlass, Star, Stethoscope } from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Card } from '../../../components/ui/Card';
import { Chip } from '../../../components/ui/Chip';
import { EmptyState, Notice, Skeleton } from '../../../components/ui/Feedback';
import { Input } from '../../../components/ui/Input';
import { Screen } from '../../../components/ui/Screen';
import { doctorDisplayName, formatRupiah } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { listDoctors } from '../../../services/api';
import { Doctor } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

export default function FindDoctor() {
  const { data: doctors, loading, refreshing, error, refresh } = useData(listDoctors, [] as Doctor[]);
  const [search, setSearch] = useState('');
  const params = useLocalSearchParams<{ specialty?: string; from?: string }>();
  const [specialty, setSpecialty] = useState(typeof params.specialty === 'string' ? params.specialty : '');
  const fromChat = params.from === 'chat';

  const specialties = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d) => {
      if (d.specialty) set.add(d.specialty);
      d.specialties?.forEach((s) => set.add(s));
    });
    return [...set].sort();
  }, [doctors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      const matchesSearch =
        !q ||
        `${d.firstName} ${d.lastName}`.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q) ||
        d.specialties?.some((s) => s.toLowerCase().includes(q));
      const matchesSpecialty = !specialty || d.specialty === specialty || d.specialties?.includes(specialty);
      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, search, specialty]);

  return (
    <Screen title="Find a doctor" subtitle="Pick a doctor to see open times and book." refreshing={refreshing} onRefresh={refresh}>
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or specialty"
        accessibilityLabel="Search doctors"
        autoCapitalize="none"
        returnKeyType="search"
        icon={(c) => <MagnifyingGlass size={18} color={c} />}
      />

      {fromChat && (
        <Notice tone="info" message={`Showing ${specialty || 'all'} doctors based on your chat with Aido. After booking, you can send your doctor a summary.`} />
      )}

      {specialties.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipScroll}>
          <Chip label="All" selected={!specialty} onPress={() => setSpecialty('')} />
          {specialties.map((s) => (
            <Chip key={s} label={s} selected={specialty === s} onPress={() => setSpecialty(specialty === s ? '' : s)} />
          ))}
        </ScrollView>
      )}

      {error ? (
        <Notice message={`The doctor list didn’t load. ${error} Pull down to try again.`} />
      ) : loading ? (
        <View style={styles.list}>
          <Skeleton height={92} />
          <Skeleton height={92} />
          <Skeleton height={92} />
        </View>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState icon={Stethoscope} title="No doctors match" description="Try another name, or clear the specialty filter." />
        </Card>
      ) : (
        <View style={styles.list}>
          <AppText variant="caption" accessibilityLiveRegion="polite">
            {filtered.length} {filtered.length === 1 ? 'doctor' : 'doctors'}
            {specialty ? ` in ${specialty}` : ''}
          </AppText>
          {filtered.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => router.push(`/doctor/${d.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`${doctorDisplayName(d)}, ${d.specialty || ''}`}
              style={({ pressed }) => [styles.doctor, pressed && styles.pressed]}
            >
              <Avatar name={`${d.firstName} ${d.lastName}`} size={52} />
              <View style={styles.doctorBody}>
                <AppText variant="bodyStrong" numberOfLines={1}>{doctorDisplayName(d)}</AppText>
                <AppText variant="caption" numberOfLines={1}>{d.specialty}</AppText>
                <View style={styles.meta}>
                  {typeof d.rating === 'number' && (
                    <View style={styles.rating}>
                      <Star size={13} weight="fill" color={colors.amber500} />
                      <AppText variant="captionStrong">{d.rating.toFixed(1)}</AppText>
                    </View>
                  )}
                  {formatRupiah(d.consultationFee) && <AppText variant="caption">{formatRupiah(d.consultationFee)}</AppText>}
                </View>
              </View>
              <CaretRight size={18} color={colors.textPlaceholder} />
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chipScroll: { marginHorizontal: -20 },
  chips: { gap: 8, paddingHorizontal: 20 },
  list: { gap: 10 },
  doctor: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  pressed: { backgroundColor: colors.surfaceMuted },
  doctorBody: { flex: 1, gap: 1 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
