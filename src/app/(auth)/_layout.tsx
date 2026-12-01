import { Redirect, Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AuthLayout() {
  const { isAuthenticated, isRestoring, user } = useAuth();
  if (!isRestoring && isAuthenticated) return <Redirect href={user?.role === 'doctor' ? '/today' : '/home'} />;

  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}
