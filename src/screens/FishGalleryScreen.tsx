import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Modal, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View, Platform } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import { fetchSubmissions, softDeleteSubmission, type Submission, type SubmissionCategory } from '../lib/submissions';
import type { AppMode, MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'FishGallery'>;

type PeriodOption = { id: string; label: string };

const FISH_PERIODS: PeriodOption[] = [
  { id: 'before_drawdown', label: '降水前' },
  { id: 'after_basic_day1', label: '基本降水後第1天' },
  { id: 'after_drying_day1', label: '乾塘後第1天' },
  { id: 'after_basic_day7', label: '基本降水後第7天' },
  { id: 'after_drying_day7', label: '乾塘後第7天' },
];

function fmtDate(iso: string) {
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd}`;
}

function getPeriodLabel(periodId: string | null | undefined, periods: PeriodOption[]): string {
  if (!periodId) return '未指定';
  const period = periods.find((p) => p.id === periodId);
  return period ? period.label : periodId;
}

export function FishGalleryScreen({ route }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { userPonds, signOut } = useAuth();

  // 从 route 参数中获取初始筛选条件
  const initialPondId = route.params?.pondId || 'all';
  const initialPeriodId = route.params?.periodId || 'all';

  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Submission[]>([]);
  const [pondFilter, setPondFilter] = useState<string>(initialPondId);
  const [periodFilter, setPeriodFilter] = useState<string>(initialPeriodId);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pondModalVisible, setPondModalVisible] = useState(false);
  const [periodModalVisible, setPeriodModalVisible] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);

  const periods = FISH_PERIODS;
  const category: SubmissionCategory = '魚塘相片';

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        let data = await fetchSubmissions({ category, pondFilter, periodFilter });
        
        // 應用日期篩選（客戶端過濾）
        if (data && (startDate || endDate)) {
          data = data.filter(item => {
            const itemDate = new Date(item.submission_timestamp);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            
            if (start && end) {
              return itemDate >= start && itemDate <= new Date(end.getTime() + 24 * 60 * 60 * 1000 - 1);
            } else if (start) {
              return itemDate >= start;
            } else if (end) {
              return itemDate <= new Date(end.getTime() + 24 * 60 * 60 * 1000 - 1);
            }
            return true;
          });
        }
        
        setItems(data || []);
      } catch (e: unknown) {
        const errorMsg = e instanceof Error ? e.message : '請稍後再試';
        
        // 如果是 JWT 过期，提示重新登录
        if (errorMsg.includes('登入憑證已過期') || errorMsg.includes('401')) {
          Alert.alert(
            '登入已過期',
            '您的登入憑證已過期，請重新登入',
            [
              {
                text: '重新登入',
                onPress: async () => {
                  await signOut();
                  // AuthContext 会自动导航到登录页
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
  }, [category, pondFilter, periodFilter, startDate, endDate, signOut]);

  const openDetail = (s: Submission) => {
    navigation.navigate('SubmissionDetail', { id: s.batch_id ? undefined : s.id, batchId: s.batch_id || undefined });
  };

  const confirmDelete = (s: Submission) => {
    Alert.alert('確認刪除', '確定要刪除這張照片嗎？此操作無法復原。', [
      { text: '取消', style: 'cancel' },
      {
        text: '刪除',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await softDeleteSubmission(s.id);
              setItems((prev) => prev.filter((x) => x.id !== s.id));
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
                Alert.alert('刪除失敗', errorMsg);
              }
            }
          })();
        },
      },
    ]);
  };

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingTop: statusBarHeight + 16 }]}>
        <Pressable 
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('Main', { screen: 'Gallery' });
            }
          }} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>魚類相簿</Text>
        </View>
      </View>

      <View style={styles.filters}>
        <Pressable style={styles.filterCard} onPress={() => setPondModalVisible(true)}>
          <Text style={styles.filterLabel}>魚塘</Text>
          <Text style={styles.filterValue}>
            {pondFilter === 'all' ? '所有魚塘' : userPonds.find((p) => p.id === pondFilter)?.pond_id || '已選擇'}
          </Text>
        </Pressable>
        <Pressable style={styles.filterCard} onPress={() => setPeriodModalVisible(true)}>
          <Text style={styles.filterLabel}>期別</Text>
          <Text style={styles.filterValue}>{periodFilter === 'all' ? '所有期別' : periods.find((p) => p.id === periodFilter)?.label || periodFilter}</Text>
        </Pressable>
        <Pressable style={styles.filterCard} onPress={() => setDateModalVisible(true)}>
          <Text style={styles.filterLabel}>📅 日期</Text>
          <Text style={styles.filterValue}>
            {!startDate && !endDate ? '所有日期' : 
             startDate && endDate ? `${startDate} ~ ${endDate}` :
             startDate ? `${startDate} 起` :
             `至 ${endDate}`}
          </Text>
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.empty}>尚無相片記錄</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => openDetail(item)}>
              <Image source={{ uri: item.file_url }} style={styles.thumb} />

              <View style={styles.cardBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle}>{item.ponds?.pond_id || '未指定魚塘'}</Text>
                  <StatusBadge status={item.payment_status} />
                </View>
                <Text style={styles.cardMeta}>{fmtDate(item.submission_timestamp)} · {getPeriodLabel(item.period, periods)}</Text>

                <View style={styles.rowBetween}>
                  <Text style={styles.cardMeta2}>{item.ponds?.name || ''}</Text>
                  <Pressable onPress={() => confirmDelete(item)} hitSlop={10}>
                    <Text style={styles.delete}>刪除</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}

      {/* 魚塘篩選 */}
      <Modal visible={pondModalVisible} animationType="slide" onRequestClose={() => setPondModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>選擇魚塘</Text>
            <Pressable onPress={() => setPondModalVisible(false)}>
              <Text style={styles.modalClose}>關閉</Text>
            </Pressable>
          </View>

          <FlatList
            data={[{ id: 'all', pond_id: 'all', name: '所有魚塘' } as any, ...userPonds]}
            keyExtractor={(p) => p.id}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            renderItem={({ item }) => {
              const active = (item.id === 'all' ? 'all' : item.id) === pondFilter;
              return (
                <Pressable
                  style={[styles.modalItem, active && styles.modalItemActive]}
                  onPress={() => {
                    setPondFilter(item.id === 'all' ? 'all' : item.id);
                    setPondModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalItemTitle, active && styles.modalItemTitleActive]}>
                    {item.id === 'all' ? '所有魚塘' : `${item.pond_id} · ${item.name}`}
                  </Text>
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>

      {/* 期別篩選 */}
      <Modal visible={periodModalVisible} animationType="slide" onRequestClose={() => setPeriodModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>選擇期別</Text>
            <Pressable onPress={() => setPeriodModalVisible(false)}>
              <Text style={styles.modalClose}>關閉</Text>
            </Pressable>
          </View>

          <FlatList
            data={[{ id: 'all', label: '所有期別' }, ...periods]}
            keyExtractor={(p) => p.id}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            renderItem={({ item }) => {
              const active = item.id === periodFilter;
              return (
                <Pressable
                  style={[styles.modalItem, active && styles.modalItemActive]}
                  onPress={() => {
                    setPeriodFilter(item.id);
                    setPeriodModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalItemTitle, active && styles.modalItemTitleActive]}>{item.label}</Text>
                  {item.id !== 'all' ? <Text style={[styles.modalItemMeta, active && styles.modalItemMetaActive]}>{item.id}</Text> : null}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>

      {/* 日期篩選 */}
      <Modal visible={dateModalVisible} animationType="slide" onRequestClose={() => setDateModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>選擇日期範圍</Text>
            <Pressable onPress={() => setDateModalVisible(false)}>
              <Text style={styles.modalClose}>關閉</Text>
            </Pressable>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
            {/* 開始日期 */}
            <View style={styles.dateInputSection}>
              <Text style={styles.dateLabel}>開始日期</Text>
              <View style={styles.dateInputContainer}>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={styles.dateInput}
                />
              </View>
            </View>

            {/* 結束日期 */}
            <View style={styles.dateInputSection}>
              <Text style={styles.dateLabel}>結束日期</Text>
              <View style={styles.dateInputContainer}>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={styles.dateInput}
                />
              </View>
            </View>

            {/* 操作按鈕 */}
            <View style={styles.dateButtonsContainer}>
              <Pressable
                style={[styles.dateButton, styles.clearButton]}
                onPress={() => {
                  setStartDate('');
                  setEndDate('');
                }}
              >
                <Text style={styles.clearButtonText}>清除篩選</Text>
              </Pressable>

              <Pressable
                style={[styles.dateButton, styles.confirmButton]}
                onPress={() => {
                  setDateModalVisible(false);
                }}
              >
                <Text style={styles.confirmButtonText}>確認</Text>
              </Pressable>
            </View>

            {/* 快速選擇 */}
            <View style={styles.quickSelectSection}>
              <Text style={styles.quickSelectTitle}>快速選擇</Text>
              <Pressable
                style={styles.quickSelectButton}
                onPress={() => {
                  const today = new Date();
                  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                  setStartDate(weekAgo.toISOString().split('T')[0]);
                  setEndDate(today.toISOString().split('T')[0]);
                }}
              >
                <Text style={styles.quickSelectText}>最近7天</Text>
              </Pressable>
              <Pressable
                style={styles.quickSelectButton}
                onPress={() => {
                  const today = new Date();
                  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                  setStartDate(monthAgo.toISOString().split('T')[0]);
                  setEndDate(today.toISOString().split('T')[0]);
                }}
              >
                <Text style={styles.quickSelectText}>最近30天</Text>
              </Pressable>
              <Pressable
                style={styles.quickSelectButton}
                onPress={() => {
                  const today = new Date();
                  const year = today.getFullYear();
                  const month = today.getMonth();
                  const firstDay = new Date(year, month, 1);
                  setStartDate(firstDay.toISOString().split('T')[0]);
                  setEndDate(today.toISOString().split('T')[0]);
                }}
              >
                <Text style={styles.quickSelectText}>本月</Text>
              </Pressable>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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

  segment: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    padding: 4,
    marginHorizontal: 16,
    marginTop: 10,
  },
  segmentBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 999 },
  segmentBtnActive: { backgroundColor: '#34D399' },
  segmentText: { fontWeight: '900', color: '#111827' },
  segmentTextActive: { color: '#065F46' },

  filters: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10 },
  filterCard: { flex: 1, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 14, padding: 12 },
  filterLabel: { color: '#6b7280', fontSize: 12 },
  filterValue: { marginTop: 6, fontSize: 14, fontWeight: '900', color: '#111827' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { color: '#6b7280' },

  card: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  thumb: { width: '100%', height: 200, backgroundColor: '#F3F4F6' },
  cardBody: { padding: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 15, fontWeight: '900', color: '#111827' },
  cardMeta: { marginTop: 6, color: '#6b7280', fontSize: 12 },
  cardMeta2: { marginTop: 10, color: '#374151', fontSize: 12 },
  delete: { color: '#EF4444', fontWeight: '900' },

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
  modalItemMeta: { marginTop: 6, color: '#6b7280', fontSize: 12 },
  modalItemMetaActive: { color: '#E5E7EB' },
  sep: { height: 1, backgroundColor: '#F3F4F6' },

  // 日期選擇樣式
  dateInputSection: {
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  dateInputContainer: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  dateInput: {
    width: '100%',
    padding: 12,
    fontSize: 16,
    borderWidth: 0,
    fontFamily: 'System',
  },
  dateButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  dateButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6B7280',
  },
  confirmButton: {
    backgroundColor: '#059669',
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  quickSelectSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  quickSelectTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  quickSelectButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 8,
  },
  quickSelectText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    textAlign: 'center',
  },
});
