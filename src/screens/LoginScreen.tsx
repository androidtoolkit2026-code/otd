import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { loginUser, getProfile } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter username and password');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await loginUser({ username: username.trim(), password });
      const profile = await getProfile();
      const hasLocation =
        profile.location &&
        profile.location.coordinates &&
        (profile.location.coordinates[0] !== 0 || profile.location.coordinates[1] !== 0);
      navigation.reset({ index: 0, routes: [{ name: hasLocation ? 'Swipe' : 'Location' }] });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}>
        <ScreenBackdrop />
        <View style={styles.content}>
        <Text style={styles.title}>Login</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            autoCapitalize="none"
            placeholder="Enter username"
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            editable={!isLoading}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            secureTextEntry
            placeholder="Enter password"
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            editable={!isLoading}
          />
        </View>

        <View style={styles.actions}>
          {isLoading ? (
            <ActivityIndicator color={colors.accentDeep} size="small" />
          ) : (
            <PrimaryButton label="Login" onPress={handleLogin} />
          )}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    position: 'relative',
  },
  content: {
    alignItems: 'stretch',
    backgroundColor: '#FFFFFFEF',
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.md,
    maxWidth: 360,
    padding: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    width: '100%',
  },
  title: {
    textAlign: 'center',
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.textPrimary,
    fontSize: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  actions: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    width: '100%',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});