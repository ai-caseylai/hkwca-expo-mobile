import React, { useState, useEffect } from 'react';
import { Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, Platform, Alert } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

import type { AppMode, MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../contexts/AuthContext';
import {
  FishPondSubmitIcon,
  BirdSubmitIcon,
  FishPondRecordsIcon,
  BirdRecordsIcon,
  FishPondGalleryIcon,
  BirdGalleryIcon,
} from '../components/CustomIcons';

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

export function HomeScreen({ route }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, isApproved } = useAuth();

  const [mode, setMode] = useState<AppMode>('fish');
  const [isConnected, setIsConnected] = useState<boolean>(true);

  // 檢測網絡狀態
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected ?? false);
    });

    // 初始化時檢查網絡狀態
    NetInfo.fetch().then(state => {
      setIsConnected(state.isConnected ?? false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleLoginPress = () => {
    navigation.navigate('Auth');
  };

  const checkLoginAndNavigate = (action: () => void, actionName: string) => {
    if (!isApproved) {
      Alert.alert(
        '需要登錄',
        `請先登錄才能使用${actionName}功能`,
        [
          { text: '取消', style: 'cancel' },
          { text: '去登錄', onPress: handleLoginPress },
        ]
      );
      return;
    }
    action();
  };

  const goSubmit = () => {
    navigation.navigate('Main', {
      screen: 'Submit',
      params: {
        type: mode,
      },
    });
  };

  const goGallery = (galleryMode: AppMode) => {
    if (galleryMode === 'fish') {
      navigation.navigate('FishGallery');
    } else {
      navigation.navigate('BirdGallery');
    }
  };

  const goRecords = (recordMode: AppMode) => {
    if (recordMode === 'fish') {
      navigation.navigate('FishRecords');
    } else {
      navigation.navigate('BirdRecords');
    }
  };

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* 頂部標題 */}
      <View style={[styles.header, { paddingTop: statusBarHeight + 16 }]}>
        <Text style={styles.appTitle}>主頁</Text>
        
        {/* 登錄按鈕 */}
        {!isApproved && (
          <Pressable style={styles.loginButton} onPress={handleLoginPress}>
            <Ionicons name="person-circle-outline" size={28} color="#FFFFFF" />
          </Pressable>
        )}
      </View>

      {/* 用戶信息區域 - 顯示在用戶標題下方 */}
      {isApproved && user && (
        <View style={styles.userProfileSection}>
          <View style={styles.userIconContainer}>
            <Ionicons name="person-circle" size={48} color="#009999" />
          </View>
          <Text style={styles.userProfileName}>{user.name || user.owner_id || '塘主'}</Text>
        </View>
      )}

      {/* 網絡警告橫幅 */}
      {!isConnected && (
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={20} color="#991B1B" />
          <Text style={styles.warningText}>未能連接網絡，請檢查上網</Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        {/* 主選單 - 3行2列 */}
        <View style={styles.menuGrid}>
          <View style={styles.menuRow}>
            <Pressable 
              style={styles.menuItem} 
              onPress={() => {
                checkLoginAndNavigate(() => {
                  setMode('fish');
                  navigation.navigate('FishSubmit', {
                    type: 'fish',
                  });
                }, '提交魚塘相片');
              }}
            >
              <FishPondSubmitIcon size={110} />
              <Text style={styles.menuLabel}>提交魚塘相片</Text>
            </Pressable>

            <Pressable 
              style={styles.menuItem} 
              onPress={() => {
                checkLoginAndNavigate(() => {
                  setMode('bird');
                  navigation.navigate('BirdSubmit', {
                    type: 'bird',
                  });
                }, '提交雀鳥相片');
              }}
            >
              <BirdSubmitIcon size={110} />
              <Text style={styles.menuLabel}>提交雀鳥相片</Text>
            </Pressable>
          </View>

          <View style={styles.menuRow}>
            <Pressable 
              style={styles.menuItem} 
              onPress={() => checkLoginAndNavigate(() => goRecords('fish'), '我的魚塘記錄')}
            >
              <FishPondRecordsIcon size={110} />
              <Text style={styles.menuLabel}>我的魚塘記錄</Text>
            </Pressable>

            <Pressable 
              style={styles.menuItem} 
              onPress={() => checkLoginAndNavigate(() => goRecords('bird'), '我的雀鳥記錄')}
            >
              <BirdRecordsIcon size={110} />
              <Text style={styles.menuLabel}>我的雀鳥記錄</Text>
            </Pressable>
          </View>

          <View style={styles.menuRow}>
            <Pressable 
              style={styles.menuItem} 
              onPress={() => checkLoginAndNavigate(() => goGallery('fish'), '魚塘相片庫')}
            >
              <FishPondGalleryIcon size={110} />
              <Text style={styles.menuLabel}>魚塘相片庫</Text>
            </Pressable>

            <Pressable 
              style={styles.menuItem} 
              onPress={() => checkLoginAndNavigate(() => goGallery('bird'), '雀鳥相片庫')}
            >
              <BirdGalleryIcon size={110} />
              <Text style={styles.menuLabel}>雀鳥相片庫</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  header: { 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12, 
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0, 153, 153, 1)',
    position: 'relative',
    minHeight: 24,
  },
  appTitle: { 
    fontSize: 24, 
    fontWeight: '900', 
    color: '#FFFFFF', 
    textAlign: 'center',
    lineHeight: 24,
    flex: 1,
  },
  loginButton: {
    position: 'absolute',
    right: 16,
    top: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 16 : 16,
    padding: 4,
  },
  userInfo: {
    position: 'absolute',
    right: 16,
    top: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 16 : 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 用戶信息區域（Header下方）
  userProfileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  userIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0FDFA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userProfileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },

  // 網絡警告橫幅
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  warningText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },

  menuGrid: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 120, // 增加底部 padding 以避开上移的 bottom tab (60 height + 40 bottom = 100px + 20px buffer)
    flexDirection: 'column',
    justifyContent: 'space-evenly', // 改为 space-evenly 使间距更均匀
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10, // 添加垂直间距
  },
  menuItem: {
    width: '48%',
    aspectRatio: 1,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  menuLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: '#065F46',
    textAlign: 'center',
    marginTop: 0,
  },

  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: { fontSize: 16, fontWeight: '900' },
  modalClose: { color: '#111827', fontWeight: '900' },

  modalItem: { paddingHorizontal: 16, paddingVertical: 12 },
  modalItemActive: { backgroundColor: '#34D399' },
  modalItemTitle: { fontSize: 15, fontWeight: '900', color: '#111827' },
  modalItemTitleActive: { color: '#065F46' },
  modalItemSub: { marginTop: 2, color: '#374151' },
  modalItemSubActive: { color: '#E5E7EB' },
  modalItemMeta: { marginTop: 6, color: '#6b7280', fontSize: 12 },

  sep: { height: 1, backgroundColor: '#F3F4F6' },
});
