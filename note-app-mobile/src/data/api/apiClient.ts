// API Client with offline support
import axios, { AxiosError } from 'axios';
import { API_CONFIG } from './config';
import { getToken, removeToken } from '../storage/tokenStorage';
import NetInfo from '@react-native-community/netinfo';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: 30000, // 30 seconds for tunnel
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Bypass-Tunnel-Reminder': 'true', // For localtunnel
    },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
    async (config) => {
        console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        const token = await getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
    (response) => {
        console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`);
        return response;
    },
    async (error: AxiosError) => {
        // Log detailed error info
        if (error.response) {
            console.error(`❌ API Error Response: ${error.response.status}`, error.response.data);
        } else if (error.request) {
            console.error('❌ API No Response:', error.message);
            console.error('Request config:', {
                url: error.config?.url,
                method: error.config?.method,
                baseURL: error.config?.baseURL,
            });
        } else {
            console.error('❌ API Request Setup Error:', error.message);
        }

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            await removeToken();
            // Navigate to login (handled by navigation listener)
        }

        // Check network connectivity
        const netInfo = await NetInfo.fetch();
        if (!netInfo.isConnected) {
            return Promise.reject({
                ...error,
                message: 'No internet connection',
                isOffline: true,
            });
        }

        return Promise.reject(error);
    }
);

export default apiClient;

// Helper function to check online status
export const isOnline = async (): Promise<boolean> => {
    const netInfo = await NetInfo.fetch();
    return netInfo.isConnected ?? false;
};
