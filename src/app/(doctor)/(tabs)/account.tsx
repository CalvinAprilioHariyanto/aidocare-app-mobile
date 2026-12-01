import { router } from 'expo-router';
import { SignOut } from 'phosphor-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Notice, Skeleton } from '../../../components/ui/Feedback';
import { Input } from '../../../components/ui/Input';
import { Screen } from '../../../components/ui/Screen';
import { useAuth } from '../../../context/AuthContext';
import { useData } from '../../../lib/useData';
import { getDoctorAccount, updateDoctorAccount } from '../../../services/api';
import { colors } from '../../../theme/tokens';

export default function Account() {
  const { user, logout } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', specialty: '', bio: '' });
  const { loading, error } = useData(async () => {
    const account = await getDoctorAccount();
    if (account) setForm({ firstName: account.firstName || '', lastName: account.lastName || '', specialty: account.specialty || '', bio: account.bio || '' });
    return account;
  }, null as Awaited<ReturnType<typeof getDoctorAccount>> | null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);


  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setMessage(null);
  };

  async function save() {
    setSaving(true);
    try {
      await updateDoctorAccount(form);
      setMessage({ tone: 'success', text: 'Profile saved. Patients see the new details right away.' });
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

  const fullName = `${form.firstName} ${form.lastName}`.trim();

  return (
    <Screen title="Account" subtitle="How you appear to patients in Find a doctor.">
      <View style={styles.identity}>
        <Avatar name={fullName || user?.email} size={56} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>{fullName ? `dr. ${fullName}` : 'Your name'}</AppText>
          <AppText variant="caption" numberOfLines={1}>{form.specialty || user?.email}</AppText>
        </View>
      </View>

      {error && <Notice message={`Your profile didn’t load. ${error}`} />}
      {message && <Notice tone={message.tone} message={message.text} />}

      {loading ? (
        <Skeleton height={320} />
      ) : (
        <Card title="Public profile">
          <View style={styles.fields}>
            <View style={styles.row}>
              <Input label="First name" value={form.firstName} onChangeText={set('firstName')} containerStyle={styles.flex} />
              <Input label="Last name" value={form.lastName} onChangeText={set('lastName')} containerStyle={styles.flex} />
            </View>
            <Input label="Specialty" value={form.specialty} onChangeText={set('specialty')} placeholder="General practice" />
            <Input
              label="About you"
              value={form.bio}
              onChangeText={set('bio')}
              placeholder="Your focus areas and approach to care"
              multiline
              numberOfLines={4}
              style={styles.bio}
              helperText="Shown on your profile when patients look for a doctor."
            />
            <Button title="Save changes" onPress={save} loading={saving} fullWidth />
          </View>
        </Card>
      )}

      <Button title="Log out" variant="danger" icon={<SignOut size={18} color={colors.red700} />} onPress={handleLogout} fullWidth />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fields: { gap: 14 },
  row: { flexDirection: 'row', gap: 12 },
  bio: { minHeight: 96, textAlignVertical: 'top' },
});
