import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Secure key-value storage for the session.
 * Uses the device keychain/keystore (expo-secure-store) on iOS and Android.
 * SecureStore is not available on web, so the web preview falls back to AsyncStorage (localStorage).
 */
const useSecureStore = Platform.OS !== 'web';

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    return useSecureStore ? await SecureStore.getItemAsync(key) : await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  try {
    if (useSecureStore) await SecureStore.setItemAsync(key, value);
    else await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.warn('Could not save to secure storage', error);
  }
}

export async function deleteSecureItem(key: string): Promise<void> {
  try {
    if (useSecureStore) await SecureStore.deleteItemAsync(key);
    else await AsyncStorage.removeItem(key);
  } catch {
    // Nothing to remove.
  }
}
