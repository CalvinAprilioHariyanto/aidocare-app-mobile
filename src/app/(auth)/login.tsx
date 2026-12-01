import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { EnvelopeSimple, Stethoscope, User } from 'phosphor-react-native';
import React, { useRef, useState } from 'react';
import { ImageBackground, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QueueTicket } from '../../components/QueueTicket';
import { AppText } from '../../components/ui/AppText';
import { Button } from '../../components/ui/Button';
import { Notice } from '../../components/ui/Feedback';
import { Input } from '../../components/ui/Input';
import { Logo } from '../../components/ui/Logo';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { colors, fonts, radius } from '../../theme/tokens';

const photo = require('../../assets/images/login-doctor.jpg');

// Seeded demo accounts, the same ones offered on the web login page.
const demoAccounts = [
  { role: 'Patient', Icon: User, email: 'sarah.wijaya@test.com', password: 'SarahTest123!' },
  { role: 'Doctor', Icon: Stethoscope, email: 'doctor.one@example.test', password: 'DoctorTest123!' },
];

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // Lift the form above the keyboard: the photo is 340 tall, so scroll past most of it.
  const showForm = () => setTimeout(() => scrollRef.current?.scrollTo({ y: 260, animated: true }), 150);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    if (submitting) return;
    if (!email.trim() || !password) {
      setError('Enter your email and password to log in.');
      return;
    }
    setError('');
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.success) {
      setError(result.message || 'Log in didn’t work. Try again.');
      return;
    }
    router.replace(result.user?.role === 'doctor' ? '/today' : '/home');
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <ScrollView ref={scrollRef} style={styles.flex} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled" bounces={false}>
        <ImageBackground source={photo} style={styles.hero} imageStyle={styles.heroImage} accessibilityLabel="A smiling doctor in a white coat outside a clinic">
          <LinearGradient colors={['rgba(19,78,74,0)', 'rgba(19,78,74,0.55)', colors.primary900]} locations={[0.25, 0.6, 1]} style={StyleSheet.absoluteFill} />
          <View style={[styles.heroContent, { paddingTop: insets.top + 16 }]}>
            <QueueTicket number="A-07" doctor="dr. Rina Hartono" detail="General practice, Room 2" serving="A-05" wait="About 12 min" style={styles.ticket} />
            <AppText style={styles.heroTitle}>Know your place in line before you leave home.</AppText>
          </View>
        </ImageBackground>

        <View style={styles.form}>
          <Logo height={28} />
          <View style={styles.headingBlock}>
            <AppText variant="display" accessibilityRole="header">Log in</AppText>
            <AppText variant="body" style={styles.muted}>See your visits, queue number, and records.</AppText>
          </View>

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            onFocus={showForm}
            icon={(color) => <EnvelopeSimple size={18} color={color} />}
          />
          <PasswordInput
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
            onFocus={showForm}
          />

          <Pressable
            onPress={() => setNotice('Password reset isn’t available yet. Contact your clinic to reset it.')}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.forgot}
          >
            <AppText variant="label" style={{ color: colors.primary }}>Forgot password?</AppText>
          </Pressable>

          {error ? <Notice message={error} /> : notice ? <Notice tone="info" message={notice} /> : null}

          <Button title={submitting ? 'Logging in' : 'Log in'} onPress={handleLogin} loading={submitting} fullWidth />

          <View style={styles.switchRow}>
            <AppText variant="body" style={styles.muted}>New to Aido Care? </AppText>
            <Link href="/register" asChild>
              <Pressable accessibilityRole="link" hitSlop={8}>
                <AppText variant="bodyStrong" style={{ color: colors.primary }}>Create an account</AppText>
              </Pressable>
            </Link>
          </View>

          <View style={styles.demo}>
            <AppText variant="caption">Trying the demo? Fill in a test account:</AppText>
            <View style={styles.demoRow}>
              {demoAccounts.map(({ role, Icon, email: demoEmail, password: demoPassword }) => (
                <Pressable
                  key={role}
                  accessibilityRole="button"
                  accessibilityLabel={`Fill in the demo ${role.toLowerCase()} account`}
                  onPress={() => {
                    setEmail(demoEmail);
                    setPassword(demoPassword);
                    setError('');
                  }}
                  style={({ pressed }) => [styles.demoButton, pressed && { backgroundColor: colors.surfaceMint }]}
                >
                  <View style={styles.demoIcon}>
                    <Icon size={16} weight="bold" color={colors.primary} />
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="captionStrong">{role}</AppText>
                    <AppText variant="caption" numberOfLines={1}>{demoEmail}</AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surface },
  hero: { height: 340, justifyContent: 'flex-end' },
  heroImage: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroContent: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, paddingBottom: 26, gap: 18 },
  ticket: { alignSelf: 'flex-end' },
  heroTitle: { fontFamily: fonts.semibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.5, color: colors.textInverse, maxWidth: 300 },
  form: { paddingHorizontal: 24, paddingTop: 28, gap: 16 },
  headingBlock: { gap: 4, marginTop: 4 },
  muted: { color: colors.textMuted },
  forgot: { alignSelf: 'flex-end', marginTop: -4 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  demo: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 18, marginTop: 4, gap: 10 },
  demoRow: { flexDirection: 'row', gap: 10 },
  demoButton: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10 },
  demoIcon: { width: 30, height: 30, borderRadius: radius.sm, backgroundColor: colors.primary50, alignItems: 'center', justifyContent: 'center' },
});
