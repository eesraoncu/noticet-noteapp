import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Text, Pressable, Animated, Modal, TextInput as RNTextInput, ScrollView, Alert } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, IconButton, TextInput } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { notesApi } from '@/data/api/notesApi';
import { getToken, removeToken } from '@/data/storage/tokenStorage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import type { Note } from '@/types';
import { spacing, typography, borderRadius, gradients, shadows } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { SmartTag } from '@/presentation/components/SmartTag';
import { useAppTheme } from '@/presentation/theme/themeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Swipeable from 'react-native-gesture-handler/Swipeable';

type DashboardScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

export default function DashboardScreen() {
  const theme = useTheme();
  const navigation = useNavigation<DashboardScreenNavigationProp>();
  const { currentTheme } = useAppTheme();
  const isDark = theme.dark;

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Note[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites' | 'tags'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showTagPicker, setShowTagPicker] = useState(false);

  useEffect(() => {
    ensureAuthenticated();
  }, []);

  useFocusEffect(
    useCallback(() => {
      ensureAuthenticated();
      return undefined;
    }, [])
  );

  const ensureAuthenticated = async () => {
    const token = await getToken();
    if (!token) {
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
      return;
    }
    fetchNotes();
  };

  const fetchNotes = async () => {
    try {
      const data = await notesApi.getAll();

      // Get locally hidden notes to filter them out
      const hiddenNotesStorage = await import('@/data/storage/hiddenNotesStorage');
      const hiddenNotes = await hiddenNotesStorage.getHiddenNotes();
      const hiddenIds = new Set(hiddenNotes.map(n => n.id));

      // Filter out notes that are in the hidden storage list OR marked isHidden from server
      const visibleNotes = data.filter((note: Note) => !note.isHidden && !hiddenIds.has(note.id));
      setNotes(visibleNotes);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await removeToken();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  const handleCreateNote = () => {
    navigation.navigate('NoteEditor', {});
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(notes);
      return;
    }

    try {
      const results = await notesApi.search(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching notes:', error);
      // Fallback to local search
      const filtered = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setSearchResults(filtered);
    }
  };

  const handleCloseSearch = () => {
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const toggleFavorite = async (noteId: string, currentState: boolean) => {
    try {
      await notesApi.update(noteId, { isFavorite: !currentState });
      // Refresh notes
      await fetchNotes();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleFilterAll = () => {
    setActiveFilter('all');
    setSelectedTag(null);
  };

  const handleFilterFavorites = async () => {
    setActiveFilter('favorites');
    setSelectedTag(null);
  };

  const handleShowTagPicker = () => {
    setShowTagPicker(true);
  };

  const handleSelectTag = (tag: string) => {
    setSelectedTag(tag);
    setActiveFilter('tags');
    setShowTagPicker(false);
  };

  const getFilteredNotes = () => {
    let filtered = notes;

    if (activeFilter === 'favorites') {
      filtered = notes.filter((note) => note.isFavorite);
    } else if (activeFilter === 'tags' && selectedTag) {
      filtered = notes.filter((note) => note.tags.includes(selectedTag));
    }

    // Exclude pinned notes from main list (they show in widget)
    return filtered.filter((note) => !note.isPinned);
  };

  const getPinnedNotes = () => {
    return notes.filter((note) => note.isPinned);
  };

  const togglePin = async (noteId: string, currentState: boolean | undefined) => {
    try {
      await notesApi.update(noteId, { isPinned: !currentState });
      await fetchNotes();
    } catch (error) {
      console.error('Error toggling pin:', error);
    }
  };

  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));

  const handleDeleteNote = async (note: Note) => {
    Alert.alert(
      'Delete Note',
      `Move "${note.title || 'Untitled'}" to trash?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await notesApi.update(note.id, { isDeleted: true });
              await fetchNotes();
            } catch (error) {
              console.error('Error deleting note:', error);
              Alert.alert('Error', 'Failed to delete note');
            }
          },
        },
      ]
    );
  };

  const renderRightActions = (note: Note) => {
    return (
      <Pressable
        onPress={() => handleDeleteNote(note)}
        style={[styles.deleteAction, { backgroundColor: theme.colors.error }]}
      >
        <Text style={styles.deleteActionText}>🗑️ Delete</Text>
      </Pressable>
    );
  };

  const renderNote = ({ item }: { item: Note }) => {
    const hasContent = item.content && item.content.length > 0;
    const preview = hasContent ? item.content.substring(0, 100) : 'No content yet...';

    return (
      <Swipeable
        renderRightActions={() => renderRightActions(item)}
        overshootRight={false}
      >
        <Pressable
          onLongPress={() => handleDeleteNote(item)}
          delayLongPress={500}
        >
          <GradientCard
            onPress={() => navigation.navigate('NoteEditor', { noteId: item.id })}
            style={styles.noteCard}
            elevation="md"
          >
            {/* Note Header */}
            <View style={styles.noteHeader}>
              <Text
                style={[styles.noteTitle, { color: theme.colors.onSurface }]}
                numberOfLines={2}
              >
                {item.title || 'Untitled'}
              </Text>
              <View style={styles.noteActions}>
                <Pressable
                  onPress={() => togglePin(item.id, item.isPinned)}
                  style={({ pressed }) => [
                    styles.favoriteButton,
                    pressed && styles.favoriteButtonPressed,
                  ]}
                >
                  <Text style={styles.favoriteIcon}>
                    {item.isPinned ? '📌' : '📍'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => toggleFavorite(item.id, item.isFavorite)}
                  style={({ pressed }) => [
                    styles.favoriteButton,
                    pressed && styles.favoriteButtonPressed,
                  ]}
                >
                  <Text style={styles.favoriteIcon}>
                    {item.isFavorite ? '⭐' : '☆'}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Note Preview */}
            <Text
              style={[styles.noteContent, { color: theme.colors.onSurfaceVariant }]}
              numberOfLines={3}
            >
              {preview}
            </Text>

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {item.tags.slice(0, 3).map((tag, tagIndex) => (
                  <SmartTag key={`${item.id}-tag-${tagIndex}`} label={tag} index={tagIndex} small />
                ))}
                {item.tags.length > 3 && (
                  <Text style={[styles.moreText, { color: theme.colors.onSurfaceVariant }]}>
                    +{item.tags.length - 3}
                  </Text>
                )}
              </View>
            )}

            {/* Footer with timestamp */}
            <Text style={[styles.timestamp, { color: theme.colors.outline }]}>
              {new Date(item.updatedAt).toLocaleDateString()}
            </Text>
          </GradientCard>
        </Pressable>
      </Swipeable>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>✨</Text>
      <Text style={[styles.emptyTitle, { color: theme.colors.onBackground }]}>
        Your AI-Powered Notes
      </Text>
      <Text style={[styles.emptyDescription, { color: theme.colors.onSurfaceVariant }]}>
        Start writing and let AI help you organize, categorize, and rediscover your ideas.
      </Text>
      <Pressable
        onPress={handleCreateNote}
        style={({ pressed }) => [
          styles.emptyButton,
          { backgroundColor: theme.colors.primary },
          pressed && styles.emptyButtonPressed,
        ]}
      >
        <Text style={[styles.emptyButtonText, { color: '#FFFFFF' }]}>
          Create First Note
        </Text>
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header with Dynamic Theme Gradient */}
      <LinearGradient
        colors={[...currentTheme.gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <Appbar.Header style={styles.header}>
          <Appbar.Content
            title="Noticet"
            titleStyle={styles.headerTitle}
            color="#FFFFFF"
          />
          <Appbar.Action
            icon="eye-off"
            onPress={() => navigation.navigate('HiddenNotes' as any)}
            color="#FFFFFF"
          />
          <Appbar.Action
            icon="delete"
            onPress={() => navigation.navigate('Trash' as any)}
            color="#FFFFFF"
          />
          <Appbar.Action
            icon="palette"
            onPress={() => navigation.navigate('ThemeSelector' as any)}
            color="#FFFFFF"
          />
          <Appbar.Action
            icon="magnify"
            onPress={() => setShowSearch(true)}
            color="#FFFFFF"
          />
          <Appbar.Action
            icon="logout"
            onPress={handleLogout}
            color="#FFFFFF"
          />
        </Appbar.Header>

        {/* Stats Bar - Now Interactive */}
        <View style={styles.statsBar}>
          <Pressable
            onPress={handleFilterAll}
            style={({ pressed }) => [
              styles.statItem,
              activeFilter === 'all' && styles.statItemActive,
              pressed && styles.statItemPressed,
            ]}
          >
            <Text style={[styles.statValue, activeFilter === 'all' && styles.statValueActive]}>
              {notes.length}
            </Text>
            <Text style={[styles.statLabel, activeFilter === 'all' && styles.statLabelActive]}>
              All Notes
            </Text>
          </Pressable>

          <View style={styles.statDivider} />

          <Pressable
            onPress={handleFilterFavorites}
            style={({ pressed }) => [
              styles.statItem,
              activeFilter === 'favorites' && styles.statItemActive,
              pressed && styles.statItemPressed,
            ]}
          >
            <Text style={[styles.statValue, activeFilter === 'favorites' && styles.statValueActive]}>
              {notes.filter((n) => n.isFavorite).length}
            </Text>
            <Text style={[styles.statLabel, activeFilter === 'favorites' && styles.statLabelActive]}>
              Favorites
            </Text>
          </Pressable>

          <View style={styles.statDivider} />

          <Pressable
            onPress={handleShowTagPicker}
            style={({ pressed }) => [
              styles.statItem,
              activeFilter === 'tags' && styles.statItemActive,
              pressed && styles.statItemPressed,
            ]}
          >
            <Text style={[styles.statValue, activeFilter === 'tags' && styles.statValueActive]}>
              {allTags.length}
            </Text>
            <Text style={[styles.statLabel, activeFilter === 'tags' && styles.statLabelActive]}>
              {selectedTag || 'Tags'}
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      {/* Notes List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : notes.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          {/* Pinned Notes Widget */}
          {getPinnedNotes().length > 0 && (
            <View style={styles.widgetContainer}>
              <View style={[styles.widgetHeader, { backgroundColor: theme.colors.primaryContainer }]}>
                <Text style={[styles.widgetTitle, { color: theme.colors.primary }]}>
                  📌 Pinned Notes
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.widgetScroll}
              >
                {getPinnedNotes().map((note) => {
                  const preview = note.content?.substring(0, 60) || 'No content';
                  return (
                    <Pressable
                      key={note.id}
                      onPress={() => navigation.navigate('NoteEditor', { noteId: note.id })}
                      style={({ pressed }) => [
                        styles.widgetCard,
                        { backgroundColor: theme.colors.surface },
                        pressed && styles.widgetCardPressed,
                      ]}
                    >
                      <LinearGradient
                        colors={[...currentTheme.gradient]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.widgetCardGradient}
                      />
                      <View style={styles.widgetCardContent}>
                        <View style={styles.widgetCardHeader}>
                          <Text style={[styles.widgetCardTitle, { color: theme.colors.onSurface }]} numberOfLines={1}>
                            {note.title || 'Untitled'}
                          </Text>
                          <Pressable onPress={() => togglePin(note.id, note.isPinned)}>
                            <Text style={styles.widgetUnpin}>✖️</Text>
                          </Pressable>
                        </View>
                        <Text style={[styles.widgetCardPreview, { color: theme.colors.onSurfaceVariant }]} numberOfLines={2}>
                          {preview}
                        </Text>
                        {note.tags && note.tags.length > 0 && (
                          <View style={styles.widgetCardTags}>
                            {note.tags.slice(0, 2).map((tag, idx) => (
                              <Text key={`${note.id}-widget-tag-${idx}`} style={[styles.widgetTag, { color: theme.colors.primary }]}>
                                #{tag}
                              </Text>
                            ))}
                          </View>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Active Filter Indicator */}
          {(activeFilter !== 'all' || selectedTag) && (
            <View style={[styles.filterBanner, { backgroundColor: theme.colors.primaryContainer }]}>
              <Text style={[styles.filterText, { color: theme.colors.primary }]}>
                {activeFilter === 'favorites' && '⭐ Showing Favorites'}
                {activeFilter === 'tags' && selectedTag && `🏷️ Tag: ${selectedTag}`}
              </Text>
              <Pressable onPress={handleFilterAll}>
                <Text style={[styles.clearFilter, { color: theme.colors.primary }]}>Clear</Text>
              </Pressable>
            </View>
          )}

          <FlatList
            data={getFilteredNotes()}
            renderItem={renderNote}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>📭</Text>
                <Text style={[styles.emptyTitle, { color: theme.colors.onBackground }]}>
                  No notes found
                </Text>
                <Text style={[styles.emptyDescription, { color: theme.colors.onSurfaceVariant }]}>
                  {activeFilter === 'favorites' && 'Mark notes as favorites to see them here'}
                  {activeFilter === 'tags' && 'No notes with this tag yet'}
                </Text>
              </View>
            }
          />
        </>
      )}

      {/* Floating Action Button */}
      <Pressable
        onPress={handleCreateNote}
        style={({ pressed }) => [
          styles.fab,
          shadows.lg,
          pressed && styles.fabPressed,
        ]}
      >
        <LinearGradient
          colors={[...currentTheme.gradient]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Text style={styles.fabIcon}>+</Text>
        </LinearGradient>
      </Pressable>

      {/* Tag Picker Modal */}
      <Modal
        visible={showTagPicker}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowTagPicker(false)}
      >
        <Pressable
          style={styles.tagPickerOverlay}
          onPress={() => setShowTagPicker(false)}
        >
          <View
            style={[styles.tagPickerContainer, { backgroundColor: theme.colors.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <Text style={[styles.tagPickerTitle, { color: theme.colors.onSurface }]}>
              Select a Tag
            </Text>
            <View style={styles.tagPickerList}>
              {allTags.length === 0 ? (
                <Text style={[styles.tagPickerEmpty, { color: theme.colors.onSurfaceVariant }]}>
                  No tags yet
                </Text>
              ) : (
                allTags.map((tag, index) => (
                  <Pressable
                    key={`tag-picker-${tag}-${index}`}
                    onPress={() => handleSelectTag(tag)}
                    style={({ pressed }) => [
                      styles.tagPickerItem,
                      { backgroundColor: theme.colors.surfaceVariant },
                      pressed && styles.tagPickerItemPressed,
                    ]}
                  >
                    <SmartTag label={tag} index={index} />
                    <Text style={[styles.tagCount, { color: theme.colors.onSurfaceVariant }]}>
                      {notes.filter((n) => n.tags.includes(tag)).length}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>
            <Pressable
              onPress={() => setShowTagPicker(false)}
              style={[styles.tagPickerClose, { backgroundColor: theme.colors.surfaceVariant }]}
            >
              <Text style={[styles.tagPickerCloseText, { color: theme.colors.onSurface }]}>
                Close
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Search Modal */}
      <Modal
        visible={showSearch}
        animationType="slide"
        transparent={false}
        onRequestClose={handleCloseSearch}
      >
        <View style={[styles.searchModal, { backgroundColor: theme.colors.background }]}>
          <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
            <Appbar.BackAction onPress={handleCloseSearch} />
            <Appbar.Content title="Search Notes" />
          </Appbar.Header>

          <View style={styles.searchInputContainer}>
            <TextInput
              placeholder="Search by title, content, or tags..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              mode="outlined"
              style={styles.searchInput}
              left={<TextInput.Icon icon="magnify" />}
              right={
                searchQuery ? (
                  <TextInput.Icon icon="close" onPress={() => setSearchQuery('')} />
                ) : undefined
              }
              autoFocus
            />
          </View>

          <FlatList
            data={searchQuery ? searchResults : notes}
            renderItem={renderNote}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptySearch}>
                <Text style={[styles.emptySearchText, { color: theme.colors.onSurfaceVariant }]}>
                  {searchQuery ? 'No notes found' : 'Start typing to search'}
                </Text>
              </View>
            }
          />
        </View>
      </Modal>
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
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.extrabold,
    color: '#FFFFFF',
  },
  statsBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
  },
  statItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  statItemPressed: {
    opacity: 0.7,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  statValueActive: {
    fontSize: typography.sizes.xxl,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: spacing.xs,
  },
  statLabelActive: {
    color: '#FFFFFF',
    fontWeight: typography.weights.semibold,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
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
  noteActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginLeft: spacing.xs,
    borderRadius: borderRadius.md,
  },
  favoriteButtonPressed: {
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  favoriteIcon: {
    fontSize: 20,
  },
  widgetContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  widgetHeader: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  widgetTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  widgetScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  widgetCard: {
    width: 200,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.md,
  },
  widgetCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  widgetCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  widgetCardContent: {
    padding: spacing.md,
    minHeight: 120,
  },
  widgetCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  widgetCardTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    flex: 1,
  },
  widgetUnpin: {
    fontSize: 14,
    opacity: 0.6,
  },
  widgetCardPreview: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    marginBottom: spacing.sm,
  },
  widgetCardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  widgetTag: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  noteContent: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  moreText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  timestamp: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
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
    marginBottom: spacing.xxxl,
  },
  emptyButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxxl,
    borderRadius: borderRadius.xl,
  },
  emptyButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  emptyButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: typography.weights.bold,
  },
  fabPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  searchModal: {
    flex: 1,
  },
  searchInputContainer: {
    padding: spacing.lg,
  },
  searchInput: {
    marginBottom: spacing.md,
  },
  emptySearch: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
  },
  emptySearchText: {
    fontSize: typography.sizes.base,
  },
  filterBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: borderRadius.md,
  },
  filterText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  clearFilter: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  tagPickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  tagPickerContainer: {
    width: '100%',
    maxHeight: '70%',
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
  },
  tagPickerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  tagPickerList: {
    maxHeight: 400,
  },
  tagPickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  tagPickerItemPressed: {
    opacity: 0.7,
  },
  tagCount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  tagPickerEmpty: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  tagPickerClose: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  tagPickerCloseText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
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
