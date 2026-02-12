import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, FlatList, Text, Pressable, Alert, TextInput as RNTextInput, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, TextInput, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import type { Note } from '@/types';
import { spacing, typography, borderRadius, shadows } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { SmartTag } from '@/presentation/components/SmartTag';
import { useAppTheme } from '@/presentation/theme/themeContext';
import { getHiddenNotes, unhideNote } from '@/data/storage/hiddenNotesStorage';
import { verifyPIN, hasPIN, setPIN } from '@/data/storage/pinStorage';

type HiddenNotesScreenNavigationProp = StackNavigationProp<RootStackParamList, 'HiddenNotes'>;

export default function HiddenNotesScreen() {
  const theme = useTheme();
  const navigation = useNavigation<HiddenNotesScreenNavigationProp>();
  const { currentTheme } = useAppTheme();

  const confirmPinRef = useRef<any>(null);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [hiddenNotes, setHiddenNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [setupMode, setSetupMode] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');

  useEffect(() => {
    console.log("🔒 HiddenNotesScreen: Mounted");
    checkPINSetup();
  }, []);

  const checkPINSetup = async () => {
    console.log("🔒 HiddenNotesScreen: Checking PIN setup...");
    try {
      const pinExists = await hasPIN();
      console.log("🔒 HiddenNotesScreen: PIN exists?", pinExists);
      setSetupMode(!pinExists);
    } catch (err) {
      console.error("🔒 HiddenNotesScreen: Error checking PIN:", err);
    } finally {
      setLoading(false);
      console.log("🔒 HiddenNotesScreen: Loading finished");
    }
  };

  const loadHiddenNotes = async () => {
    try {
      const notes = await getHiddenNotes();
      setHiddenNotes(notes);
    } catch (error) {
      console.error('Error loading hidden notes:', error);
    }
  };

  const handleSetupPIN = async () => {
    Keyboard.dismiss();

    if (pin.length < 4) {
      Alert.alert('Error', 'PIN must be at least 4 digits');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('Error', 'PINs do not match');
      return;
    }

    try {
      await setPIN(pin);
      setSetupMode(false);
      setIsUnlocked(true);
      setPin('');
      setConfirmPin('');
      await loadHiddenNotes();
    } catch (error) {
      Alert.alert('Error', 'Failed to setup PIN');
    }
  };

  const handleUnlock = async () => {
    Keyboard.dismiss();

    const isValid = await verifyPIN(pin);
    if (isValid) {
      setIsUnlocked(true);
      setPin('');
      await loadHiddenNotes();
    } else {
      Alert.alert('Error', 'Invalid PIN');
      setPin('');
    }
  };

  const handleUnhide = async (noteId: string, noteTitle: string) => {
    Alert.alert(
      'Unhide Note',
      `Unhide "${noteTitle}"? It will be visible in your main notes.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unhide',
          onPress: async () => {
            try {
              await unhideNote(noteId);
              await loadHiddenNotes();
              Alert.alert('Success', 'Note unhidden');
            } catch (error) {
              Alert.alert('Error', 'Failed to unhide note');
            }
          },
        },
      ]
    );
  };

  const renderNote = ({ item }: { item: Note }) => {
    const preview = item.content?.substring(0, 100) || 'No content';

    return (
      <GradientCard
        onPress={() => navigation.navigate('NoteEditor', { noteId: item.id })}
        style={styles.noteCard}
        elevation="md"
      >
        <View style={styles.noteHeader}>
          <Text
            style={[styles.noteTitle, { color: theme.colors.onSurface }]}
            numberOfLines={2}
          >
            {item.title || 'Untitled'}
          </Text>
          <Text style={styles.hiddenBadge}>🔒</Text>
        </View>

        <Text
          style={[styles.noteContent, { color: theme.colors.onSurfaceVariant }]}
          numberOfLines={3}
        >
          {preview}
        </Text>

        {item.tags && item.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.tags.slice(0, 3).map((tag, tagIndex) => (
              <SmartTag key={`${item.id}-hidden-tag-${tagIndex}`} label={tag} index={tagIndex} small />
            ))}
          </View>
        )}

        <Pressable
          onPress={() => handleUnhide(item.id, item.title || 'Untitled')}
          style={[styles.unhideButton, { backgroundColor: theme.colors.primaryContainer }]}
        >
          <Text style={[styles.unhideButtonText, { color: theme.colors.primary }]}>
            👁️ Unhide
          </Text>
        </Pressable>
      </GradientCard>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!isUnlocked) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={[...currentTheme.gradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.lockScreenGradient}
        >
          <Appbar.Header style={styles.header}>
            <Appbar.BackAction onPress={() => navigation.goBack()} color="#FFFFFF" />
            <Appbar.Content title="Hidden Notes" titleStyle={{ color: '#FFFFFF' }} />
          </Appbar.Header>
        </LinearGradient>

        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.lockScreen}>
            <Text style={styles.lockEmoji}>🔐</Text>
            <Text style={[styles.lockTitle, { color: theme.colors.onBackground }]}>
              {setupMode ? 'Setup PIN' : 'Enter PIN'}
            </Text>
            <Text style={[styles.lockSubtitle, { color: theme.colors.onSurfaceVariant }]}>
              {setupMode
                ? 'Create a PIN to secure your hidden notes'
                : 'Enter your PIN to access hidden notes'}
            </Text>

            <TextInput
              label={setupMode ? 'Create PIN' : 'Enter PIN'}
              value={pin}
              onChangeText={setPin}
              mode="outlined"
              secureTextEntry
              keyboardType="numeric"
              maxLength={6}
              style={styles.pinInput}
              onSubmitEditing={setupMode ? handleSetupPIN : handleUnlock}
            />

            {setupMode && (
              <TextInput
                label="Confirm PIN"
                value={confirmPin}
                onChangeText={setConfirmPin}
                mode="outlined"
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                style={styles.pinInput}
                onSubmitEditing={handleSetupPIN}
              />
            )}

            <Button
              mode="contained"
              onPress={setupMode ? handleSetupPIN : handleUnlock}
              style={styles.unlockButton}
              contentStyle={styles.unlockButtonContent}
            >
              {setupMode ? 'Create PIN' : 'Unlock'}
            </Button>
          </View>
        </TouchableWithoutFeedback>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[...currentTheme.gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <Appbar.Header style={styles.header}>
          <Appbar.BackAction onPress={() => navigation.goBack()} color="#FFFFFF" />
          <Appbar.Content title="Hidden Notes" titleStyle={{ color: '#FFFFFF' }} />
          <Appbar.Action
            icon="lock"
            onPress={() => {
              setIsUnlocked(false);
              setPin('');
            }}
            color="#FFFFFF"
          />
        </Appbar.Header>
      </LinearGradient>

      {hiddenNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🔒</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.onBackground }]}>
            No Hidden Notes
          </Text>
          <Text style={[styles.emptyDescription, { color: theme.colors.onSurfaceVariant }]}>
            Hidden notes will appear here. Mark notes as hidden from the editor to keep them private.
          </Text>
        </View>
      ) : (
        <FlatList
          data={hiddenNotes}
          renderItem={renderNote}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 0,
  },
  header: {
    backgroundColor: 'transparent',
    elevation: 0,
  },
  lockScreenGradient: {
    paddingTop: 0,
  },
  lockScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxxl,
  },
  lockEmoji: {
    fontSize: 72,
    marginBottom: spacing.xl,
  },
  lockTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  lockSubtitle: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    marginBottom: spacing.xxxl,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  pinInput: {
    width: '100%',
    marginBottom: spacing.md,
  },
  unlockButton: {
    width: '100%',
    marginTop: spacing.lg,
  },
  unlockButtonContent: {
    paddingVertical: spacing.sm,
  },
  listContent: {
    padding: spacing.lg,
  },
  noteCard: {
    marginBottom: spacing.lg,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  noteTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    flex: 1,
    lineHeight: typography.sizes.lg * typography.lineHeights.tight,
  },
  hiddenBadge: {
    fontSize: 20,
    marginLeft: spacing.sm,
  },
  noteContent: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  unhideButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  unhideButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxxl,
  },
  emptyEmoji: {
    fontSize: 72,
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
});
