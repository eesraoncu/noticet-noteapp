import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import type { NoteAttachment } from '@/types';

export async function pickImage(): Promise<NoteAttachment | null> {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions!');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      return {
        id: Date.now().toString(),
        type: 'image',
        uri: asset.uri,
        name: asset.fileName || 'image.jpg',
        size: asset.fileSize,
        mimeType: asset.mimeType,
      };
    }
  } catch (error) {
    console.error('Error picking image:', error);
  }
  return null;
}

export async function pickCamera(): Promise<NoteAttachment | null> {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera permissions!');
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      return {
        id: Date.now().toString(),
        type: 'image',
        uri: asset.uri,
        name: asset.fileName || 'photo.jpg',
        size: asset.fileSize,
        mimeType: asset.mimeType,
      };
    }
  } catch (error) {
    console.error('Error taking photo:', error);
  }
  return null;
}

export async function pickDocument(): Promise<NoteAttachment | null> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (result.type === 'success') {
      return {
        id: Date.now().toString(),
        type: 'document',
        uri: result.uri,
        name: result.name,
        size: result.size,
        mimeType: result.mimeType,
      };
    }
  } catch (error) {
    console.error('Error picking document:', error);
  }
  return null;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
