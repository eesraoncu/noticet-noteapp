export const API_CONFIG = {
    BASE_URL: 'http://10.0.2.2:4000',
    // For Android Emulator use: 'http://10.0.2.2:4000'
    // For iOS Simulator use: 'http://localhost:4000'
    // For local network use: 'http://192.168.0.105:4000'
    TIMEOUT: 60000,
};

console.log('🔧 API Config loaded:', API_CONFIG.BASE_URL);

export const API_ENDPOINTS = {
    // Auth
    LOGIN: '/api/auth/signin',
    REGISTER: '/api/auth/register',
    UPDATE_PIN: '/api/auth/pin',

    // Notes
    NOTES: '/api/notes',
    NOTE_BY_ID: (id: string) => `/api/notes/${id}`,
    SEARCH: '/api/notes/search',
    FAVORITES: '/api/notes/favorites',
    TRASH: '/api/notes/trash',
};
