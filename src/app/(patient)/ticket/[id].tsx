import { router, useLocalSearchParams } from 'expo-router';
import { X } from 'phosphor-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VisitTicket } from '../../../components/tickets/VisitTicket';
import { AppText } from '../../../components/ui/AppText';
import { useAuth } from '../../../context/AuthContext';
import { doctorNameOf, specialtyOf } from '../../../lib/format';
import { useData } from '../../../lib/useData';
import { listAppointments } from '../../../services/api';
import { Appointment } from '../../../types/api';
import { colors, radius } from '../../../theme/tokens';

/** Full-screen queue ticket to show at the front desk. */
export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: apt, loading } = useData(async () => (await listAppointments()).find((a) => a.id === id) || null, null as Appointment | null);
  const patientName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Patient';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <AppText style={styles.title}>Your queue ticket</AppText>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
          accessibilityRole="button"
          accessibilityLabel="Close ticket"
          hitSlop={10}
          style={styles.close}
        >
          <X size={20} color={colors.textInverse} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <ActivityIndicator color={colors.textInverse} />
        ) : apt ? (
          <>
            <VisitTicket appointment={apt} patientName={patientName} doctorName={doctorNameOf(apt)} specialty={specialtyOf(apt)} />
            <AppText style={styles.tip}>Turn up your screen brightness so the front desk can scan the code.</AppText>
          </>
        ) : (
          <AppText style={styles.tip}>This visit couldn’t be found.</AppText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.slate900 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  title: { color: colors.textInverse, fontSize: 15 },
  close: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, gap: 16 },
  tip: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', fontSize: 13 },
});
