// Secure Token Storage
import * as SecureStore from 'expo-secure-store';
import { emitAuthChange } from './authEvents';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export const saveToken = async (token: string): Promise<void> => {
    try {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
        emitAuthChange(true);
    } catch (error) {
        console.error('Error saving token:', error);
    }
};

export const getToken = async (): Promise<string | null> => {
    try {
        return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
        console.error('Error getting token:', error);
        return null;
    }
};

export const removeToken = async (): Promise<void> => {
    try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
        emitAuthChange(false);
    } catch (error) {
        console.error('Error removing token:', error);
    }
};

export const saveUser = async (user: any): Promise<void> => {
    try {
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (error) {
        console.error('Error saving user:', error);
    }
};

export const getUser = async (): Promise<any | null> => {
    try {
        const userData = await SecureStore.getItemAsync(USER_KEY);
        return userData ? JSON.parse(userData) : null;
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
};
