import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import type { RootStackParamList } from '../navigation/AppNavigator';

export function LoginScreen() {
  const { signIn, isLoading } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [ownerId, setOwnerId] = useState('');
  const [phone, setPhone] = useState('');

  const onSubmit = async () => {
    if (!ownerId.trim()) {
      Alert.alert('提示', '請輸入用戶編號');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('提示', '請輸入密碼');
      return;
    }

    const { error } = await signIn(ownerId.trim(), phone);
    if (error) {
      Alert.alert('登入失敗', error.message || '請稍後再試');
    } else {
      // 登錄成功，返回主頁
      navigation.navigate('Main', { screen: 'Home' });
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  return (
    <ScrollView contentContainerStyle={[styles.container, { paddingTop: statusBarHeight + 20 }]}>
      {/* 返回按鈕 */}
      <Pressable style={styles.backButton} onPress={handleBack}>
        <Ionicons name="arrow-back" size={28} color="#059669" />
      </Pressable>

      {/* Logo 區域 */}
      <View style={styles.logoSection}>
        <Image source={require('../../assets/HKWCA_Logo_edited.jpg')} style={styles.logo} resizeMode="contain" />
      </View>

      {/* 登入卡片 */}
      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="用戶編號"
          placeholderTextColor="#9CA3AF"
          value={ownerId}
          onChangeText={(t) => setOwnerId(t.toUpperCase())}
          autoCapitalize="characters"
          autoCorrect={false}
        />

        <TextInput
          style={styles.input}
          placeholder="密碼"
          placeholderTextColor="#9CA3AF"
          value={phone}
          onChangeText={setPhone}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
        />

        <Pressable style={[styles.button, isLoading && styles.buttonDisabled]} onPress={onSubmit} disabled={isLoading}>
          <Text style={styles.buttonText}>{isLoading ? '登入中...' : '登入'}</Text>
        </Pressable>

        <View style={styles.noticeBox}>
          <Text style={styles.notice}>如有任何問題，請聯絡管理員。</Text>
        </View>
      </View>

      {/* 頁尾版本號 */}
      <View style={styles.footer}>
        <Text style={styles.version}>v0.22</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 40,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 20 : 40,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: -135,
    marginBottom: 25,
  },
  logo: {
    width: '90%',
    minHeight: 200,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 90,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 16,
    color: '#111827',
  },
  button: {
    backgroundColor: '#34D399',
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#065F46',
    fontSize: 16,
    fontWeight: '900',
  },
  noticeBox: {
    marginTop: 8,
  },
  notice: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  version: {
    fontSize: 14,
    fontWeight: '900',
    color: '#6B7280',
  },
});
