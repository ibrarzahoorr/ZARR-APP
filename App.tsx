import React, {useEffect} from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ApolloProvider} from '@apollo/client/react';
import {shopifyClient} from './src/api/client';
import {useAuthStore} from './src/store/useAuthStore';
import {setupBackgroundHandler, linking} from './src/services';
import {useNotifications} from './src/hooks';
import AppNavigator from './src/navigation/AppNavigator';

// Set up background message handler at top level (outside component)
setupBackgroundHandler();

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const initialize = useAuthStore(state => state.initialize);

  useNotifications();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <SafeAreaProvider>
      <ApolloProvider client={shopifyClient}>
        <NavigationContainer linking={linking}>
          <StatusBar
            barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            backgroundColor={isDarkMode ? '#000000' : '#FFFFFF'}
          />
          <AppNavigator />
        </NavigationContainer>
      </ApolloProvider>
    </SafeAreaProvider>
  );
}

export default App;
