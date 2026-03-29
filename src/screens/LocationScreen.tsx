import React, { useState } from 'react';
import { Alert, PermissionsAndroid, Platform, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Geolocation from '@react-native-community/geolocation';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { updateLocation } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Location'>;

export function LocationScreen({ navigation }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'OTD needs access to your location to find people near you.',
          buttonPositive: 'Allow',
          buttonNegative: 'Deny',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const getCurrentPosition = (): Promise<{ latitude: number; longitude: number }> => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => reject(error),
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
      );
    });
  };

  const handleAllow = async () => {
    setIsLoading(true);

    try {
      const hasPermission = await requestLocationPermission();

      if (!hasPermission) {
        Alert.alert(
          'Permission Denied',
          'Location permission is needed to find people near you. You can enable it in Settings.',
        );
        setIsLoading(false);
        return;
      }

      const coords = await getCurrentPosition();
      await updateLocation(coords.latitude, coords.longitude);

      navigation.reset({ index: 0, routes: [{ name: 'Swipe' }] });
    } catch (err: any) {
      Alert.alert('Location Error', 'Could not get your location. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    navigation.reset({ index: 0, routes: [{ name: 'Swipe' }] });
  };

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <View style={styles.content}>
        <Text style={styles.title}>So, are you from{'\n'}around here?</Text>
        <Text style={styles.subtitle}>
          Set your location to see who's in your area or beyond. You won't be able to match with
          people otherwise.
        </Text>

        <View style={styles.iconContainer}>
          <View style={styles.iconCircleOuter}>
            <View style={styles.iconCircleInner}>
              <Text style={styles.pinIcon}>📍</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <PrimaryButton
          label={isLoading ? 'Getting location...' : 'Allow'}
          onPress={handleAllow}
          disabled={isLoading}
        />
        <PrimaryButton
          label="Skip for now"
          onPress={handleSkip}
          variant="ghost"
        />
        <Text style={styles.infoText}>
          Your location is used to show you nearby people. You can change this later in settings.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#FFFFFF',
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.xl,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingTop: spacing.xl,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 40,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: spacing.xl,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  iconCircleOuter: {
    alignItems: 'center',
    backgroundColor: '#F5F0F0',
    borderRadius: 120,
    height: 240,
    justifyContent: 'center',
    width: 240,
  },
  iconCircleInner: {
    alignItems: 'center',
    backgroundColor: '#EAE4E4',
    borderRadius: 60,
    height: 120,
    justifyContent: 'center',
    width: 120,
  },
  pinIcon: {
    fontSize: 48,
  },
  bottomSection: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  infoText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
