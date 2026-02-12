import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, Pressable, Alert, ActionSheetIOS, Platform } from 'react-native';
import { Appbar, TextInput, useTheme, IconButton, Menu, Button, SegmentedButtons } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Markdown from 'react-native-markdown-display';
import { notesApi } from '@/data/api/notesApi';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import type { NoteAttachment } from '@/types';
import { spacing, typography, borderRadius, gradients, shadows } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { AIGlowButton } from '@/presentation/components/AIGlowButton';
import { AttachmentPreview } from '@/presentation/components/AttachmentPreview';
import { pickImage, pickCamera, pickDocument } from '@/utils/attachments';
import { hideNote } from '@/data/storage/hiddenNotesStorage';

type NoteEditorScreenNavigationProp = StackNavigationProp<RootStackParamList, 'NoteEditor'>;
type NoteEditorScreenRouteProp = RouteProp<RootStackParamList, 'NoteEditor'>;

export default function NoteEditorScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NoteEditorScreenNavigationProp>();
  const route = useRoute<NoteEditorScreenRouteProp>();
  const { noteId } = route.params || {};
  const isDark = theme.dark;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAISummary, setShowAISummary] = useState(false);
  const [aiSummary, setAISummary] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [attachments, setAttachments] = useState<NoteAttachment[]>([]);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  const [aiImproving, setAiImproving] = useState(false);

  useEffect(() => {
    if (noteId) {
      loadNote();
      loadAttachments();
    }
  }, [noteId]);

  const loadNote = async () => {
    if (!noteId) return;
    try {
      const note = await notesApi.getById(noteId);
      setTitle(note.title);
      setContent(note.content);
      setIsFavorite(note.isFavorite);
    } catch (error) {
      console.error('Error loading note:', error);
    }
  };

  const loadAttachments = async () => {
    if (!noteId) return;
    try {
      const stored = await AsyncStorage.getItem(`attachments_${noteId}`);
      if (stored) {
        setAttachments(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading attachments:', error);
    }
  };

  const saveAttachments = async (newAttachments: NoteAttachment[]) => {
    if (!noteId) return;
    try {
      await AsyncStorage.setItem(`attachments_${noteId}`, JSON.stringify(newAttachments));
    } catch (error) {
      console.error('Error saving attachments:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (noteId) {
        await notesApi.update(noteId, { title, content, isFavorite });
      } else {
        await notesApi.create({ title, content, tags: [], isFavorite });
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving note:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    const newFavoriteState = !isFavorite;
    setIsFavorite(newFavoriteState);

    // If note is already saved, update immediately
    if (noteId) {
      try {
        await notesApi.update(noteId, { isFavorite: newFavoriteState });
      } catch (error) {
        console.error('Error updating favorite:', error);
        // Revert on error
        setIsFavorite(!newFavoriteState);
      }
    }
  };

  const handleHideNote = async () => {
    if (!noteId) {
      Alert.alert('Error', 'Please save the note first');
      return;
    }

    Alert.alert(
      'Hide Note',
      'This note will be moved to Hidden Notes and protected with PIN.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Hide',
          style: 'destructive',
          onPress: async () => {
            try {
              const note = await notesApi.getById(noteId);
              await hideNote(note);
              setShowMoreMenu(false);
              navigation.goBack();
              Alert.alert('Success', 'Note hidden successfully');
            } catch (error) {
              console.error('Error hiding note:', error);
              Alert.alert('Error', 'Failed to hide note');
            }
          },
        },
      ]
    );
  };

  const handleSummarize = () => {
    if (!content || content.length < 50) {
      setAISummary('Write more content to generate a summary...');
      setShowAISummary(true);
      return;
    }

    // Simple summarization: first 2 sentences or 150 chars
    const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
    const summary = sentences.slice(0, 2).join(' ').substring(0, 150);
    setAISummary(summary.trim() + (summary.length >= 150 ? '...' : ''));
    setShowAISummary(true);
  };

  const handleImproveNote = async () => {
    if (!noteId) {
      Alert.alert('Kaydet', 'Önce notu kaydetmelisiniz');
      return;
    }

    if (!title && !content) {
      Alert.alert('Boş Not', 'İyileştirilecek içerik bulunamadı');
      return;
    }

    setAiImproving(true);
    try {
      const improved = await notesApi.improveNote(noteId, title, content);

      // Ask user if they want to apply changes
      Alert.alert(
        '✨ AI İyileştirme Tamamlandı',
        'İyileştirilmiş versiyonu uygulamak ister misiniz?',
        [
          {
            text: 'İptal',
            style: 'cancel',
          },
          {
            text: 'Uygula',
            onPress: () => {
              setTitle(improved.improvedTitle);
              setContent(improved.improvedContent);
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Error improving note:', error);
      Alert.alert('Hata', error.response?.data?.message || 'Not iyileştirilemedi. Lütfen tekrar deneyin.');
    } finally {
      setAiImproving(false);
    }
  };

  const handleGenerateTags = async () => {
    if (!content || content.length < 20) {
      return;
    }

    // Extract keywords (simple: most common words > 4 chars)
    const words = content
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 4);

    const wordCount = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const sortedWords = Object.entries(wordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([word]) => word);

    if (sortedWords.length > 0 && noteId) {
      try {
        await notesApi.update(noteId, { tags: sortedWords });
        // Reload note to get updated tags
        await loadNote();
      } catch (error) {
        console.error('Error updating tags:', error);
      }
    }
  };

  const handleAddImage = async () => {
    setShowAttachMenu(false);
    const image = await pickImage();
    if (image) {
      const newAttachments = [...attachments, image];
      setAttachments(newAttachments);
      if (noteId) {
        await saveAttachments(newAttachments);
      }
    }
  };

  const handleTakePhoto = async () => {
    setShowAttachMenu(false);
    const photo = await pickCamera();
    if (photo) {
      const newAttachments = [...attachments, photo];
      setAttachments(newAttachments);
      if (noteId) {
        await saveAttachments(newAttachments);
      }
    }
  };

  const handleAddDocument = async () => {
    setShowAttachMenu(false);
    const doc = await pickDocument();
    if (doc) {
      const newAttachments = [...attachments, doc];
      setAttachments(newAttachments);
      if (noteId) {
        await saveAttachments(newAttachments);
      }
    }
  };

  const handleRemoveAttachment = async (id: string) => {
    const newAttachments = attachments.filter((a) => a.id !== id);
    setAttachments(newAttachments);
    if (noteId) {
      await saveAttachments(newAttachments);
    }
  };

  const showAttachmentOptions = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Photo', 'Choose from Gallery', 'Add Document', 'Draw'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) handleTakePhoto();
          if (buttonIndex === 2) handleAddImage();
          if (buttonIndex === 3) handleAddDocument();
          if (buttonIndex === 4) navigation.navigate('Drawing', { noteId });
        }
      );
    } else {
      setShowAttachMenu(true);
    }
  };

  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const charCount = content.length;

  const insertMarkdown = (type: 'bullet' | 'number' | 'checkbox' | 'heading' | 'bold' | 'italic') => {
    let insertion = '';
    switch (type) {
      case 'bullet':
        insertion = '\n- ';
        break;
      case 'number':
        insertion = '\n1. ';
        break;
      case 'checkbox':
        insertion = '\n- [ ] ';
        break;
      case 'heading':
        insertion = '\n## ';
        break;
      case 'bold':
        insertion = '**text**';
        break;
      case 'italic':
        insertion = '*text*';
        break;
    }
    setContent(content + insertion);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content
          title={noteId ? 'Edit Note' : 'New Note'}
          titleStyle={{ fontWeight: typography.weights.bold }}
        />
        <Appbar.Action
          icon="paperclip"
          onPress={showAttachmentOptions}
          iconColor={theme.colors.onSurface}
        />
        <Appbar.Action
          icon={isFavorite ? 'star' : 'star-outline'}
          onPress={toggleFavorite}
          iconColor={isFavorite ? '#FFD700' : theme.colors.onSurface}
        />
        <Menu
          visible={showMoreMenu}
          onDismiss={() => setShowMoreMenu(false)}
          anchor={
            <Appbar.Action
              icon="dots-vertical"
              onPress={() => setShowMoreMenu(true)}
              iconColor={theme.colors.onSurface}
            />
          }
        >
          <Menu.Item
            onPress={handleHideNote}
            title="Hide Note"
            leadingIcon="eye-off"
            disabled={!noteId}
          />
        </Menu>
        <Appbar.Action
          icon="check"
          onPress={handleSave}
          disabled={loading}
          iconColor={theme.colors.primary}
        />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title Input */}
        <TextInput
          placeholder="Untitled"
          value={title}
          onChangeText={setTitle}
          mode="flat"
          style={[styles.titleInput, { backgroundColor: 'transparent' }]}
          underlineStyle={{ height: 0 }}
          placeholderTextColor={theme.colors.outline}
          theme={{
            colors: {
              onSurfaceVariant: theme.colors.onSurface,
            },
          }}
        />

        {/* Markdown Toolbar */}
        <View style={[styles.markdownToolbar, { backgroundColor: theme.colors.surfaceVariant }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Pressable
              onPress={() => insertMarkdown('bullet')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>• List</Text>
            </Pressable>
            <Pressable
              onPress={() => insertMarkdown('number')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>1. Number</Text>
            </Pressable>
            <Pressable
              onPress={() => insertMarkdown('checkbox')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>☐ Task</Text>
            </Pressable>
            <Pressable
              onPress={() => insertMarkdown('heading')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>## Heading</Text>
            </Pressable>
            <Pressable
              onPress={() => insertMarkdown('bold')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>B</Text>
            </Pressable>
            <Pressable
              onPress={() => insertMarkdown('italic')}
              style={[styles.toolButton, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.toolButtonText, { color: theme.colors.onSurface }]}>I</Text>
            </Pressable>
          </ScrollView>
        </View>

        {/* Mode Switcher */}
        <SegmentedButtons
          value={editorMode}
          onValueChange={(value) => setEditorMode(value as 'edit' | 'preview')}
          buttons={[
            { value: 'edit', label: 'Edit', icon: 'pencil' },
            { value: 'preview', label: 'Preview', icon: 'eye' },
          ]}
          style={styles.modeSwitcher}
        />

        {/* Content Input or Preview */}
        {editorMode === 'edit' ? (
          <TextInput
            placeholder="Start writing... Use markdown for formatting"
            value={content}
            onChangeText={setContent}
            mode="flat"
            multiline
            style={[styles.contentInput, { backgroundColor: 'transparent' }]}
            underlineStyle={{ height: 0 }}
            placeholderTextColor={theme.colors.outline}
            theme={{
              colors: {
                onSurfaceVariant: theme.colors.onSurface,
              },
            }}
          />
        ) : (
          <View style={[styles.markdownPreview, { backgroundColor: theme.colors.surface }]}>
            <Markdown
              style={{
                body: { color: theme.colors.onSurface, fontSize: typography.sizes.base },
                heading1: { color: theme.colors.onSurface, fontWeight: typography.weights.bold },
                heading2: { color: theme.colors.onSurface, fontWeight: typography.weights.semibold },
                bullet_list: { color: theme.colors.onSurface },
                ordered_list: { color: theme.colors.onSurface },
                list_item: { color: theme.colors.onSurface },
                code_inline: { backgroundColor: theme.colors.surfaceVariant, color: theme.colors.primary },
                code_block: { backgroundColor: theme.colors.surfaceVariant, color: theme.colors.onSurface },
              }}
            >
              {content || '*No content to preview*'}
            </Markdown>
          </View>
        )}

        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <View style={styles.attachmentsContainer}>
            <Text style={[styles.attachmentsTitle, { color: theme.colors.onSurface }]}>
              Attachments ({attachments.length})
            </Text>
            <View style={styles.attachmentsList}>
              {attachments.map((attachment, index) => (
                <AttachmentPreview
                  key={attachment.id || `attachment-${index}`}
                  attachment={attachment}
                  onRemove={() => handleRemoveAttachment(attachment.id)}
                />
              ))}
            </View>
          </View>
        )}

        {/* AI Assistant */}
        <GradientCard style={styles.aiHintCard} elevation="sm">
          <View style={styles.aiHintHeader}>
            <View style={[styles.aiDot, { backgroundColor: theme.colors.primary }]} />
            <Text style={[styles.aiHintTitle, { color: theme.colors.onSurface }]}>
              AI Assistant
            </Text>
          </View>

          {showAISummary && aiSummary ? (
            <View style={[styles.summaryBox, { backgroundColor: theme.colors.primaryContainer }]}>
              <Text style={[styles.summaryLabel, { color: theme.colors.primary }]}>
                ✨ Summary
              </Text>
              <Text style={[styles.summaryText, { color: theme.colors.onSurface }]}>
                {aiSummary}
              </Text>
            </View>
          ) : (
            <Text style={[styles.aiHintText, { color: theme.colors.onSurfaceVariant }]}>
              Keep writing... AI will suggest tags, summaries, and connections automatically.
            </Text>
          )}

          {/* AI Action Buttons */}
          <View style={styles.aiActions}>
            <Pressable
              onPress={handleImproveNote}
              disabled={!noteId || aiImproving}
              style={({ pressed }) => [
                styles.aiActionButton,
                { backgroundColor: theme.colors.primaryContainer },
                (!noteId || aiImproving) && styles.aiActionDisabled,
                pressed && noteId && !aiImproving && styles.aiActionPressed,
              ]}
            >
              <Text style={[styles.aiActionText, { color: theme.colors.primary, fontWeight: typography.weights.bold }]}>
                {aiImproving ? '⏳ İyileştiriliyor...' : '🤖 İyileştir'}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSummarize}
              style={({ pressed }) => [
                styles.aiActionButton,
                { backgroundColor: theme.colors.surfaceVariant },
                pressed && styles.aiActionPressed,
              ]}
            >
              <Text style={[styles.aiActionText, { color: theme.colors.onSurfaceVariant }]}>
                ✨ Summarize
              </Text>
            </Pressable>
            <Pressable
              onPress={handleGenerateTags}
              disabled={!noteId}
              style={({ pressed }) => [
                styles.aiActionButton,
                { backgroundColor: theme.colors.surfaceVariant },
                !noteId && styles.aiActionDisabled,
                pressed && noteId && styles.aiActionPressed,
              ]}
            >
              <Text style={[styles.aiActionText, { color: theme.colors.onSurfaceVariant }]}>
                🏷️ Smart Tags
              </Text>
            </Pressable>
          </View>
        </GradientCard>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <Text style={[styles.statText, { color: theme.colors.outline }]}>
            {wordCount} words • {charCount} characters
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.outline },
          shadows.sm,
        ]}
      >
        <AIGlowButton
          label={loading ? 'Saving...' : 'Save Note'}
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          fullWidth
        />
      </View>

      {/* Attachment Menu (Android) */}
      {Platform.OS === 'android' && (
        <Menu
          visible={showAttachMenu}
          onDismiss={() => setShowAttachMenu(false)}
          anchor={{ x: 0, y: 0 }}
        >
          <Menu.Item onPress={handleTakePhoto} title="Take Photo" leadingIcon="camera" />
          <Menu.Item onPress={handleAddImage} title="Choose from Gallery" leadingIcon="image" />
          <Menu.Item onPress={handleAddDocument} title="Add Document" leadingIcon="file" />
          <Menu.Item onPress={() => {
            setShowAttachMenu(false);
            navigation.navigate('Drawing', { noteId });
          }} title="Draw" leadingIcon="draw" />
        </Menu>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  titleInput: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.md,
    paddingHorizontal: 0,
  },
  contentInput: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    minHeight: 300,
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  markdownToolbar: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  toolButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    marginHorizontal: spacing.xs,
  },
  toolButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  modeSwitcher: {
    marginBottom: spacing.md,
  },
  markdownPreview: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    minHeight: 300,
  },
  aiHintCard: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  aiHintHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  aiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  aiHintTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  aiHintText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  summaryBox: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  summaryLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  summaryText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  aiActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  aiActionButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  aiActionPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  aiActionDisabled: {
    opacity: 0.4,
  },
  aiActionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  attachmentsContainer: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  attachmentsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  attachmentsList: {
    gap: spacing.sm,
  },
  statsContainer: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  statText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    borderTopWidth: 1,
  },
});
