import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Logo } from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/tokens';

/** Entry point: sends people to log in, or to the home screen for their role. */
export default function Index() {
  const { isAuthenticated, isRestoring, user } = useAuth();

  if (isRestoring) {
    return (
      <View style={styles.splash}>
        <Logo height={40} />
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) return <Redirect href="/login" />;
  return <Redirect href={user?.role === 'doctor' ? '/today' : '/home'} />;
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, backgroundColor: colors.background },
});
