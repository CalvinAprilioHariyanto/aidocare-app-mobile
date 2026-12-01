import { STORAGE_KEYS } from '../constants/config';
import { apiRequest } from '../lib/api';
import { deleteSecureItem, getSecureItem, setSecureItem } from '../lib/storage';
import { RegisterPayload, User } from '../types/auth';

export function normalizeUser(user: any): User {
  return {
    ...user,
    role: String(user?.role || 'patient').toLowerCase() === 'doctor' ? 'doctor' : 'patient',
  };
}

export async function loginApi(email: string, password: string): Promise<{ token: string; user: User }> {
  const data = await apiRequest<{ token?: string; user?: any }>('/api/auth/login', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase(), password },
  });
  if (!data.token || !data.user) throw new Error('The server sent an unexpected response. Try again.');
  return { token: data.token, user: normalizeUser(data.user) };
}

export async function registerApi(payload: RegisterPayload): Promise<{ message?: string }> {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    auth: false,
    body: {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: payload.email.trim().toLowerCase(),
      phoneNumber: payload.phone,
      password: payload.password,
      confirmPassword: payload.confirmPassword,
    },
  });
}

export async function getCurrentUser(token: string): Promise<User> {
  const data = await apiRequest<{ user?: any }>('/api/auth/me', { token });
  if (!data.user) throw new Error('The server sent an unexpected response.');
  return normalizeUser(data.user);
}

export async function getStoredSession(): Promise<{ token: string | null; user: User | null }> {
  const [token, rawUser] = await Promise.all([getSecureItem(STORAGE_KEYS.TOKEN), getSecureItem(STORAGE_KEYS.USER)]);
  let user: User | null = null;
  try {
    user = rawUser ? JSON.parse(rawUser) : null;
  } catch {
    user = null;
  }
  return { token, user };
}

export async function saveSession(token: string, user: User): Promise<void> {
  await Promise.all([setSecureItem(STORAGE_KEYS.TOKEN, token), setSecureItem(STORAGE_KEYS.USER, JSON.stringify(user))]);
}

export async function clearSession(): Promise<void> {
  await Promise.all([deleteSecureItem(STORAGE_KEYS.TOKEN), deleteSecureItem(STORAGE_KEYS.USER)]);
}
