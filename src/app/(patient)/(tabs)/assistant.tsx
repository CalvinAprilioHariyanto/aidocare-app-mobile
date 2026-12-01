import { router } from 'expo-router';
import { ArrowClockwise, CalendarPlus, PaperPlaneRight, Robot, WarningCircle } from 'phosphor-react-native';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmergencyNotice } from '../../../components/intake/EmergencyNotice';
import { AppText } from '../../../components/ui/AppText';
import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { Notice } from '../../../components/ui/Feedback';
import { ApiError } from '../../../lib/api';
import { saveChatHandoff } from '../../../lib/chatHandoff';
import { sendChat } from '../../../services/api';
import { ChatMessage, ChatResult } from '../../../types/api';
import { colors, fonts, radius } from '../../../theme/tokens';

const urgencyCopy: Record<string, { label: string; bg: string; fg: string }> = {
  self_care: { label: 'Can likely be managed at home for now', bg: colors.primary50, fg: colors.primary800 },
  see_doctor: { label: 'Worth booking a regular visit', bg: '#f0f9ff', fg: '#075985' },
  see_doctor_soon: { label: 'Best to see a doctor within a day or two', bg: colors.amber50, fg: colors.amber700 },
  emergency: { label: 'Needs emergency care now', bg: colors.red50, fg: colors.red800 },
};

const starters = ['I’ve had a cough for 5 days', 'Itchy rash on my arm', 'Saya demam sejak kemarin'];

/** "Ask Aido": health assistant chat. General info and triage, never a diagnosis. */
export default function AskAido() {
  const [consent, setConsent] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [latest, setLatest] = useState<ChatResult | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  async function send(text?: string) {
    const content = (text ?? draft).trim();
    if (!content || busy) return;
    const next: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setBusy(true);
    setError('');
    try {
      const result = await sendChat(next);
      setMessages([...next, { role: 'assistant', content: result.reply }]);
      setLatest(result);
    } catch (e: any) {
      setError(e instanceof ApiError && e.status === 503 ? 'The assistant isn’t available right now. You can still book a visit directly.' : e?.message || 'Something went wrong.');
      setMessages(messages);
      setDraft(content);
    } finally {
      setBusy(false);
    }
  }

  function bookFromChat() {
    saveChatHandoff(messages, latest?.suggestedSpecialty || null);
    router.push({ pathname: '/doctors', params: latest?.suggestedSpecialty ? { specialty: latest.suggestedSpecialty, from: 'chat' } : { from: 'chat' } });
  }

  const urgency = latest?.urgency ? urgencyCopy[latest.urgency] : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="display" accessibilityRole="header">Ask Aido</AppText>
          <AppText variant="caption">General guidance and the right kind of doctor.</AppText>
        </View>
        {messages.length > 0 && (
          <Pressable
            onPress={() => {
              setMessages([]);
              setLatest(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Start a new chat"
            style={styles.iconButton}
          >
            <ArrowClockwise size={20} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={styles.warning} accessibilityRole="text">
        <WarningCircle size={16} weight="fill" color={colors.amber500} />
        <AppText variant="caption" style={styles.warningText}>
          Aido is an AI assistant, not a doctor. It can’t diagnose or prescribe. Always confirm with a real doctor. Emergency: call 119.
        </AppText>
      </View>

      {!started ? (
        <ScrollView contentContainerStyle={styles.intro}>
          <View style={styles.introIcon}>
            <Robot size={28} color={colors.primary} />
          </View>
          <AppText variant="heading" style={styles.center}>Before we start</AppText>
          <AppText variant="caption" style={styles.center}>
            Your messages are read by an AI service to reply. They aren’t saved unless you attach the chat to a visit you book.
          </AppText>
          <View style={styles.consent}>
            <Checkbox checked={consent} onChange={setConsent} label="I understand this isn’t medical advice, and I agree that an AI service reads my messages." />
          </View>
          <Button title="Start chatting" onPress={() => setStarted(true)} disabled={!consent} fullWidth />
        </ScrollView>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
          <ScrollView
            ref={scrollRef}
            style={styles.flex}
            contentContainerStyle={styles.thread}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 && (
              <View style={styles.starters}>
                <AppText variant="caption" style={styles.center}>What’s bothering you today? English or Bahasa Indonesia is fine.</AppText>
                {starters.map((s) => (
                  <Pressable key={s} onPress={() => send(s)} style={styles.starter} accessibilityRole="button">
                    <AppText variant="label">{s}</AppText>
                  </Pressable>
                ))}
              </View>
            )}

            {messages.map((m, i) => (
              <View key={i} style={[styles.bubbleRow, m.role === 'user' ? styles.right : styles.left]}>
                <View style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.botBubble]}>
                  <AppText style={m.role === 'user' ? styles.userText : styles.botText} accessibilityLabel={`${m.role === 'user' ? 'You' : 'Aido'}: ${m.content}`}>
                    {m.content}
                  </AppText>
                </View>
              </View>
            ))}

            {busy && <AppText variant="caption">Aido is typing…</AppText>}

            {latest?.emergency && <EmergencyNotice guidance={latest.guidance} />}

            {latest && !latest.emergency && urgency && (
              <View style={styles.result}>
                <View style={[styles.pill, { backgroundColor: urgency.bg }]}>
                  <AppText style={[styles.pillText, { color: urgency.fg }]}>{urgency.label}</AppText>
                </View>
                {latest.readyToBook && (
                  <>
                    <AppText variant="caption">
                      {latest.suggestedSpecialty ? `Suggested: ${latest.suggestedSpecialty}. ` : ''}Your doctor will get a summary of this chat.
                    </AppText>
                    <Button
                      title={latest.suggestedSpecialty ? `Find a ${latest.suggestedSpecialty} doctor` : 'Book a visit'}
                      size="sm"
                      icon={<CalendarPlus size={16} weight="bold" color={colors.textInverse} />}
                      onPress={bookFromChat}
                    />
                  </>
                )}
              </View>
            )}

            {error ? <Notice message={error} /> : null}
          </ScrollView>

          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Describe how you feel"
              placeholderTextColor={colors.textPlaceholder}
              accessibilityLabel="Message Aido"
              multiline
              maxLength={800}
              style={styles.input}
            />
            <Pressable
              onPress={() => send()}
              disabled={!draft.trim() || busy}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              style={[styles.send, (!draft.trim() || busy) && styles.sendDisabled]}
            >
              <PaperPlaneRight size={20} weight="fill" color={colors.textInverse} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  iconButton: { width: 40, height: 40, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  warning: { flexDirection: 'row', gap: 8, marginHorizontal: 20, marginTop: 12, padding: 10, borderRadius: radius.md, backgroundColor: colors.amber50, borderWidth: 1, borderColor: '#fde68a' },
  warningText: { flex: 1, color: '#78350f' },
  intro: { padding: 24, gap: 10, alignItems: 'stretch' },
  introIcon: { alignSelf: 'center', width: 56, height: 56, borderRadius: radius.lg, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  consent: { marginVertical: 12 },
  thread: { padding: 20, gap: 12 },
  starters: { gap: 8, marginBottom: 8 },
  starter: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 16, alignSelf: 'center', backgroundColor: colors.surface },
  bubbleRow: { flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  left: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '85%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  userBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  botBubble: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 },
  userText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.textInverse },
  botText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.textPrimary },
  result: { gap: 10, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  pill: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontFamily: fonts.semibold, fontSize: 12 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  input: { flex: 1, minHeight: 46, maxHeight: 120, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.textPrimary },
  send: { width: 46, height: 46, borderRadius: radius.md, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  sendDisabled: { opacity: 0.5 },
});
