/**
 * App configuration.
 * EXPO_PUBLIC_API_URL must be read with dot notation so Expo can inline it at build time.
 * Set it in `.env` (see `.env.example`). On a physical phone, `localhost` points at the phone itself,
 * so use your computer's LAN IP (e.g. http://192.168.1.10:3000) or the deployed API URL.
 */
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export const STORAGE_KEYS = {
  TOKEN: 'aido_mobile_token',
  USER: 'aido_mobile_user',
} as const;

export const REQUEST_TIMEOUT_MS = 15000;
