// Offline Storage for Notes
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'offline_notes';
const PENDING_QUEUE_KEY = 'pending_sync_queue';

export interface OfflineNote {
    id: string;
    title: string;
    content: string;
    tags: string[];
    isFavorite: boolean;
    updatedAt: string;
    isLocal?: boolean; // Not synced to server yet
}

export interface PendingAction {
    id: string;
    type: 'create' | 'update' | 'delete';
    noteId?: string;
    data?: any;
    timestamp: number;
}

// Save notes to offline storage
export const saveNotesOffline = async (notes: OfflineNote[]): Promise<void> => {
    try {
        await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (error) {
        console.error('Error saving notes offline:', error);
    }
};

// Get offline notes
export const getNotesOffline = async (): Promise<OfflineNote[]> => {
    try {
        const notes = await AsyncStorage.getItem(NOTES_KEY);
        return notes ? JSON.parse(notes) : [];
    } catch (error) {
        console.error('Error getting offline notes:', error);
        return [];
    }
};

// Add action to sync queue
export const addToPendingQueue = async (action: PendingAction): Promise<void> => {
    try {
        const queue = await getPendingQueue();
        queue.push(action);
        await AsyncStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
        console.error('Error adding to pending queue:', error);
    }
};

// Get pending sync queue
export const getPendingQueue = async (): Promise<PendingAction[]> => {
    try {
        const queue = await AsyncStorage.getItem(PENDING_QUEUE_KEY);
        return queue ? JSON.parse(queue) : [];
    } catch (error) {
        console.error('Error getting pending queue:', error);
        return [];
    }
};

// Clear pending queue after successful sync
export const clearPendingQueue = async (): Promise<void> => {
    try {
        await AsyncStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify([]));
    } catch (error) {
        console.error('Error clearing pending queue:', error);
    }
};

// Clear all offline data
export const clearOfflineData = async (): Promise<void> => {
    try {
        await AsyncStorage.multiRemove([NOTES_KEY, PENDING_QUEUE_KEY]);
    } catch (error) {
        console.error('Error clearing offline data:', error);
    }
};
