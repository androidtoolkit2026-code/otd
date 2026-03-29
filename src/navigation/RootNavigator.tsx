import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ChatScreen } from '../screens/ChatScreen';
import { LocationScreen } from '../screens/LocationScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MatchesScreen } from '../screens/MatchesScreen';
import { ProfileCreationScreen } from '../screens/ProfileCreationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { SwipeScreen } from '../screens/SwipeScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { colors } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.background,
    border: colors.border,
    primary: colors.accent,
    text: colors.textPrimary,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          animation: 'slide_from_right',
          gestureEnabled: true,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTitleStyle: {
            color: colors.textPrimary,
            fontWeight: '700',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}>
        <Stack.Screen
          component={SplashScreen}
          name="Splash"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={WelcomeScreen}
          name="Welcome"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={LoginScreen}
          name="Login"
          options={{ title: 'Sign In' }}
        />
        <Stack.Screen
          component={ProfileCreationScreen}
          name="CreateProfile"
          options={{ title: 'Create Account' }}
        />
        <Stack.Screen
          component={LocationScreen}
          name="Location"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={SwipeScreen}
          name="Swipe"
          options={{ title: 'Discover', headerShown: false }}
        />
        <Stack.Screen
          component={MatchesScreen}
          name="Matches"
          options={{ title: 'Matches' }}
        />
        <Stack.Screen
          component={ChatScreen}
          name="Chat"
          options={({ route }) => ({ title: route.params.matchName })}
        />
        <Stack.Screen
          component={ProfileScreen}
          name="Profile"
          options={{ title: 'My Profile' }}
        />
        <Stack.Screen
          component={SettingsScreen}
          name="Settings"
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}