import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { TextInput, useTheme } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { authApi } from '@/data/api/authApi';
import { saveToken, saveUser } from '@/data/storage/tokenStorage';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '@/presentation/navigation/AppNavigator';
import { spacing, typography, borderRadius } from '@/presentation/theme/theme';
import { GradientCard } from '@/presentation/components/GradientCard';
import { AIGlowButton } from '@/presentation/components/AIGlowButton';
import { useAppTheme } from '@/presentation/theme/themeContext';

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;

export default function RegisterScreen() {
  const theme = useTheme();
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { currentTheme } = useAppTheme();
  const isDark = theme.dark;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authApi.register({ name, email, password });

      if (response.token) {
        await saveToken(response.token);
      }
      await saveUser(response.user);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Dashboard' }],
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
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
              Create your account
            </Text>
          </View>

          {/* Form Card */}
          <GradientCard style={styles.formCard} elevation="lg">
            <TextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
              outlineStyle={{ borderRadius: borderRadius.lg }}
              left={<TextInput.Icon icon="account-outline" />}
            />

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

            <Text style={[styles.hint, { color: theme.colors.onSurfaceVariant }]}>
              Password must be 8+ chars with 1 uppercase, 1 lowercase, 1 number
            </Text>

            {error ? (
              <View style={[styles.errorContainer, { backgroundColor: theme.colors.errorContainer }]}>
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <AIGlowButton
              label="Create Account"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              fullWidth
            />

            <AIGlowButton
              label="Already have an account? Sign In"
              onPress={() => navigation.navigate('Login')}
              variant="outline"
              fullWidth
            />
          </GradientCard>

          {/* Footer */}
          <Text style={[styles.footer, { color: theme.colors.onSurfaceVariant }]}>
            By signing up, you agree to our Terms and Privacy Policy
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
  hint: {
    fontSize: typography.sizes.xs,
    marginBottom: spacing.md,
    marginTop: -spacing.sm,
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
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
});
