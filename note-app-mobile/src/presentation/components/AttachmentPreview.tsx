import React from 'react';
import { View, Image, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from 'react-native-paper';
import type { NoteAttachment } from '@/types';
import { spacing, typography, borderRadius } from '../theme/theme';
import { formatFileSize } from '@/utils/attachments';

interface AttachmentPreviewProps {
  attachment: NoteAttachment;
  onRemove?: () => void;
  compact?: boolean;
}

export function AttachmentPreview({ attachment, onRemove, compact = false }: AttachmentPreviewProps) {
  const theme = useTheme();

  if (attachment.type === 'image') {
    return (
      <View style={[styles.imageContainer, compact && styles.imageContainerCompact]}>
        <Image
          source={{ uri: attachment.uri }}
          style={[styles.image, compact && styles.imageCompact]}
          resizeMode="cover"
        />
        {onRemove && (
          <Pressable
            onPress={onRemove}
            style={[styles.removeButton, { backgroundColor: theme.colors.error }]}
          >
            <Text style={styles.removeText}>×</Text>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.docContainer,
        { backgroundColor: theme.colors.surfaceVariant },
        compact && styles.docContainerCompact,
      ]}
    >
      <View style={styles.docInfo}>
        <Text style={[styles.docIcon, { color: theme.colors.primary }]}>📄</Text>
        <View style={styles.docText}>
          <Text
            style={[styles.docName, { color: theme.colors.onSurface }]}
            numberOfLines={1}
          >
            {attachment.name}
          </Text>
          <Text style={[styles.docSize, { color: theme.colors.onSurfaceVariant }]}>
            {formatFileSize(attachment.size)}
          </Text>
        </View>
      </View>
      {onRemove && (
        <Pressable
          onPress={onRemove}
          style={[styles.removeButtonDoc, { backgroundColor: theme.colors.error }]}
        >
          <Text style={styles.removeText}>×</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  imageContainerCompact: {
    width: 80,
    height: 80,
    marginRight: spacing.sm,
    marginBottom: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageCompact: {
    width: 80,
    height: 80,
  },
  removeButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: typography.weights.bold,
  },
  docContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  docContainerCompact: {
    padding: spacing.sm,
    marginRight: spacing.sm,
    marginBottom: 0,
  },
  docInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  docIcon: {
    fontSize: 32,
    marginRight: spacing.sm,
  },
  docText: {
    flex: 1,
  },
  docName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    marginBottom: 2,
  },
  docSize: {
    fontSize: typography.sizes.xs,
  },
  removeButtonDoc: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
});
