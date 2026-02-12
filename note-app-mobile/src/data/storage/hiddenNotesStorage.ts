// Storage for hidden notes
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Note } from '@/types';
import { notesApi } from '@/data/api/notesApi';

const HIDDEN_NOTES_KEY = 'hidden_notes';

export const getHiddenNotes = async (): Promise<Note[]> => {
  try {
    const stored = await AsyncStorage.getItem(HIDDEN_NOTES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting hidden notes:', error);
    return [];
  }
};

export const saveHiddenNotes = async (notes: Note[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(HIDDEN_NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving hidden notes:', error);
    throw error;
  }
};

export const hideNote = async (note: Note): Promise<void> => {
  try {
    // Save to hidden notes storage
    const hiddenNotes = await getHiddenNotes();
    const updatedNote = { ...note, isHidden: true };
    hiddenNotes.push(updatedNote);
    await saveHiddenNotes(hiddenNotes);

    // Note: We keep the note in API but filter it out on dashboard
  } catch (error) {
    console.error('Error hiding note:', error);
    throw error;
  }
};

export const unhideNote = async (noteId: string): Promise<Note | null> => {
  try {
    const hiddenNotes = await getHiddenNotes();
    const noteToUnhide = hiddenNotes.find(n => n.id === noteId);

    if (noteToUnhide) {
      // Remove from hidden notes storage
      const updatedNotes = hiddenNotes.filter(n => n.id !== noteId);
      await saveHiddenNotes(updatedNotes);

      // Note: Note is still in API, just removed from hidden list

      return { ...noteToUnhide, isHidden: false };
    }
    return null;
  } catch (error) {
    console.error('Error unhiding note:', error);
    throw error;
  }
};

export const getHiddenNotesCount = async (): Promise<number> => {
  try {
    const hiddenNotes = await getHiddenNotes();
    return hiddenNotes.length;
  } catch (error) {
    console.error('Error getting hidden notes count:', error);
    return 0;
  }
};
