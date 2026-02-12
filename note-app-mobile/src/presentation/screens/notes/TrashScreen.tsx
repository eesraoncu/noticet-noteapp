import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Text, Pressable, Alert } from 'react-native';
import { Appbar, useTheme, ActivityIndicator } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import type { Note } from '@/types';
import { spacing, typography, borderRadius, shadows } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { notesApi } from '@/data/api/notesApi';
import Swipeable from 'react-native-gesture-handler/Swipeable';

type TrashScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Trash'>;

export default function TrashScreen() {
  const theme = useTheme();
  const navigation = useNavigation<TrashScreenNavigationProp>();

  const [trashedNotes, setTrashedNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTrashedNotes();
      return undefined;
    }, [])
  );

  const loadTrashedNotes = async () => {
    try {
      // Fetch deleted notes from trash endpoint
      const deletedNotes = await notesApi.getTrashed();
      setTrashedNotes(deletedNotes);
    } catch (error) {
      console.error('Error loading trashed notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (note: Note) => {
    try {
      await notesApi.update(note.id, { isDeleted: false });
      await loadTrashedNotes(); // Reload to refresh list
      Alert.alert('Restored', `"${note.title || 'Untitled'}" has been restored`);
    } catch (error) {
      console.error('Error restoring note:', error);
      Alert.alert('Error', 'Failed to restore note');
    }
  };

  const handlePermanentDelete = (note: Note) => {
    Alert.alert(
      'Permanent Delete',
      `Are you sure you want to permanently delete "${note.title || 'Untitled'}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await notesApi.delete(note.id);
              await loadTrashedNotes(); // Reload to refresh list
              Alert.alert('Deleted', 'Note permanently deleted');
            } catch (error) {
              console.error('Error deleting note:', error);
              Alert.alert('Error', 'Failed to delete note');
            }
          },
        },
      ]
    );
  };

  const handleEmptyTrash = () => {
    if (trashedNotes.length === 0) return;

    Alert.alert(
      'Empty Trash',
      'Are you sure you want to permanently delete all notes in trash? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Empty Trash',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete all trashed notes from server
              await Promise.all(trashedNotes.map((note) => notesApi.delete(note.id)));
              await loadTrashedNotes(); // Reload to refresh list
              Alert.alert('Success', 'Trash emptied');
            } catch (error) {
              console.error('Error emptying trash:', error);
              Alert.alert('Error', 'Failed to empty trash');
            }
          },
        },
      ]
    );
  };

  const renderRightActions = (note: Note) => {
    return (
      <Pressable
        onPress={() => handlePermanentDelete(note)}
        style={[styles.deleteAction, { backgroundColor: theme.colors.error }]}
      >
        <Text style={styles.deleteActionText}>🗑️ Delete</Text>
      </Pressable>
    );
  };

  const renderNote = ({ item }: { item: Note }) => {
    const preview = item.content?.substring(0, 100) || 'No content';
    const deletedDate = item.deletedAt ? new Date(item.deletedAt).toLocaleDateString() : 'Unknown';

    return (
      <Swipeable
        renderRightActions={() => renderRightActions(item)}
        overshootRight={false}
      >
        <Pressable
          onLongPress={() => handlePermanentDelete(item)}
          delayLongPress={500}
        >
          <GradientCard style={styles.noteCard} elevation="md">
            <View style={styles.noteHeader}>
              <Text
                style={[styles.noteTitle, { color: theme.colors.onSurface }]}
                numberOfLines={2}
              >
                {item.title || 'Untitled'}
              </Text>
            </View>

            <Text
              style={[styles.noteContent, { color: theme.colors.onSurfaceVariant }]}
              numberOfLines={3}
            >
              {preview}
            </Text>

            <Text style={[styles.deletedDate, { color: theme.colors.outline }]}>
              Deleted on {deletedDate}
            </Text>

            <View style={styles.actionButtons}>
              <Pressable
                onPress={() => handleRestore(item)}
                style={[styles.actionButton, { backgroundColor: theme.colors.primaryContainer }]}
              >
                <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
                  ↻ Restore
                </Text>
              </Pressable>

              <Pressable
                onPress={() => handlePermanentDelete(item)}
                style={[styles.actionButton, { backgroundColor: theme.colors.errorContainer }]}
              >
                <Text style={[styles.actionButtonText, { color: theme.colors.error }]}>
                  🗑️ Delete Forever
                </Text>
              </Pressable>
            </View>
          </GradientCard>
        </Pressable>
      </Swipeable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Trash" />
        {trashedNotes.length > 0 && (
          <Appbar.Action icon="delete-sweep" onPress={handleEmptyTrash} />
        )}
      </Appbar.Header>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : trashedNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🗑️</Text>
          <Text style={[styles.emptyTitle, { color: theme.colors.onBackground }]}>
            Trash is Empty
          </Text>
          <Text style={[styles.emptyDescription, { color: theme.colors.onSurfaceVariant }]}>
            Deleted notes will appear here. You can restore or permanently delete them.
          </Text>
        </View>
      ) : (
        <FlatList
          data={trashedNotes}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: spacing.lg,
  },
  noteCard: {
    marginBottom: spacing.lg,
  },
  noteHeader: {
    marginBottom: spacing.sm,
  },
  noteTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    lineHeight: typography.sizes.lg * typography.lineHeights.tight,
  },
  noteContent: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  deletedDate: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.md,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonText: {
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
  deleteAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
  },
  deleteActionText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
});
