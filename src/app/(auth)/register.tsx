import { router } from 'expo-router';
import { Check, CircleIcon as Circle, EnvelopeSimple, Phone } from 'phosphor-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Checkbox } from '../../components/ui/Checkbox';
import { Notice } from '../../components/ui/Feedback';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { Screen } from '../../components/ui/Screen';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/tokens';

// Mirrors the backend rules in aido-care-backend/src/authService.js
const passwordRules = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'An uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { label: 'A lowercase letter', test: (v: string) => /[a-z]/.test(v) },
  { label: 'A number', test: (v: string) => /[0-9]/.test(v) },
];

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: key === 'phone' ? value.replace(/\D/g, '').slice(0, 15) : value }));

  const checks = passwordRules.map((r) => ({ ...r, met: r.test(form.password) }));
  const passwordOk = checks.every((c) => c.met);
  const mismatch = form.confirmPassword.length > 0 && form.confirmPassword !== form.password;

  async function handleSubmit() {
    if (submitting) return;
    setError('');
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) return setError('Fill in your name and email to continue.');
    if (!/^\d{7,15}$/.test(form.phone)) return setError('Enter a phone number using 7 to 15 digits.');
    if (!passwordOk) return setError('Your password doesn’t meet all the requirements yet.');
    if (form.password !== form.confirmPassword) return setError('The two passwords don’t match.');
    if (!accepted) return setError('Agree to the Terms of Use and Privacy Policy to create your account.');

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);
    if (!result.success) {
      setError(result.message || 'Your account wasn’t created. Try again.');
      return;
    }
    router.replace('/home');
  }

  return (
    <Screen
      back="Log in"
      title="Create your account"
      subtitle="It takes a minute. You can add health details later."
      edges={['top', 'bottom']}
      footer={<Button title={submitting ? 'Creating your account' : 'Create account'} onPress={handleSubmit} loading={submitting} fullWidth />}
    >
      <View style={styles.row}>
        <Input label="First name" value={form.firstName} onChangeText={set('firstName')} placeholder="Sarah" autoComplete="given-name" containerStyle={styles.half} />
        <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} placeholder="Wijaya" autoComplete="family-name" containerStyle={styles.half} />
      </View>
      <Input
        label="Email"
        value={form.email}
        onChangeText={set('email')}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        icon={(c) => <EnvelopeSimple size={18} color={c} />}
      />
      <Input
        label="Phone number"
        value={form.phone}
        onChangeText={set('phone')}
        placeholder="081234567890"
        keyboardType="number-pad"
        autoComplete="tel"
        helperText="Digits only. Your clinic uses this to contact you about visits."
        icon={(c) => <Phone size={18} color={c} />}
      />
      <View style={styles.passwordBlock}>
        <PasswordInput label="Password" value={form.password} onChangeText={set('password')} placeholder="Create a password" autoComplete="new-password" />
        <View style={styles.rules} accessibilityLabel="Password requirements">
          {checks.map((c) => (
            <View key={c.label} style={styles.rule} accessible accessibilityLabel={`${c.label}, ${c.met ? 'done' : 'missing'}`}>
              {c.met ? <Check size={14} weight="bold" color={colors.primary700} /> : <Circle size={14} color={colors.textMuted} />}
              <AppText variant="caption" style={c.met ? { color: colors.primary700 } : undefined}>{c.label}</AppText>
            </View>
          ))}
        </View>
      </View>
      <PasswordInput
        label="Confirm password"
        value={form.confirmPassword}
        onChangeText={set('confirmPassword')}
        placeholder="Type it again"
        autoComplete="new-password"
        error={mismatch ? 'Passwords don’t match yet.' : undefined}
      />
      <Checkbox
        checked={accepted}
        onChange={setAccepted}
        label={(
          <AppText variant="body" style={styles.terms}>
            I agree to the <AppText variant="bodyStrong" style={styles.terms}>Terms of Use</AppText> and{' '}
            <AppText variant="bodyStrong" style={styles.terms}>Privacy Policy</AppText>, including how my health data is handled.
          </AppText>
        )}
      />
      {error ? <Notice message={error} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  passwordBlock: { gap: 10 },
  rules: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  rule: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  terms: { fontSize: 14, lineHeight: 20 },
});
