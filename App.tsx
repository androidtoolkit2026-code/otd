import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableFreeze, enableScreens } from 'react-native-screens';

import { RootNavigator } from './src/navigation/RootNavigator';
import { colors } from './src/theme/colors';

enableScreens(true);
enableFreeze(true);

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default App;
