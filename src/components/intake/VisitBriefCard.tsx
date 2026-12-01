import { Sparkle, WarningCircle } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { VisitBrief } from '../../types/api';
import { colors, fonts, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';

const severityStyle: Record<string, { bg: string; fg: string; label: string }> = {
  mild: { bg: colors.primary50, fg: colors.primary700, label: 'Mild' },
  moderate: { bg: colors.amber50, fg: colors.amber700, label: 'Moderate' },
  severe: { bg: colors.red50, fg: colors.red700, label: 'Severe' },
  unclear: { bg: colors.slate100, fg: colors.slate600, label: 'Not stated' },
};

/** The pre-visit brief as the doctor sees it. Allergies come from the profile, not the AI. */
export function VisitBriefCard({ brief, allergies = [] }: { brief: VisitBrief; allergies?: string[] }) {
  const sev = severityStyle[brief.severity] || severityStyle.unclear;
  return (
    <View style={[styles.card, brief.emergency && styles.emergencyCard]}>
      {brief.emergency && (
        <View style={styles.alert}>
          <WarningCircle size={18} weight="fill" color={colors.red800} />
          <AppText variant="captionStrong" style={styles.alertText}>
            Patient reported possible emergency signs. They were told to seek emergency care.
          </AppText>
        </View>
      )}
      <Row label="Main concern">
        <AppText variant="bodyStrong">{brief.mainConcern}</AppText>
      </Row>
      <Row label="How long">
        <AppText variant="body" style={styles.value}>{brief.duration}</AppText>
      </Row>
      <Row label="Severity">
        <View style={[styles.pill, { backgroundColor: sev.bg }]}>
          <AppText style={[styles.pillText, { color: sev.fg }]}>{sev.label}</AppText>
        </View>
      </Row>
      {allergies.length > 0 && (
        <Row label="Allergies">
          <AppText variant="bodyStrong" style={{ color: colors.red700 }}>{allergies.join(', ')}</AppText>
        </Row>
      )}
      {brief.notableDetails?.length > 0 && (
        <Row label="Details">
          <View style={styles.details}>
            {brief.notableDetails.map((d) => (
              <AppText key={d} variant="body" style={styles.value}>{`• ${d}`}</AppText>
            ))}
          </View>
        </Row>
      )}
      <View style={styles.footer}>
        <Sparkle size={14} color={colors.textMuted} />
        <AppText variant="caption" style={styles.flex}>
          {brief.source === 'rules'
            ? 'Flagged automatically from the patient’s words.'
            : 'Summarized by AI from the patient’s own words. Not a diagnosis.'}
        </AppText>
      </View>
    </View>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, padding: 14, gap: 10 },
  emergencyCard: { borderColor: colors.red200, backgroundColor: colors.red50 },
  alert: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  alertText: { flex: 1, color: colors.red800 },
  row: { gap: 2 },
  value: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  pill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2 },
  pillText: { fontFamily: fonts.semibold, fontSize: 12 },
  details: { gap: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
});
