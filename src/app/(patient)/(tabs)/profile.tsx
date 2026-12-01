import { router } from 'expo-router';
import { FileText, SignOut } from 'phosphor-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Chip } from '../../../components/ui/Chip';
import { Notice, Skeleton } from '../../../components/ui/Feedback';
import { Input } from '../../../components/ui/Input';
import { Screen } from '../../../components/ui/Screen';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../lib/useData';
import { getPatientProfile, updatePatientProfile } from '../../../services/api';
import { PatientProfile } from '../../../types/api';
import { colors } from '../../../theme/tokens';

const sexes = ['Female', 'Male'];

export default function Profile() {
  const { user, logout } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', dateOfBirth: '', gender: '', allergies: '' });
  const { loading, error, refresh, refreshing } = useData(async () => {
    const profile = await getPatientProfile();
    setForm({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      phone: profile.phone || '',
      dateOfBirth: profile.dateOfBirth ? String(profile.dateOfBirth).slice(0, 10) : '',
      gender: profile.gender || '',
      allergies: (profile.allergies || []).join(', '),
    });
    return profile;
  }, null as PatientProfile | null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  async function save() {
    if (form.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(form.dateOfBirth)) {
      setMessage({ tone: 'error', text: 'Write your date of birth as YYYY-MM-DD, for example 1996-05-20.' });
      return;
    }
    setSaving(true);
    try {
      await updatePatientProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender || undefined,
        allergies: form.allergies.trim() || undefined,
      });
      setMessage({ tone: 'success', text: 'Profile saved. Your doctor will see the update.' });
    } catch (e: any) {
      setMessage({ tone: 'error', text: e?.message || 'Your changes weren’t saved. Try again.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const fullName = `${form.firstName} ${form.lastName}`.trim() || user?.email || 'Patient';

  return (
    <Screen
      title="Health profile"
      subtitle="Your doctor sees this before each visit."
      refreshing={refreshing}
      onRefresh={refresh}
    >
      <View style={styles.identity}>
        <Avatar name={fullName} size={56} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>{fullName}</AppText>
          <AppText variant="caption" numberOfLines={1}>{user?.email}</AppText>
        </View>
      </View>

      {error && <Notice message={`Your profile didn’t load. ${error}`} />}
      {message && <Notice tone={message.tone} message={message.text} />}

      {loading ? (
        <Skeleton height={360} />
      ) : (
        <>
          <Card title="About you" description="Used to identify you at the clinic.">
            <View style={styles.fields}>
              <View style={styles.row}>
                <Input label="First name" value={form.firstName} onChangeText={set('firstName')} containerStyle={styles.flex} autoComplete="given-name" />
                <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} containerStyle={styles.flex} autoComplete="family-name" />
              </View>
              <Input label="Phone number" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" />
              <Input
                label="Date of birth"
                value={form.dateOfBirth}
                onChangeText={set('dateOfBirth')}
                placeholder="YYYY-MM-DD"
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                helperText="For example 1996-05-20."
              />
              <View style={styles.choiceBlock}>
                <AppText variant="label">Sex</AppText>
                <View style={styles.choices}>
                  {sexes.map((s) => (
                    <Chip key={s} label={s} selected={form.gender === s} onPress={() => set('gender')(form.gender === s ? '' : s)} />
                  ))}
                </View>
              </View>
            </View>
          </Card>

          <Card title="Health basics" description="Helps your doctor prepare before you arrive.">
            <Input
              label="Allergies"
              value={form.allergies}
              onChangeText={set('allergies')}
              placeholder="Peanuts, penicillin"
              helperText="Separate with commas. Write “None” if you have no known allergies."
            />
          </Card>

          <Button title="Save changes" onPress={save} loading={saving} fullWidth />
        </>
      )}

      <Button
        title="Medical records and prescriptions"
        variant="outline"
        icon={<FileText size={18} color={colors.textPrimary} />}
        onPress={() => router.push('/records')}
        fullWidth
      />

      <Button
        title="Log out"
        variant="danger"
        icon={<SignOut size={18} color={colors.red700} />}
        onPress={handleLogout}
        fullWidth
        style={styles.logout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fields: { gap: 14 },
  row: { flexDirection: 'row', gap: 12 },
  choiceBlock: { gap: 8 },
  choices: { flexDirection: 'row', gap: 8 },
  logout: { marginTop: 8 },
});
