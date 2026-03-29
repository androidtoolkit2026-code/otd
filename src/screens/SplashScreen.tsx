import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getToken, getProfile } from '../services/apiService';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const token = await getToken();

        if (!token) {
          if (isMounted) {
            navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
          }
          return;
        }

        const profile = await getProfile();

        if (isMounted) {
          const hasLocation =
            profile.location &&
            profile.location.coordinates &&
            (profile.location.coordinates[0] !== 0 || profile.location.coordinates[1] !== 0);
          navigation.reset({ index: 0, routes: [{ name: hasLocation ? 'Swipe' : 'Location' }] });
        }
      } catch {
        if (isMounted) {
          navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [navigation]);

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <Text style={styles.title}>OTD</Text>
      <Text style={styles.subtitle}>One True Date</Text>
      <ActivityIndicator color={colors.accentDeep} size="large" style={styles.loader} />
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
  title: {
    color: colors.accentDeep,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 4,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    marginTop: spacing.xs,
  },
  loader: {
    marginTop: spacing.xl,
  },
});
