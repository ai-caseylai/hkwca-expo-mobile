import React, { useEffect } from 'react';
import { ActivityIndicator, View, Pressable, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Location from 'expo-location';

import { useAuth } from '../contexts/AuthContext';
import { SplashScreen } from '../screens/SplashScreen';
import { GallerySelectionScreen } from '../screens/GallerySelectionScreen';
import { FishGalleryScreen } from '../screens/FishGalleryScreen';
import { BirdGalleryScreen } from '../screens/BirdGalleryScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { MapPickerScreen } from '../screens/MapPickerScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { RecordsSummaryScreen } from '../screens/RecordsSummaryScreen';
import { FishRecordsScreen } from '../screens/FishRecordsScreen';
import { BirdRecordsScreen } from '../screens/BirdRecordsScreen';
import { SubmissionDetailScreen } from '../screens/SubmissionDetailScreen';
import { SubmitScreen } from '../screens/SubmitScreen';
import { FishSubmitScreen } from '../screens/FishSubmitScreen';
import { BirdSubmitScreen } from '../screens/BirdSubmitScreen';

export type PickedLocation = {
  latitude: number;
  longitude: number;
};

export type AppMode = 'fish' | 'bird';

export type MainTabParamList = {
  Home: { pickedLocation?: PickedLocation } | undefined;
  Gallery: undefined;
  Submit: undefined;
  Records: undefined;
  More: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  FishSubmit:
    | {
        type?: AppMode;
        pondId?: string;
        pondName?: string;
        period?: string;
        pickedLocation?: PickedLocation;
      }
    | undefined;
  BirdSubmit:
    | {
        type?: AppMode;
        pondId?: string;
        pondName?: string;
        period?: string;
        pickedLocation?: PickedLocation;
      }
    | undefined;
  FishRecords: undefined;
  BirdRecords: undefined;
  FishGallery: { pondId?: string; periodId?: string } | undefined;
  BirdGallery: { pondId?: string; periodId?: string } | undefined;
  MapPicker: { initial?: PickedLocation; returnTo: keyof MainTabParamList | 'BirdSubmit' | 'FishSubmit' };
  SubmissionDetail: { id?: string; batchId?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function LoadingSplash() {
  return (
    <View style={splashStyles.container}>
      <Image
        source={require('../../assets/App loading page_3 second.jpg')}
        style={splashStyles.logo}
        resizeMode="contain"
      />
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5BC0BE',
  },
  logo: {
    width: '80%',
    height: '80%',
    maxWidth: 400,
    maxHeight: 600,
  },
});

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: 'rgba(0, 153, 153, 1)',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: { fontWeight: '800', fontSize: 12 },
        tabBarStyle: {
          position: 'absolute',
          bottom: 40, // 距离底部 40px，相当于向上移动 40px (原 20px + 20px)
          left: 0,
          right: 0,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          height: 60, // 标准高度
          paddingTop: 35, // 分隔線上移 20px (原 15px + 20px)
          paddingBottom: 5, // 底部留白
          elevation: 0, // 移除 Android 陰影
          shadowOpacity: 0, // 移除 iOS 陰影
        },
        tabBarItemStyle: {
          paddingTop: 0,
          marginTop: -30, // 图标向上移动 30px (原 20px + 10px)
        },
        tabBarIcon: ({ color, size, focused }) => {
          const name = (() => {
            switch (route.name) {
              case 'Home':
                return focused ? 'home' : 'home-outline';
              case 'Gallery':
                return focused ? 'images' : 'images-outline';
              case 'Submit':
                return focused ? 'camera' : 'camera-outline';
              case 'Records':
                return focused ? 'document-text' : 'document-text-outline';
              case 'More':
                return focused ? 'menu' : 'menu-outline';
              default:
                return focused ? 'ellipse' : 'ellipse-outline';
            }
          })();

          return <Ionicons name={name as any} size={size ?? 22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: '首頁' }} />
      <Tab.Screen name="Gallery" component={GallerySelectionScreen} options={{ title: '相簿' }} />
      <Tab.Screen name="Submit" component={SubmitScreen} options={{ title: '提交' }} />
      <Tab.Screen name="Records" component={RecordsSummaryScreen} options={{ title: '我的記錄' }} />
      <Tab.Screen name="More" component={MoreScreen} options={{ title: '更多' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const [showSplash, setShowSplash] = React.useState(true);

  const handleSplashFinish = React.useCallback(() => {
    setShowSplash(false);
  }, []);

  // 如果顯示啟動畫面，則顯示全屏啟動畫面
  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // Splash 後總是顯示主頁，不需要登錄
  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Auth" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="FishSubmit" component={FishSubmitScreen} options={{ headerShown: false }} />
      <Stack.Screen name="BirdSubmit" component={BirdSubmitScreen} options={{ headerShown: false }} />
      <Stack.Screen name="FishRecords" component={FishRecordsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="BirdRecords" component={BirdRecordsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="FishGallery" component={FishGalleryScreen} options={{ headerShown: false }} />
      <Stack.Screen name="BirdGallery" component={BirdGalleryScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MapPicker" component={MapPickerScreen} options={{ title: '選擇位置' }} />
      <Stack.Screen name="SubmissionDetail" component={SubmissionDetailScreen} options={{ title: '提交詳情' }} />
    </Stack.Navigator>
  );
}
