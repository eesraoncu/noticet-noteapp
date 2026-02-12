import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { getTagColor, borderRadius, spacing, typography } from '../theme/theme';

interface SmartTagProps {
  label: string;
  index: number;
  small?: boolean;
}

export function SmartTag({ label, index, small = false }: SmartTagProps) {
  const theme = useTheme();
  const isDark = theme.dark;
  const tagColor = getTagColor(index, isDark);

  return (
    <View
      style={[
        styles.tag,
        {
          backgroundColor: tagColor.bg,
          borderColor: tagColor.border,
        },
        small && styles.tagSmall,
      ]}
    >
      <Text
        style={[
          styles.tagText,
          { color: tagColor.text },
          small && styles.tagTextSmall,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  tagSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  tagTextSmall: {
    fontSize: typography.sizes.xs,
  },
});
