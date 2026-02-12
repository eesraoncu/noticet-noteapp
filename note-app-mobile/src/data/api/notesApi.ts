// Notes API
import apiClient from './apiClient';
import { API_ENDPOINTS } from './config';
import type { Note } from '@/types';

export const notesApi = {
    // Get all notes
    getAll: async () => {
        const response = await apiClient.get<{ notes: Note[] }>(API_ENDPOINTS.NOTES);
        return response.data.notes;
    },

    // Get single note
    getById: async (id: string) => {
        const response = await apiClient.get<{ note: Note }>(API_ENDPOINTS.NOTE_BY_ID(id));
        return response.data.note;
    },

    // Create note
    create: async (data: Partial<Note>) => {
        const response = await apiClient.post<{ note: Note }>(API_ENDPOINTS.NOTES, data);
        return response.data.note;
    },

    // Update note
    update: async (id: string, data: Partial<Note>) => {
        const response = await apiClient.put<{ note: Note }>(
            API_ENDPOINTS.NOTE_BY_ID(id),
            data
        );
        return response.data.note;
    },

    // Delete note
    delete: async (id: string) => {
        await apiClient.delete(API_ENDPOINTS.NOTE_BY_ID(id));
    },

    // Search notes
    search: async (query: string) => {
        const response = await apiClient.get<{ notes: Note[] }>(
            `${API_ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}`
        );
        return response.data.notes;
    },

    // Get favorites
    getFavorites: async () => {
        const response = await apiClient.get<{ notes: Note[] }>(API_ENDPOINTS.FAVORITES);
        return response.data.notes;
    },

    // Get trashed notes
    getTrashed: async () => {
        const response = await apiClient.get<{ notes: Note[] }>(API_ENDPOINTS.TRASH);
        return response.data.notes;
    },

    // Improve note with AI
    improveNote: async (id: string, title: string, content: string) => {
        const response = await apiClient.post<{
            improvedTitle: string;
            improvedContent: string
        }>(`${API_ENDPOINTS.NOTE_BY_ID(id)}/improve`, { title, content });
        return response.data;
    },
};
