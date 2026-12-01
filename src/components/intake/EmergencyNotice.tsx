import { Phone, WarningOctagon } from 'phosphor-react-native';
import React from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { EmergencyGuidance } from '../../types/api';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';

const fallback: EmergencyGuidance = {
  title: 'This may need emergency care',
  message: 'Don’t wait for your appointment. Call 119 for an ambulance, or go to the nearest emergency department (IGD) now.',
  numbers: [
    { label: 'Ambulance (PSC 119)', phone: '119' },
    { label: 'Emergency line', phone: '112' },
  ],
};

/** Shown instead of the visit form when the patient describes possible emergency signs. */
export function EmergencyNotice({ guidance }: { guidance?: EmergencyGuidance | null }) {
  const g = guidance || fallback;
  return (
    <View style={styles.box} accessibilityRole="alert">
      <View style={styles.head}>
        <WarningOctagon size={28} weight="fill" color={colors.red600} />
        <View style={styles.flex}>
          <AppText style={styles.title}>{g.title}</AppText>
          <AppText variant="body" style={styles.text}>{g.message}</AppText>
        </View>
      </View>
      {g.numbers.map((n) => (
        <Pressable
          key={n.phone}
          onPress={() => Linking.openURL(`tel:${n.phone}`)}
          accessibilityRole="button"
          accessibilityLabel={`Call ${n.phone}, ${n.label}`}
          style={({ pressed }) => [styles.call, pressed && { backgroundColor: colors.red700 }]}
        >
          <Phone size={18} weight="fill" color={colors.textInverse} />
          <AppText style={styles.callText}>Call {n.phone}</AppText>
          <AppText style={styles.callLabel}>{n.label}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  box: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.red200, backgroundColor: colors.red50, padding: 16, gap: 10 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 4 },
  title: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 23, color: '#7f1d1d' },
  text: { color: '#7f1d1d', fontSize: 14, lineHeight: 20, marginTop: 2 },
  call: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: radius.md, backgroundColor: colors.red600, paddingHorizontal: 16 },
  callText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textInverse },
  callLabel: { fontFamily: fonts.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)' },
});
