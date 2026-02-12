// Secure Storage wrapper with encryption
import AsyncStorage from '@react-native-async-storage/async-storage';
import { encryptData, decryptData, encryptJSON, decryptJSON } from '@/utils/encryption';

/**
 * Securely store string data with encryption
 */
export const setSecureItem = async (key: string, value: string): Promise<void> => {
  try {
    const encrypted = await encryptData(value);
    await AsyncStorage.setItem(`secure_${key}`, encrypted);
  } catch (error) {
    console.error('Error storing secure item:', error);
    throw error;
  }
};

/**
 * Retrieve and decrypt string data
 */
export const getSecureItem = async (key: string): Promise<string | null> => {
  try {
    const encrypted = await AsyncStorage.getItem(`secure_${key}`);
    if (!encrypted) return null;

    const decrypted = await decryptData(encrypted);
    return decrypted;
  } catch (error) {
    console.error('Error retrieving secure item:', error);
    // If decryption fails, remove corrupted data
    await AsyncStorage.removeItem(`secure_${key}`);
    return null;
  }
};

/**
 * Securely store JSON object with encryption
 */
export const setSecureJSON = async <T>(key: string, value: T): Promise<void> => {
  try {
    const encrypted = await encryptJSON(value);
    await AsyncStorage.setItem(`secure_${key}`, encrypted);
  } catch (error) {
    console.error('Error storing secure JSON:', error);
    throw error;
  }
};

/**
 * Retrieve and decrypt JSON object
 */
export const getSecureJSON = async <T>(key: string): Promise<T | null> => {
  try {
    const encrypted = await AsyncStorage.getItem(`secure_${key}`);
    if (!encrypted) return null;

    const decrypted = await decryptJSON<T>(encrypted);
    return decrypted;
  } catch (error) {
    console.error('Error retrieving secure JSON:', error);
    // If decryption fails, remove corrupted data
    await AsyncStorage.removeItem(`secure_${key}`);
    return null;
  }
};

/**
 * Remove secure item
 */
export const removeSecureItem = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(`secure_${key}`);
  } catch (error) {
    console.error('Error removing secure item:', error);
    throw error;
  }
};

/**
 * Check if secure item exists
 */
export const hasSecureItem = async (key: string): Promise<boolean> => {
  try {
    const item = await AsyncStorage.getItem(`secure_${key}`);
    return item !== null;
  } catch (error) {
    console.error('Error checking secure item:', error);
    return false;
  }
};

/**
 * Clear all secure items (use with caution)
 */
export const clearAllSecureItems = async (): Promise<void> => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const secureKeys = allKeys.filter(key => key.startsWith('secure_'));
    await AsyncStorage.multiRemove(secureKeys);
  } catch (error) {
    console.error('Error clearing secure items:', error);
    throw error;
  }
};
