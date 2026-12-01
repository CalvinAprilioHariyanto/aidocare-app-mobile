import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/tokens';

/** Patient area: only reachable by signed-in patients. */
export default function PatientLayout() {
  const { isAuthenticated, isRestoring, user } = useAuth();
  if (isRestoring) return null;
  if (!isAuthenticated) return <Redirect href="/login" />;
  if (user?.role === 'doctor') return <Redirect href="/today" />;

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
