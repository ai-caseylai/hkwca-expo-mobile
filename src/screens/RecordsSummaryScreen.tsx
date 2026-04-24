import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View, Platform } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { fetchSubmissions, type Submission, type SubmissionCategory } from '../lib/submissions';
import type { AppMode, MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type Props = BottomTabScreenProps<MainTabParamList, 'Records'>;

type PeriodOption = { id: string; label: string };

const FISH_PERIODS: PeriodOption[] = [
  { id: 'before_drawdown', label: '降水前' },
  { id: 'after_basic_day1', label: '基本降水後第1天' },
  { id: 'after_drying_day1', label: '乾塘後第1天' },
  { id: 'after_basic_day7', label: '基本降水後第7天' },
  { id: 'after_drying_day7', label: '乾塘後第7天' },
];

const BIRD_PERIODS: PeriodOption[] = [
  { id: 'non_drawdown_drying', label: '非降水乾塘時' },
  { id: 'after_drying', label: '乾塘後' },
  { id: 'after_basic', label: '基本降水後' },
];

type PeriodStatus = {
  period: PeriodOption;
  hasUploaded: boolean;
  isApproved: boolean;
  submissions: Submission[];
};

export function RecordsSummaryScreen({ route }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { userPonds, signOut } = useAuth();

  const [mode, setMode] = useState<AppMode>('fish');
  const [isLoading, setIsLoading] = useState(true);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [selectedPondId, setSelectedPondId] = useState<string | null>(null);
  const [pondModalVisible, setPondModalVisible] = useState(false);

  const periods = useMemo(() => (mode === 'fish' ? FISH_PERIODS : BIRD_PERIODS), [mode]);
  const category: SubmissionCategory = mode === 'bird' ? '雀鳥相片' : '魚塘相片';

  // 选择第一个魚塘作为默认值
  useEffect(() => {
    if (userPonds.length > 0 && !selectedPondId) {
      setSelectedPondId(userPonds[0].id);
    }
  }, [userPonds, selectedPondId]);

  // 获取所有提交记录
  useEffect(() => {
    const load = async () => {
      if (!selectedPondId) return;
      
      setIsLoading(true);
      try {
        const data = await fetchSubmissions({ 
          category, 
          pondFilter: selectedPondId, 
          periodFilter: 'all' 
        });
        setAllSubmissions(data || []);
      } catch (e: unknown) {
        const errorMsg = e instanceof Error ? e.message : '請稍後再試';
        
        if (errorMsg.includes('登入憑證已過期') || errorMsg.includes('401')) {
          Alert.alert(
            '登入已過期',
            '您的登入憑證已過期，請重新登入',
            [
              {
                text: '重新登入',
                onPress: async () => {
                  await signOut();
                },
              },
            ],
            { cancelable: false }
          );
        } else {
          Alert.alert('載入失敗', errorMsg);
        }
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [category, selectedPondId, signOut]);

  // 计算每个阶段的状态
  const periodStatuses = useMemo<PeriodStatus[]>(() => {
    return periods.map((period) => {
      const submissions = allSubmissions.filter((s) => s.period === period.id);
      const hasUploaded = submissions.length > 0;
      const isApproved = submissions.length > 0 && submissions.every((s) => s.payment_status === 'approved');
      
      return {
        period,
        hasUploaded,
        isApproved,
        submissions,
      };
    });
  }, [periods, allSubmissions]);

  const selectedPond = useMemo(() => 
    userPonds.find((p) => p.id === selectedPondId), 
    [userPonds, selectedPondId]
  );

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  const viewPeriodSubmissions = (periodId: string) => {
    if (mode === 'fish') {
      navigation.navigate('FishGallery', { 
        pondId: selectedPondId || undefined,
        periodId: periodId 
      });
    } else {
      navigation.navigate('BirdGallery', { 
        pondId: selectedPondId || undefined,
        periodId: periodId 
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(0, 153, 153)" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: statusBarHeight + 16 }]}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>我的記錄</Text>
        </View>
      </View>

      {/* Tabs: 魚塘 / 雀鳥 */}
      <View style={styles.tabsContainer}>
        <Pressable 
          style={[styles.tab, mode === 'fish' && styles.tabActive]} 
          onPress={() => setMode('fish')}
        >
          <Text style={[styles.tabText, mode === 'fish' && styles.tabTextActive]}>魚塘</Text>
        </Pressable>
        <Pressable 
          style={[styles.tab, mode === 'bird' && styles.tabActive]} 
          onPress={() => setMode('bird')}
        >
          <Text style={[styles.tabText, mode === 'bird' && styles.tabTextActive]}>雀鳥</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        {/* 魚塘选择 */}
        <View style={styles.section}>
          <Pressable style={styles.pondSelector} onPress={() => setPondModalVisible(true)}>
            <Text style={styles.pondSelectorText}>
              {selectedPond?.pond_id || '請選擇魚塘'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#6B7280" />
          </Pressable>
        </View>

        {/* 类别标题 */}
        <View style={styles.section}>
          <Text style={styles.categoryTitle}>{category}</Text>
        </View>

        {/* 阶段时间范围 */}
        <View style={styles.section}>
          <Text style={styles.phaseInfo}>
            第一階段：(2025年3月至2026年2月)
          </Text>
        </View>

        {/* 阶段状态表格 */}
        <View style={styles.tableContainer}>
          {/* 表头 */}
          <View style={styles.tableHeader}>
            <View style={styles.tableHeaderCell1}>
              <Text style={styles.tableHeaderText}>降水工作{'\n'}階段相片</Text>
            </View>
            <View style={styles.tableHeaderCell2}>
              <Text style={styles.tableHeaderText}>上傳{'\n'}完成</Text>
            </View>
            <View style={styles.tableHeaderCell3}>
              <Text style={styles.tableHeaderText}>審核{'\n'}完成</Text>
            </View>
            <View style={styles.tableHeaderCell4}>
              <Text style={styles.tableHeaderText}>檢視</Text>
            </View>
          </View>

          {/* 表格内容 */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator />
            </View>
          ) : (
            periodStatuses.map((status, index) => (
              <View key={status.period.id}>
                <View style={styles.tableRow}>
                  <View style={styles.tableCell1}>
                    <Text style={styles.tableCellText}>{status.period.label}</Text>
                  </View>
                  <View style={styles.tableCell2}>
                    {status.hasUploaded ? (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      </View>
                    ) : (
                      <View style={styles.emptyCircle} />
                    )}
                  </View>
                  <View style={styles.tableCell3}>
                    {status.isApproved ? (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                      </View>
                    ) : (
                      <View style={styles.emptyCircle} />
                    )}
                  </View>
                  <View style={styles.tableCell4}>
                    <Pressable 
                      style={styles.viewButton}
                      onPress={() => viewPeriodSubmissions(status.period.id)}
                    >
                      <Ionicons name="search" size={20} color="#065F46" />
                    </Pressable>
                  </View>
                </View>
                {/* 水平分隔线 */}
                {index < periodStatuses.length - 1 && (
                  <View style={styles.horizontalDivider} />
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* 魚塘选择 Modal */}
      <Modal visible={pondModalVisible} animationType="slide" onRequestClose={() => setPondModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>選擇魚塘</Text>
            <Pressable onPress={() => setPondModalVisible(false)}>
              <Text style={styles.modalClose}>關閉</Text>
            </Pressable>
          </View>

          <FlatList
            data={userPonds}
            keyExtractor={(p) => p.id}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            renderItem={({ item }) => {
              const active = item.id === selectedPondId;
              return (
                <Pressable
                  style={[styles.modalItem, active && styles.modalItemActive]}
                  onPress={() => {
                    setSelectedPondId(item.id);
                    setPondModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalItemText, active && styles.modalItemTextActive]}>
                    {item.pond_id}
                  </Text>
                  {active && <Ionicons name="checkmark" size={20} color="#059669" />}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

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

  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: 'rgba(0, 153, 153, 1)',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActive: {
    color: 'rgba(0, 153, 153, 1)',
    fontWeight: '700',
  },

  content: {
    flex: 1,
  },

  section: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  pondSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  pondSelectorText: {
    fontSize: 16,
    color: '#111827',
  },

  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },

  phaseInfo: {
    fontSize: 14,
    color: '#6B7280',
  },

  tableContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 2,
    borderBottomColor: '#D1D5DB',
    position: 'relative',
  },
  tableHeaderCell1: {
    flex: 2,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableHeaderCell2: {
    flex: 1,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableHeaderCell3: {
    flex: 1,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableHeaderCell4: {
    width: 60,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },

  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    minHeight: 48,
  },
  tableCell1: {
    flex: 2,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableCell2: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableCell3: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#D1D5DB',
  },
  tableCell4: {
    width: 60,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableCellText: {
    fontSize: 14,
    color: '#111827',
  },

  horizontalDivider: {
    height: 1,
    backgroundColor: '#D1D5DB',
    width: '100%',
  },

  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D1D5DB',
  },

  viewButton: {
    padding: 4,
  },

  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },

  // Modal styles
  modalContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  modalClose: { fontSize: 16, color: '#059669', fontWeight: '600' },
  sep: { height: 1, backgroundColor: '#E5E7EB' },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  modalItemActive: { backgroundColor: '#F0FDF4' },
  modalItemText: { fontSize: 16, color: '#111827' },
  modalItemTextActive: { color: '#059669', fontWeight: '600' },
});
