import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Text, Animated, Image } from 'react-native';
import { Appbar, useTheme, ActivityIndicator } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAppTheme } from '@/presentation/theme/themeContext';
import { themeList, type ThemeType } from '@/presentation/theme/themes';
import { spacing, typography, borderRadius, shadows } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';

function ThemeCard({ themeOption, isActive, onSelect }: {
  themeOption: typeof themeList[0];
  isActive: boolean;
  onSelect: () => void;
}) {
  const theme = useTheme();
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.themeCard,
        isActive && styles.themeCardActive,
        pressed && styles.themeCardPressed,
      ]}
    >
      <GradientCard
        style={[
          styles.themeCardInner,
          isActive && [styles.themeCardActiveInner, shadows.glow],
        ]}
        elevation={isActive ? 'lg' : 'md'}
      >
        {/* Image + Gradient Overlay */}
        <View style={styles.gradientPreview}>
          {/* Background Image */}
          {themeOption.illustration.imageUrl && (
            <>
              <Image
                source={{ uri: themeOption.illustration.imageUrl }}
                style={styles.themeImage}
                onLoad={() => setImageLoaded(true)}
              />
              {!imageLoaded && (
                <View style={styles.imageLoader}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                </View>
              )}
            </>
          )}

          {/* Gradient Overlay */}
          <LinearGradient
            colors={[...themeOption.gradient, `${themeOption.gradient[1]}E6`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientOverlay}
          >
            {/* Emoji & Active Check */}
            <View style={styles.overlayContent}>
              <Text style={styles.themeEmoji}>{themeOption.illustration.emoji}</Text>
              {isActive && (
                <View style={styles.activeCheck}>
                  <Text style={styles.checkmark}>✓</Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Theme Info */}
        <View style={styles.themeInfo}>
          <Text style={[styles.themeName, { color: theme.colors.onSurface }]}>
            {themeOption.name}
          </Text>
          <Text style={[styles.themeDesc, { color: theme.colors.onSurfaceVariant }]}>
            {themeOption.description}
          </Text>
        </View>
      </GradientCard>
    </Pressable>
  );
}

export default function ThemeSelectorScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const { currentTheme, setTheme } = useAppTheme();

  const handleSelectTheme = (themeType: ThemeType) => {
    setTheme(themeType);
    setTimeout(() => navigation.goBack(), 300);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Choose Theme" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          Personalize Your Experience
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
          Select a theme that matches your style
        </Text>

        <View style={styles.themesGrid}>
          {themeList.map((themeOption) => (
            <ThemeCard
              key={themeOption.id}
              themeOption={themeOption}
              isActive={currentTheme.id === themeOption.id}
              onSelect={() => handleSelectTheme(themeOption.id)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
    marginBottom: spacing.xxxl,
  },
  themesGrid: {
    gap: spacing.lg,
  },
  themeCard: {
    marginBottom: spacing.md,
  },
  themeCardActive: {
    transform: [{ scale: 1.02 }],
  },
  themeCardPressed: {
    opacity: 0.8,
  },
  themeCardInner: {
    padding: 0,
    overflow: 'hidden',
  },
  themeCardActiveInner: {
    borderWidth: 3,
    borderColor: '#8B5CF6',
  },
  gradientPreview: {
    height: 160,
    position: 'relative',
    overflow: 'hidden',
  },
  themeImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  imageLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.85,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayContent: {
    alignItems: 'center',
    gap: spacing.md,
  },
  themeEmoji: {
    fontSize: 48,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  activeCheck: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  checkmark: {
    fontSize: 28,
    color: '#10B981',
    fontWeight: typography.weights.bold,
  },
  themeInfo: {
    padding: spacing.lg,
  },
  themeName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  themeDesc: {
    fontSize: typography.sizes.sm,
  },
});
