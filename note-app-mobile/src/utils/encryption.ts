// Encryption utilities for securing local storage
import { Platform } from 'react-native';

// Simple hash function (replace with expo-crypto in production)
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36).padStart(16, '0');
};

// Generate a consistent encryption key from device-specific data
// In production, consider using expo-secure-store for the key
const ENCRYPTION_KEY = 'noticet_encryption_key_2026'; // Replace with secure key management

/**
 * Simple XOR encryption for basic data obfuscation
 * Note: For production, consider using more robust encryption like AES
 */
const xorEncrypt = (text: string, key: string): string => {
  let encrypted = '';
  for (let i = 0; i < text.length; i++) {
    encrypted += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return encrypted;
};

const xorDecrypt = (encrypted: string, key: string): string => {
  return xorEncrypt(encrypted, key); // XOR is symmetric
};

/**
 * Encrypt data using Base64 + XOR
 */
export const encryptData = async (data: string): Promise<string> => {
  try {
    // Simple hash for now (use expo-crypto SHA256 in production)
    const keyHash = simpleHash(ENCRYPTION_KEY);

    // XOR encrypt
    const encrypted = xorEncrypt(data, keyHash);

    // Base64 encode for safe storage
    const base64 = Buffer.from(encrypted, 'binary').toString('base64');

    return base64;
  } catch (error) {
    console.error('Encryption error:', error);
    throw error;
  }
};

/**
 * Decrypt data
 */
export const decryptData = async (encryptedData: string): Promise<string> => {
  try {
    // Simple hash for now (use expo-crypto SHA256 in production)
    const keyHash = simpleHash(ENCRYPTION_KEY);

    // Base64 decode
    const decoded = Buffer.from(encryptedData, 'base64').toString('binary');

    // XOR decrypt
    const decrypted = xorDecrypt(decoded, keyHash);

    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    throw error;
  }
};

/**
 * Encrypt JSON object
 */
export const encryptJSON = async <T>(data: T): Promise<string> => {
  const jsonString = JSON.stringify(data);
  return await encryptData(jsonString);
};

/**
 * Decrypt JSON object
 */
export const decryptJSON = async <T>(encryptedData: string): Promise<T> => {
  const jsonString = await decryptData(encryptedData);
  return JSON.parse(jsonString);
};

/**
 * Hash sensitive data (one-way, for passwords, PINs, etc.)
 */
export const hashSensitiveData = async (data: string, salt?: string): Promise<string> => {
  const saltedData = salt ? data + salt : data;
  // Simple hash for now (use expo-crypto SHA256 in production)
  return simpleHash(saltedData);
};

/**
 * Generate random salt for hashing
 */
export const generateSalt = async (): Promise<string> => {
  // Simple random salt (use expo-crypto in production)
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

/**
 * Sanitize user input to prevent injection attacks
 */
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .trim();
};

/**
 * Validate and sanitize email
 */
export const sanitizeEmail = (email: string): string => {
  return email.toLowerCase().trim();
};

/**
 * Check if string contains potentially dangerous content
 */
export const containsDangerousContent = (input: string): boolean => {
  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // Event handlers like onclick=
    /<iframe/i,
  ];

  return dangerousPatterns.some(pattern => pattern.test(input));
};

// Note: Buffer polyfill for React Native
if (typeof Buffer === 'undefined') {
  // Simple Buffer polyfill for base64 operations
  (global as any).Buffer = {
    from: (data: string, encoding: string) => {
      if (encoding === 'base64') {
        return {
          toString: (outputEncoding: string) => {
            if (outputEncoding === 'binary') {
              return atob(data);
            }
            return data;
          },
        };
      } else if (encoding === 'binary') {
        return {
          toString: (outputEncoding: string) => {
            if (outputEncoding === 'base64') {
              return btoa(data);
            }
            return data;
          },
        };
      }
      return { toString: () => data };
    },
  };
}
