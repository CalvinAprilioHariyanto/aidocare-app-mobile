import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/tokens';

/** Doctor area: only reachable by signed-in doctors. */
export default function DoctorLayout() {
  const { isAuthenticated, isRestoring, user } = useAuth();
  if (isRestoring) return null;
  if (!isAuthenticated) return <Redirect href="/login" />;
  if (user?.role !== 'doctor') return <Redirect href="/home" />;

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
