import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { logoutUser } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(() => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setIsLoggingOut(true);

          try {
            await logoutUser();
            navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
          } finally {
            setIsLoggingOut(false);
          }
        },
      },
    ]);
  }, [navigation]);

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <View style={styles.panel}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <PrimaryButton
            label="Edit Profile"
            onPress={() => navigation.navigate('Profile')}
            variant="ghost"
          />
          <PrimaryButton
            label="View Matches"
            onPress={() => navigation.navigate('Matches')}
            variant="ghost"
          />
          <PrimaryButton
            label="Back to Swipe"
            onPress={() => navigation.navigate('Swipe')}
            variant="ghost"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session</Text>

          <PrimaryButton
            label={isLoggingOut ? 'Logging out...' : 'Logout'}
            onPress={handleLogout}
            disabled={isLoggingOut}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  panel: {
    backgroundColor: '#FFFFFFEC',
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.xl,
    maxWidth: 420,
    padding: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 6,
    width: '100%',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
});
