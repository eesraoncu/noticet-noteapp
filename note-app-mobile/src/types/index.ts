// Type Definitions
export interface User {
    id: string;
    email: string;
    name: string;
    avatar?: string;
    hiddenNotesPin?: string; // Hashed PIN
}

export interface NoteAttachment {
    id: string;
    type: 'image' | 'document' | 'drawing';
    uri: string;
    name: string;
    size?: number;
    mimeType?: string;
    drawingData?: string; // For canvas drawings
}

export interface Note {
    id: string;
    userId: string;
    title: string;
    content: string;
    tags: string[];
    isFavorite: boolean;
    isDeleted?: boolean; // Trash feature
    isHidden?: boolean; // Hidden notes feature
    isPinned?: boolean; // Widget/pinned feature
    order?: number; // For drag & drop ordering
    deletedAt?: string; // When moved to trash
    createdAt: string;
    updatedAt: string;
    attachments?: NoteAttachment[]; // Client-side only
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    token?: string;
}
