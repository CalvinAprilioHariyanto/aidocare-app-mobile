import { ChatCircleText, CheckCircle } from 'phosphor-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ApiError } from '../../lib/api';
import { getIntakeQuestions, getIntakeStatus, submitIntake } from '../../services/api';
import { EmergencyGuidance, VisitBrief } from '../../types/api';
import { colors, radius } from '../../theme/tokens';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Checkbox } from '../ui/Checkbox';
import { Notice } from '../ui/Feedback';
import { Input } from '../ui/Input';
import { EmergencyNotice } from './EmergencyNotice';
import { VisitBriefCard } from './VisitBriefCard';

type Step = 'describe' | 'questions' | 'done' | 'emergency';

function friendly(e: any) {
  if (e instanceof ApiError && e.status === 503) return 'The assistant isn’t available right now. Your visit is still booked.';
  return e?.message || 'Something went wrong. Try again.';
}

/**
 * Optional pre-visit step (same flow as the web app): describe, answer up to 3 questions,
 * and the doctor gets a short brief. Emergencies are caught before any AI call.
 */
export function VisitIntakeFlow({
  appointmentId,
  existingBrief,
  onSaved,
}: {
  appointmentId: string;
  existingBrief?: VisitBrief | null;
  onSaved?: (brief: VisitBrief) => void;
}) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [step, setStep] = useState<Step>(existingBrief ? 'done' : 'describe');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [brief, setBrief] = useState<VisitBrief | null>(existingBrief || null);
  const [guidance, setGuidance] = useState<EmergencyGuidance | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getIntakeStatus()
      .then((ok) => active && setAvailable(ok))
      .catch(() => active && setAvailable(false));
    return () => {
      active = false;
    };
  }, []);

  if (!brief && !available) return null; // Hidden while checking, or when the server has AI turned off.

  async function finish(qs: string[], list: string[]) {
    setBusy(true);
    setError('');
    try {
      const payload = qs.map((question, i) => ({ question, answer: (list[i] || '').trim() })).filter((qa) => qa.answer);
      const result = await submitIntake(appointmentId, description.trim(), payload);
      setBrief(result.brief);
      onSaved?.(result.brief);
      if (result.emergency) {
        setGuidance(result.guidance || null);
        setStep('emergency');
      } else {
        setStep('done');
      }
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  }

  async function describe() {
    if (description.trim().length < 5) return setError('Write a few words about why you’re coming in.');
    if (!consent) return setError('Tick the box to let the AI assistant read your description.');
    setBusy(true);
    setError('');
    try {
      const result = await getIntakeQuestions(description.trim());
      if (result.emergency) {
        setGuidance(result.guidance);
        setStep('emergency');
        return;
      }
      if (!result.questions.length) {
        setBusy(false);
        await finish([], []);
        return;
      }
      setQuestions(result.questions);
      setAnswers(result.questions.map(() => ''));
      setStep('questions');
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  }

  if (step === 'emergency') return <EmergencyNotice guidance={guidance} />;

  if (step === 'done' && brief) {
    return (
      <Card>
        <View style={styles.doneHead}>
          <CheckCircle size={20} weight="fill" color={colors.primary} />
          <AppText variant="heading" style={styles.flex}>Your doctor will see this before your visit</AppText>
        </View>
        <VisitBriefCard brief={brief} />
      </Card>
    );
  }

  if (step === 'questions') {
    return (
      <Card title="A few quick questions" description="Answer what you can. Skip anything you’re unsure about.">
        <View style={styles.gap}>
          {questions.map((q, i) => (
            <Input
              key={q}
              label={q}
              value={answers[i]}
              onChangeText={(v) => setAnswers((cur) => cur.map((a, j) => (j === i ? v : a)))}
              multiline
              maxLength={600}
              style={styles.answer}
            />
          ))}
          {error ? <Notice message={error} /> : null}
          <Button title={busy ? 'Preparing your brief' : 'Send to my doctor'} onPress={() => finish(questions, answers)} loading={busy} fullWidth />
        </View>
      </Card>
    );
  }

  return (
    <Card>
      <View style={styles.introHead}>
        <View style={styles.icon}>
          <ChatCircleText size={20} color={colors.primary} />
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">Help your doctor prepare</AppText>
          <AppText variant="caption">Optional. Takes about a minute, and your doctor reads it before calling you in.</AppText>
        </View>
      </View>
      <View style={styles.gap}>
        <Input
          label="What’s the visit for?"
          value={description}
          onChangeText={(v) => {
            setDescription(v);
            setError('');
          }}
          placeholder="For example: itchy rash on my arm for 3 days. English or Bahasa Indonesia is fine."
          multiline
          maxLength={1500}
          style={styles.description}
        />
        <Checkbox
          checked={consent}
          onChange={setConsent}
          label="I agree that an AI service reads what I write here to prepare a short summary for my doctor. It won’t receive my name or contact details."
        />
        {error ? <Notice message={error} /> : null}
        <Button title={busy ? 'Reading' : 'Continue'} onPress={describe} loading={busy} fullWidth />
        <AppText variant="caption" style={styles.center}>This doesn’t diagnose anything. Your doctor will.</AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 14 },
  center: { textAlign: 'center' },
  introHead: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  icon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceMint, alignItems: 'center', justifyContent: 'center' },
  description: { minHeight: 96, textAlignVertical: 'top' },
  answer: { minHeight: 56, textAlignVertical: 'top' },
  doneHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
});
