import React from 'react';
import { View, StyleSheet, Pressable, type ViewStyle } from 'react-native';
import { useTheme } from 'react-native-paper';
import { shadows, borderRadius, spacing } from '../theme/theme';

interface GradientCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  elevation?: 'sm' | 'md' | 'lg';
}

export function GradientCard({ children, onPress, style, elevation = 'md' }: GradientCardProps) {
  const theme = useTheme();

  const Component = onPress ? Pressable : View;

  return (
    <Component
      onPress={onPress}
      style={({ pressed }: any) => [
        styles.card,
        { backgroundColor: theme.colors.surface },
        shadows[elevation],
        onPress && pressed && styles.pressed,
        style,
      ]}
    >
      {children}
    </Component>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xxl,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});
