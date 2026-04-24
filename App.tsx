import 'react-native-gesture-handler';

import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

import { AuthProvider } from './src/contexts/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    const setupNavigationBar = async () => {
      if (Platform.OS === 'android') {
        try {
          // 嘗試設置 Navigation Bar
          // 使用半透明的白色代替完全透明
          await NavigationBar.setBackgroundColorAsync('#FFFFFF');
          await NavigationBar.setButtonStyleAsync('dark');
          await NavigationBar.setVisibilityAsync('visible');
        } catch (error) {
          console.log('Navigation Bar setup error:', error);
        }
      }
    };
    
    setupNavigationBar();
  }, []);

  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
        <StatusBar 
          style="dark" 
          backgroundColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
          translucent={false}
        />
      </NavigationContainer>
    </AuthProvider>
  );
}
