// Trash Storage for deleted notes
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Note } from '@/types';

const TRASH_STORAGE_KEY = 'trashed_notes';

export const moveToTrash = async (note: Note): Promise<void> => {
  try {
    const trashedNotes = await getTrashedNotes();
    const updatedNote = {
      ...note,
      isDeleted: true,
      deletedAt: new Date().toISOString(),
    };
    trashedNotes.push(updatedNote);
    await AsyncStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(trashedNotes));
  } catch (error) {
    console.error('Error moving note to trash:', error);
    throw error;
  }
};

export const getTrashedNotes = async (): Promise<Note[]> => {
  try {
    const stored = await AsyncStorage.getItem(TRASH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting trashed notes:', error);
    return [];
  }
};

export const restoreFromTrash = async (noteId: string): Promise<Note | null> => {
  try {
    const trashedNotes = await getTrashedNotes();
    const noteToRestore = trashedNotes.find(n => n.id === noteId);
    
    if (noteToRestore) {
      // Remove from trash
      const updatedTrash = trashedNotes.filter(n => n.id !== noteId);
      await AsyncStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(updatedTrash));
      
      // Remove delete markers
      const restoredNote = {
        ...noteToRestore,
        isDeleted: false,
        deletedAt: undefined,
      };
      
      return restoredNote;
    }
    return null;
  } catch (error) {
    console.error('Error restoring note from trash:', error);
    throw error;
  }
};

export const permanentlyDeleteNote = async (noteId: string): Promise<void> => {
  try {
    const trashedNotes = await getTrashedNotes();
    const updatedTrash = trashedNotes.filter(n => n.id !== noteId);
    await AsyncStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(updatedTrash));
  } catch (error) {
    console.error('Error permanently deleting note:', error);
    throw error;
  }
};

export const emptyTrash = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify([]));
  } catch (error) {
    console.error('Error emptying trash:', error);
    throw error;
  }
};

export const getTrashCount = async (): Promise<number> => {
  try {
    const trashedNotes = await getTrashedNotes();
    return trashedNotes.length;
  } catch (error) {
    console.error('Error getting trash count:', error);
    return 0;
  }
};
