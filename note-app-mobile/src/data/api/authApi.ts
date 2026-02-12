// Authentication API
import apiClient from './apiClient';
import { API_ENDPOINTS } from './config';
import type { LoginCredentials, RegisterData, AuthResponse } from '@/types';

export const authApi = {
    // Login
    // Login
    login: async (credentials: LoginCredentials) => {
        console.log('🌐 AuthApi: Starting login request', { email: credentials.email, endpoint: API_ENDPOINTS.LOGIN });
        try {
            const response = await apiClient.post<AuthResponse>(
                API_ENDPOINTS.LOGIN,
                credentials
            );
            console.log('✅ AuthApi: Login success', { status: response.status, user: response.data.user?.email });
            return response.data;
        } catch (error) {
            console.error('❌ AuthApi: Login failed', error);
            throw error;
        }
    },

    // Register
    register: async (data: RegisterData) => {
        const response = await apiClient.post<AuthResponse>(
            API_ENDPOINTS.REGISTER,
            data
        );
        return response.data;
    },

    // Update PIN
    updatePin: async (email: string, pin: string) => {
        const response = await apiClient.put(
            API_ENDPOINTS.UPDATE_PIN,
            { email, pin }
        );
        return response.data;
    },

    // Logout (clear local data)
    logout: async () => {
        // Just a placeholder, actual logout handled in storage layer
        return Promise.resolve();
    },
};
