import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { TextInput, useTheme } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { authApi } from '@/data/api/authApi';
import { saveToken, saveUser } from '@/data/storage/tokenStorage';
import { syncLocalPIN } from '@/data/storage/pinStorage';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import { spacing, typography, borderRadius } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { AIGlowButton } from '@/presentation/components/AIGlowButton';
import { useAppTheme } from '@/presentation/theme/themeContext';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

export default function LoginScreen() {
  const theme = useTheme();
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { currentTheme } = useAppTheme();
  const isDark = theme.dark;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }

    console.log('🔐 Login attempt:', email);
    setLoading(true);
    setError('');

    try {
      console.log('🔐 LoginScreen: Calling authApi.login...');
      const response = await authApi.login({ email, password });

      console.log('✅ LoginScreen: Login successful, saving token...');
      console.log('Token received:', response.token ? 'Yes' : 'No');

      if (response.token) {
        await saveToken(response.token);
      }
      await saveUser(response.user);
      console.log('💾 LoginScreen: User saved, resetting navigation');

      if (response.user.hiddenNotesPin) {
        console.log('🔒 LoginScreen: Syncing hidden notes PIN');
        await syncLocalPIN(response.user.hiddenNotesPin);
      }

      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    } catch (err: any) {
      console.error('❌ LoginScreen: Catch block error:', err);
      if (err.response) {
        console.error('❌ LoginScreen: Server Error Data:', err.response.data);
        console.error('❌ LoginScreen: Server Status:', err.response.status);
      } else if (err.request) {
        console.error('❌ LoginScreen: No Response (Network/Timeout):', err.request);
      }

      const errorMessage = err.response?.data?.error || err.message || 'Login failed';
      setError(errorMessage);
    } finally {
      console.log('🏁 LoginScreen: Finally block (loading false)');
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.logo, { color: theme.colors.primary }]}>Noticet</Text>
            <View style={styles.aiIndicator}>
              <View style={[styles.aiDot, { backgroundColor: theme.colors.primary }]} />
              <Text style={[styles.aiText, { color: theme.colors.onSurfaceVariant }]}>
                AI-Powered
              </Text>
            </View>
            <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
              Welcome back! Sign in to continue
            </Text>
          </View>

          {/* Form Card */}
          <GradientCard style={styles.formCard} elevation="lg">
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              outlineStyle={{ borderRadius: borderRadius.lg }}
              left={<TextInput.Icon icon="email-outline" />}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry
              style={styles.input}
              outlineStyle={{ borderRadius: borderRadius.lg }}
              left={<TextInput.Icon icon="lock-outline" />}
            />

            {error ? (
              <View style={[styles.errorContainer, { backgroundColor: theme.colors.errorContainer }]}>
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <AIGlowButton
              label="Sign In"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              fullWidth
            />

            <AIGlowButton
              label="Don't have an account? Register"
              onPress={() => navigation.navigate('Register')}
              variant="outline"
              fullWidth
            />
          </GradientCard>

          {/* Footer */}
          <Text style={[styles.footer, { color: theme.colors.onSurfaceVariant }]}>
            Your notes, secured and intelligent
          </Text>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  logo: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.sm,
  },
  aiIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  aiDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  aiText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    textAlign: 'center',
  },
  formCard: {
    marginBottom: spacing.xl,
  },
  input: {
    marginBottom: spacing.md,
  },
  errorContainer: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  footer: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
});
