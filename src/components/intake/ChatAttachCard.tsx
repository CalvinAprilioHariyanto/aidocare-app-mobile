import { ChatCircleDots, CheckCircle } from 'phosphor-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ApiError } from '../../lib/api';
import { clearChatHandoff } from '../../lib/chatHandoff';
import { submitIntakeFromChat } from '../../services/api';
import { ChatMessage, EmergencyGuidance, VisitBrief } from '../../types/api';
import { colors, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Notice } from '../ui/Feedback';
import { EmergencyNotice } from './EmergencyNotice';
import { VisitBriefCard } from './VisitBriefCard';

/** After booking from an "Ask Aido" chat: offer to send the doctor a summary of it. */
export function ChatAttachCard({ appointmentId, messages }: { appointmentId: string; messages: ChatMessage[] }) {
  const [state, setState] = useState<'offer' | 'saving' | 'done' | 'skipped' | 'emergency'>('offer');
  const [brief, setBrief] = useState<VisitBrief | null>(null);
  const [guidance, setGuidance] = useState<EmergencyGuidance | null>(null);
  const [error, setError] = useState('');
  const userTurns = messages.filter((m) => m.role === 'user').length;

  async function attach() {
    setState('saving');
    setError('');
    try {
      const result = await submitIntakeFromChat(appointmentId, messages);
      clearChatHandoff();
      setBrief(result.brief);
      setGuidance(result.guidance || null);
      setState(result.emergency ? 'emergency' : 'done');
    } catch (e: any) {
      setError(e instanceof ApiError && e.status === 503 ? 'The assistant isn’t available right now. Your visit is still booked.' : e?.message || 'Something went wrong.');
      setState('offer');
    }
  }

  if (state === 'skipped') return null;
  if (state === 'emergency') return <EmergencyNotice guidance={guidance} />;
  if (state === 'done' && brief) {
    return (
      <Card>
        <View style={styles.row}>
          <CheckCircle size={20} weight="fill" color={colors.primary} />
          <AppText variant="heading" style={styles.flex}>Your doctor will see this before your visit</AppText>
        </View>
        <VisitBriefCard brief={brief} />
      </Card>
    );
  }

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.icon}>
          <ChatCircleDots size={20} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">Send your Aido chat to the doctor?</AppText>
          <AppText variant="caption">
            We’ll turn your {userTurns} {userTurns === 1 ? 'message' : 'messages'} into a short summary your doctor reads before the visit.
          </AppText>
        </View>
      </View>
      {error ? <Notice message={error} style={styles.gap} /> : null}
      <View style={[styles.actions, styles.gap]}>
        <Button
          title="Don’t send"
          variant="outline"
          size="md"
          onPress={() => {
            clearChatHandoff();
            setState('skipped');
          }}
          style={styles.flex}
        />
        <Button title={state === 'saving' ? 'Preparing' : 'Send summary'} size="md" loading={state === 'saving'} onPress={attach} style={styles.flex} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 4 },
  icon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  gap: { marginTop: 14 },
});
