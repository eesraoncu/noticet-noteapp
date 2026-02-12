// PIN Storage for hidden notes
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUser } from './tokenStorage';
import { authApi } from '../api/authApi';

const PIN_STORAGE_KEY = 'hidden_notes_pin';
const PIN_SALT = 'noticet_hidden_salt_2026';

// Simple hash function (replace with expo-crypto in production)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
};



// ... (Hash constants remain the same) ...

export const hashPIN = async (pin: string): Promise<string> => {
  // Simple hash - for production use expo-crypto
  return simpleHash(pin + PIN_SALT);
};

// New function to just sync local storage (used during login)
export const syncLocalPIN = async (hashedPin: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(PIN_STORAGE_KEY, hashedPin);
  } catch (error) {
    console.error('Error syncing PIN:', error);
  }
};

export const setPIN = async (pin: string): Promise<void> => {
  try {
    const hashedPIN = await hashPIN(pin);
    await AsyncStorage.setItem(PIN_STORAGE_KEY, hashedPIN);

    // Sync with backend
    const user = await getUser();
    if (user && user.email) {
      try {
        await authApi.updatePin(user.email, hashedPIN);
        console.log("✅ PIN synced to backend");
      } catch (apiError) {
        console.error("⚠️ Failed to sync PIN to backend:", apiError);
        // Don't throw, let local PIN work at least
      }
    }
  } catch (error) {
    console.error('Error setting PIN:', error);
    throw error;
  }
};

export const verifyPIN = async (pin: string): Promise<boolean> => {
  try {
    const storedHash = await AsyncStorage.getItem(PIN_STORAGE_KEY);
    if (!storedHash) return false;

    const inputHash = await hashPIN(pin);
    return inputHash === storedHash;
  } catch (error) {
    console.error('Error verifying PIN:', error);
    return false;
  }
};

export const hasPIN = async (): Promise<boolean> => {
  try {
    const storedHash = await AsyncStorage.getItem(PIN_STORAGE_KEY);
    return !!storedHash;
  } catch (error) {
    console.error('Error checking PIN:', error);
    return false;
  }
};

export const removePIN = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(PIN_STORAGE_KEY);
  } catch (error) {
    console.error('Error removing PIN:', error);
    throw error;
  }
};
