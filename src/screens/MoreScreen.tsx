import React, { useMemo, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, View, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import type { RootStackParamList } from '../navigation/AppNavigator';

type MenuItem = {
  label: string;
  onPress: () => void;
};

export function MoreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, userPonds, signOut } = useAuth();
  const [pondsOpen, setPondsOpen] = useState(false);

  const menuItems: MenuItem[] = useMemo(
    () => [
      {
        label: '用戶使用說明書',
        onPress: () => Alert.alert('提示', '手機版暫未內建離線文檔，可先查看 Web 版文件。'),
      },
      {
        label: '開發文件',
        onPress: () => Alert.alert('提示', '手機版暫未內建離線文檔，可先查看 Web 版文件。'),
      },
      {
        label: '香港濕地保育協會',
        onPress: () => {
          void Linking.openURL('https://www.hkwca.org.hk/');
        },
      },
    ],
    []
  );

  const onSignOut = async () => {
    Alert.alert('登出', '確定要登出嗎？', [
      { text: '取消', style: 'cancel' },
      {
        text: '登出',
        style: 'destructive',
        onPress: () => {
          void signOut();
        },
      },
    ]);
  };

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24, paddingTop: 0 }}>
      <View style={[styles.header, { paddingTop: statusBarHeight + 16 }]}>
        <Pressable 
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main', { screen: 'Home' });
            }
          }} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>更多</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>帳戶資料</Text>

        <View style={styles.kvRow}>
          <Text style={styles.kvKey}>用戶編號</Text>
          <Text style={styles.kvVal}>{user?.owner_id || '未設定'}</Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.kvKey}>用戶名稱</Text>
          <Text style={styles.kvVal}>{user?.name || '未設定'}</Text>
        </View>

        {userPonds.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <Pressable style={styles.collapseHeader} onPress={() => setPondsOpen((v) => !v)}>
              <Text style={styles.collapseTitle}>我的魚塘（{userPonds.length}）</Text>
              <Text style={styles.collapseArrow}>{pondsOpen ? '收起' : '展開'}</Text>
            </Pressable>

            {pondsOpen ? (
              <View style={styles.pondWrap}>
                {userPonds.map((p) => (
                  <View key={p.id} style={styles.pondChip}>
                    <Text style={styles.pondChipText}>{p.pond_id}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={{ marginTop: 12, gap: 10, paddingHorizontal: 16 }}>
        {menuItems.map((item) => (
          <Pressable key={item.label} style={styles.menuItem} onPress={item.onPress}>
            <Text style={styles.menuText}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: 16, paddingHorizontal: 16 }}>
        <Pressable style={styles.signOutBtn} onPress={onSignOut}>
          <Text style={styles.signOutText}>登出</Text>
        </Pressable>
      </View>
    </ScrollView>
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
  backButton: {
    position: 'absolute',
    left: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    marginTop: 30,
    zIndex: 1,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 24,
  },

  card: {
    marginTop: 12,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 14,
  },
  cardTitle: { fontSize: 14, fontWeight: '900', color: '#111827', marginBottom: 10 },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  kvKey: { color: '#6b7280' },
  kvVal: { color: '#111827', fontWeight: '900', maxWidth: '65%', textAlign: 'right' },

  collapseHeader: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  collapseTitle: { color: '#6b7280', fontSize: 12, fontWeight: '900' },
  collapseArrow: { color: '#111827', fontWeight: '900' },

  pondWrap: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pondChip: { backgroundColor: '#34D399', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  pondChipText: { color: '#065F46', fontWeight: '900', fontSize: 12 },

  menuItem: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuText: { fontWeight: '900', color: '#111827' },
  menuArrow: { color: '#9CA3AF', fontSize: 18, fontWeight: '900' },

  signOutBtn: { backgroundColor: '#EF4444', borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
  signOutText: { color: '#fff', fontSize: 16, fontWeight: '900' },
});
