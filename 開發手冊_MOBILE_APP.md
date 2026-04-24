# HKWCA 魚塘管理系統 - 移動應用程式開發手冊

**版本**: 1.0  
**最後更新**: 2026-01-22  
**技術棧**: React Native + Expo + TypeScript + Supabase

---

## 📋 目錄

1. [專案概述](#1-專案概述)
2. [開發環境設置](#2-開發環境設置)
3. [專案結構](#3-專案結構)
4. [核心技術](#4-核心技術)
5. [身份驗證系統](#5-身份驗證系統)
6. [導航架構](#6-導航架構)
7. [數據管理](#7-數據管理)
8. [相片上傳系統](#8-相片上傳系統)
9. [地圖功能](#9-地圖功能)
10. [UI 組件庫](#10-ui-組件庫)
11. [狀態管理](#11-狀態管理)
12. [API 集成](#12-api-集成)
13. [打包與發布](#13-打包與發布)
14. [測試](#14-測試)
15. [常見問題排查](#15-常見問題排查)
16. [最佳實踐](#16-最佳實踐)
17. [版本控制](#17-版本控制)
18. [維護指南](#18-維護指南)

---

## 1. 專案概述

### 1.1 專案簡介

HKWCA 移動應用程式是一個基於 React Native 和 Expo 的跨平台移動應用，專為香港濕地保育區的塘主設計。應用程式允許塘主提交魚塘和雀鳥相片，並追蹤提交記錄和審核狀態。

### 1.2 主要功能

- 🔐 **身份驗證**：基於 Owner ID 和電話號碼的登入系統
- 📸 **相片提交**：魚塘降水和雀鳥觀測相片提交
- 🗺️ **地圖選擇**：互動式地圖選擇魚塘位置
- 📊 **記錄追蹤**：查看提交記錄和審核狀態
- 🖼️ **相片庫**：瀏覽和篩選已提交的相片
- 📍 **GPS 定位**：記錄相片拍攝位置

### 1.3 技術規格

| 項目 | 技術/版本 |
|-----|----------|
| **框架** | React Native (via Expo) |
| **語言** | TypeScript |
| **UI 庫** | React Native Components + Custom Components |
| **導航** | React Navigation 6 |
| **狀態管理** | React Context API + React Hooks |
| **後端服務** | Supabase (PostgreSQL + Storage + Functions) |
| **地圖** | Leaflet.js (via WebView) |
| **圖標** | Expo Vector Icons (Ionicons) |
| **相機** | Expo Image Picker |
| **定位** | Expo Location |
| **網絡檢測** | @react-native-community/netinfo |
| **構建工具** | EAS Build |

### 1.4 專案統計

- **總檔案數**: ~30 個 TypeScript/TSX 檔案
- **程式碼行數**: ~10,000 行
- **頁面數量**: 13 個主要頁面
- **自定義組件**: 10+ 個
- **API 端點**: 5+ 個

---

## 2. 開發環境設置

### 2.1 系統要求

- **作業系統**: macOS, Windows, 或 Linux
- **Node.js**: v18.0.0 或以上
- **npm**: v9.0.0 或以上（或 pnpm, yarn）
- **Expo CLI**: 最新版本
- **Android Studio**: (可選，用於本地構建)
- **Xcode**: (可選，macOS only，用於 iOS 開發)

### 2.2 安裝步驟

#### 步驟 1: Clone 專案

```bash
git clone <repository-url>
cd hkwca-app-main/mobile
```

#### 步驟 2: 安裝依賴

```bash
npm install
# 或
pnpm install
# 或
yarn install
```

#### 步驟 3: 配置環境變數

創建 `.env` 檔案（如果需要）：

```bash
# Supabase 配置（通常在代碼中硬編碼）
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

⚠️ **注意**: 當前專案的 Supabase 配置在 `src/constants/supabase.ts` 中硬編碼。

#### 步驟 4: 啟動開發服務器

```bash
npm start
# 或
npx expo start
```

#### 步驟 5: 在設備上測試

**使用 Expo Go**:
1. 在手機上安裝 Expo Go 應用
2. 掃描終端中顯示的 QR Code
3. 應用會在 Expo Go 中打開

**使用 Android 模擬器**:
```bash
npm run android
# 或
npx expo start --android
```

**使用 iOS 模擬器** (macOS only):
```bash
npm run ios
# 或
npx expo start --ios
```

### 2.3 開發工具推薦

| 工具 | 用途 | 推薦度 |
|-----|------|-------|
| **Visual Studio Code** | 主要 IDE | ⭐⭐⭐⭐⭐ |
| **Expo Go** | 快速測試 | ⭐⭐⭐⭐⭐ |
| **React DevTools** | 調試 React 組件 | ⭐⭐⭐⭐ |
| **Flipper** | React Native 調試 | ⭐⭐⭐⭐ |
| **Postman** | API 測試 | ⭐⭐⭐⭐ |

### 2.4 VS Code 擴展推薦

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "msjsdiag.vscode-react-native",
    "expo.vscode-expo-tools"
  ]
}
```

---

## 3. 專案結構

### 3.1 目錄結構

```
mobile/
├── assets/                          # 靜態資源
│   ├── adaptive-icon.png           # Android 自適應圖標
│   ├── App_icon.png                # 應用程式圖標
│   ├── icon.png                    # iOS 圖標
│   ├── splash-icon.png             # 啟動畫面圖標
│   ├── App loading page_3 second.jpg  # 載入畫面圖片
│   └── *.png                       # 自定義圖標 (魚塘、雀鳥等)
├── src/
│   ├── components/                 # 可重用組件
│   │   ├── CustomIcons.tsx         # 自定義 SVG 圖標
│   │   └── StatusBadge.tsx         # 狀態徽章組件
│   ├── constants/                  # 常量配置
│   │   └── supabase.ts            # Supabase 配置
│   ├── contexts/                   # React Context
│   │   └── AuthContext.tsx        # 身份驗證上下文
│   ├── lib/                        # 工具函數和 API
│   │   ├── api.ts                 # 通用 API 函數
│   │   ├── authToken.ts           # Token 管理
│   │   └── submissions.ts         # 提交相關 API
│   ├── navigation/                 # 導航配置
│   │   └── AppNavigator.tsx       # 主導航器
│   └── screens/                    # 頁面組件
│       ├── SplashScreen.tsx       # 啟動畫面
│       ├── LoginScreen.tsx        # 登入頁面
│       ├── HomeScreen.tsx         # 主頁
│       ├── SubmitScreen.tsx       # 提交選擇頁面
│       ├── FishSubmitScreen.tsx   # 魚塘提交頁面
│       ├── BirdSubmitScreen.tsx   # 雀鳥提交頁面
│       ├── RecordsSummaryScreen.tsx    # 記錄總覽
│       ├── FishRecordsScreen.tsx       # 魚塘記錄
│       ├── BirdRecordsScreen.tsx       # 雀鳥記錄
│       ├── RecordsSelectionScreen.tsx  # 記錄選擇
│       ├── GallerySelectionScreen.tsx  # 相簿選擇
│       ├── FishGalleryScreen.tsx       # 魚塘相簿
│       ├── BirdGalleryScreen.tsx       # 雀鳥相簿
│       ├── MoreScreen.tsx              # 更多功能
│       ├── MapPickerScreen.tsx         # 地圖選擇器
│       └── SubmissionDetailScreen.tsx  # 提交詳情
├── app.json                        # Expo 配置
├── eas.json                        # EAS Build 配置
├── package.json                    # NPM 依賴
├── tsconfig.json                   # TypeScript 配置
├── babel.config.js                 # Babel 配置
└── index.ts                        # 入口檔案
```

### 3.2 檔案命名規範

| 類型 | 命名規範 | 範例 |
|-----|---------|------|
| **組件** | PascalCase | `CustomIcons.tsx` |
| **頁面** | PascalCase + Screen 後綴 | `HomeScreen.tsx` |
| **工具函數** | camelCase | `authToken.ts` |
| **常量** | camelCase 檔案, UPPER_CASE 變數 | `supabase.ts`, `SUPABASE_URL` |
| **Context** | PascalCase + Context 後綴 | `AuthContext.tsx` |

### 3.3 頁面對應

| 頁面檔案 | 路由名稱 | 用戶可見名稱 |
|---------|---------|-------------|
| `SplashScreen.tsx` | (初始) | 啟動畫面 |
| `LoginScreen.tsx` | Login | 登入 |
| `HomeScreen.tsx` | Home | 主頁 |
| `SubmitScreen.tsx` | Submit | 提交 |
| `FishSubmitScreen.tsx` | FishSubmit | 提交魚塘相片 |
| `BirdSubmitScreen.tsx` | BirdSubmit | 提交雀鳥相片 |
| `RecordsSummaryScreen.tsx` | Records | 我的記錄 |
| `FishRecordsScreen.tsx` | FishRecords | 魚類紀錄 |
| `BirdRecordsScreen.tsx` | BirdRecords | 雀鳥紀錄 |
| `FishGalleryScreen.tsx` | FishGallery | 魚類相簿 |
| `BirdGalleryScreen.tsx` | BirdGallery | 雀鳥相簿 |
| `MoreScreen.tsx` | More | 更多 |

---

## 4. 核心技術

### 4.1 React Native

#### 主要組件使用

```typescript
import {
  View,
  Text,
  Pressable,
  ScrollView,
  FlatList,
  Image,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
  StyleSheet,
  Dimensions,
} from 'react-native';
```

#### StyleSheet 最佳實踐

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 153, 153, 1)',
  },
  // 使用常量而非魔術數字
  spacing: {
    small: 8,
    medium: 16,
    large: 24,
  },
  // 響應式設計
  imageContainer: {
    width: Dimensions.get('window').width * 0.45,
    aspectRatio: 1,
  },
});
```

### 4.2 TypeScript

#### 類型定義

**主要類型**（位於各個檔案中）:

```typescript
// AuthContext.tsx
export type AppUser = {
  id: string;
  email?: string;
  owner_id: string;
  name: string;
  owner_uuid: string;
};

// submissions.ts
export type SubmissionCategory = '魚塘相片' | '雀鳥相片';

export type Submission = {
  id: string;
  pond_uuid: string;
  owner_uuid: string;
  category: SubmissionCategory;
  period: string;
  photo_urls: string[];
  photo_metadata?: any;
  payment_status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
};

// AppNavigator.tsx
export type AppMode = 'fish' | 'bird';

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList>;
  Login: undefined;
  FishSubmit: { type: AppMode };
  BirdSubmit: { type: AppMode };
  FishRecords: undefined;
  BirdRecords: undefined;
  FishGallery: { pondId?: string; periodId?: string } | undefined;
  BirdGallery: { pondId?: string; periodId?: string } | undefined;
  MapPicker: {
    selectedUuid?: string;
    ponds: Pond[];
    returnTo: keyof RootStackParamList;
  };
  SubmissionDetail: { submissionId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Submit: undefined;
  Records: undefined;
  Gallery: undefined;
  More: undefined;
};
```

#### TypeScript 配置

```json
// tsconfig.json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "jsx": "react-native"
  }
}
```

### 4.3 Expo

#### app.json 配置

```json
{
  "expo": {
    "name": "mobile",
    "slug": "mobile",
    "version": "0.22.0",
    "orientation": "portrait",
    "icon": "./assets/App_icon.png",
    "android": {
      "package": "com.hkwca.mobile",
      "versionCode": 22,
      "adaptiveIcon": {
        "foregroundImage": "./assets/App_icon.png",
        "backgroundColor": "#ffffff"
      },
      "permissions": [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION"
      ]
    },
    "plugins": [
      "expo-font"
    ]
  }
}
```

#### Expo 模組使用

```typescript
// Location
import * as Location from 'expo-location';

// Image Picker
import * as ImagePicker from 'expo-image-picker';

// Font
import { useFonts } from 'expo-font';
```

---

## 5. 身份驗證系統

### 5.1 AuthContext 架構

`AuthContext.tsx` 是身份驗證的核心，提供全局的用戶狀態管理。

#### Context 提供的功能

```typescript
type AuthContextType = {
  user: AppUser | null;
  isLoading: boolean;
  isApproved: boolean;
  userPonds: Pond[];
  signIn: (ownerId: string, phone: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshUserPonds: () => Promise<void>;
};
```

### 5.2 登入流程

```typescript
// AuthContext.tsx
const signIn = async (ownerId: string, phone: string) => {
  setIsLoading(true);
  try {
    // 1. 調用後端登入 API
    const data = await functionsFetch<any>('/app-login', {
      method: 'POST',
      body: { 
        owner_id: ownerId.trim().toUpperCase(), 
        phone: phone.trim() 
      },
    });

    if (!data?.success) {
      return { error: new Error(data?.error || '登入失敗') };
    }

    // 2. 保存 Access Token
    setAccessToken(data.access_token);

    // 3. 獲取 Owner 詳情
    const owner = await fetchOwnerDetails(data.user.owner_id);

    // 4. 構建用戶對象
    const nextUser: AppUser = {
      id: data.user.id,
      email: data.user.email,
      owner_id: data.user.owner_id,
      name: owner.name,
      owner_uuid: owner.uuid,
    };

    // 5. 保存到 AsyncStorage
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      user: nextUser,
    }));

    // 6. 更新狀態
    setUser(nextUser);
    setIsApproved(true);

    // 7. 獲取用戶的魚塘列表
    if (nextUser.owner_uuid) {
      const ponds = await fetchUserPonds(nextUser.owner_uuid);
      setUserPonds(ponds);
    }

    return { error: null };
  } catch (err) {
    return { error: err as Error };
  } finally {
    setIsLoading(false);
  }
};
```

### 5.3 Token 管理

`lib/authToken.ts` 提供 Token 存儲和讀取：

```typescript
let accessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAccessToken = (): string | null => {
  return accessToken;
};
```

### 5.4 自動登入

應用啟動時，`AuthContext` 會嘗試從 `AsyncStorage` 恢復登入狀態：

```typescript
useEffect(() => {
  const init = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setIsLoading(false);
        return;
      }

      const parsed = JSON.parse(stored);
      setAccessToken(parsed.access_token);

      // 驗證 token 有效性並恢復用戶狀態
      // ...
    } catch (err) {
      console.error('Init auth error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  init();
}, []);
```

---

## 6. 導航架構

### 6.1 導航結構

```
AppNavigator (Stack)
├── SplashScreen (初始 3 秒)
├── LoadingSplash (驗證登入狀態時)
└── Main (Tab)
    ├── Home (Tab)
    ├── Submit (Tab)
    ├── Records (Tab)
    ├── Gallery (Tab)
    └── More (Tab)

Stack Screens (全屏頁面):
├── FishSubmit
├── BirdSubmit
├── FishRecords
├── BirdRecords
├── FishGallery
├── BirdGallery
├── MapPicker
└── SubmissionDetail
```

### 6.2 導航配置

```typescript
// AppNavigator.tsx
export function AppNavigator() {
  const { isLoading, isApproved } = useAuth();
  const [showSplash, setShowSplash] = React.useState(true);
  const [hasFinishedInitialLoad, setHasFinishedInitialLoad] = React.useState(false);

  // 啟動畫面邏輯
  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // 首次加載時顯示 LoadingSplash
  if (isLoading && !hasFinishedInitialLoad) {
    return <LoadingSplash />;
  }

  return (
    <Stack.Navigator>
      {isApproved ? (
        // 已登入：顯示主應用
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="FishSubmit" component={FishSubmitScreen} />
          {/* ... 其他頁面 */}
        </>
      ) : (
        // 未登入：顯示登入頁面
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
```

### 6.3 Tab 導航

```typescript
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#9CA3AF',
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: '首頁',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      {/* ... 其他 Tab */}
    </Tab.Navigator>
  );
}
```

### 6.4 導航操作

```typescript
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// 在組件中
const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

// 導航到頁面
navigation.navigate('FishSubmit', { type: 'fish' });

// 返回上一頁
navigation.goBack();

// 檢查是否可以返回
if (navigation.canGoBack()) {
  navigation.goBack();
}

// 導航到 Tab
navigation.navigate('Main', { screen: 'Home' });
```

---

## 7. 數據管理

### 7.1 Supabase 配置

```typescript
// src/constants/supabase.ts
export const SUPABASE_URL = 'your_supabase_url';
export const SUPABASE_ANON_KEY = 'your_supabase_anon_key';
```

### 7.2 API 函數

#### functionsFetch (Edge Functions)

```typescript
// lib/api.ts
export async function functionsFetch<T = any>(
  path: string,
  options: {
    method?: string;
    body?: any;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const token = getAccessToken();
  const url = `${SUPABASE_URL}/functions/v1${path}`;

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

#### restFetch (REST API)

```typescript
// lib/api.ts
export async function restFetch<T = any>(
  path: string,
  options: {
    method?: string;
    body?: any;
  } = {}
): Promise<T> {
  const token = getAccessToken();
  const url = `${SUPABASE_URL}/rest/v1${path}`;

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': token ? `Bearer ${token}` : '',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}
```

### 7.3 提交相關 API

```typescript
// lib/submissions.ts

/**
 * 獲取提交列表
 */
export async function fetchSubmissions(params: {
  category?: SubmissionCategory;
  pondFilter?: string;
  periodFilter?: string;
}): Promise<Submission[]> {
  let query = '/pond_submissions?select=*';

  if (params.category) {
    query += `&category=eq.${params.category}`;
  }
  if (params.pondFilter && params.pondFilter !== 'all') {
    query += `&pond_uuid=eq.${params.pondFilter}`;
  }
  if (params.periodFilter && params.periodFilter !== 'all') {
    query += `&period=eq.${params.periodFilter}`;
  }

  query += '&order=created_at.desc';

  return restFetch<Submission[]>(query);
}

/**
 * 獲取提交詳情
 */
export async function fetchSubmissionDetail(
  submissionId: string
): Promise<Submission> {
  return restFetch<Submission>(
    `/pond_submissions?id=eq.${submissionId}&select=*&limit=1`
  ).then(data => data[0]);
}

/**
 * 獲取已提交的階段
 */
export async function fetchSubmittedPeriods(params: {
  pondUuid: string;
  category: SubmissionCategory;
}): Promise<string[]> {
  const submissions = await fetchSubmissions({
    category: params.category,
    pondFilter: params.pondUuid,
  });

  return [...new Set(submissions.map(s => s.period))];
}
```

---

## 8. 相片上傳系統

### 8.1 相片選擇

使用 `expo-image-picker` 選擇或拍攝相片：

```typescript
import * as ImagePicker from 'expo-image-picker';

// 拍攝相片
const takePhoto = async () => {
  // 請求權限
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('需要相機權限', '請在設定中允許應用程式使用相機');
    return;
  }

  // 啟動相機
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 0.8,
  });

  if (!result.canceled && result.assets[0]) {
    return result.assets[0].uri;
  }
};

// 從相簿選擇
const pickPhoto = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('需要相簿權限', '請在設定中允許應用程式訪問相簿');
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsMultipleSelection: true,
    quality: 0.8,
  });

  if (!result.canceled) {
    return result.assets.map(asset => asset.uri);
  }
};
```

### 8.2 相片上傳

```typescript
/**
 * 上傳相片到 Supabase Storage
 */
async function uploadToStorage(uri: string, fileName: string): Promise<string> {
  // 1. 讀取文件
  const response = await fetch(uri);
  const blob = await response.blob();

  // 2. 構建 FormData
  const formData = new FormData();
  formData.append('file', blob, fileName);

  // 3. 上傳到 Supabase Storage
  const token = getAccessToken();
  const uploadResponse = await fetch(
    `${SUPABASE_URL}/storage/v1/object/pond-photos/${fileName}`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!uploadResponse.ok) {
    throw new Error('上傳失敗');
  }

  // 4. 返回公開 URL
  return `${SUPABASE_URL}/storage/v1/object/public/pond-photos/${fileName}`;
}
```

### 8.3 提交流程

```typescript
/**
 * 提交相片
 */
const handleSubmit = async () => {
  setIsSubmitting(true);

  try {
    // 1. 檢查必要條件
    if (!selectedPondUuid || !selectedPeriod || photos.length === 0) {
      Alert.alert('錯誤', '請確保已選擇魚塘、階段並添加相片');
      return;
    }

    // 2. 上傳所有相片
    const uploadPromises = photos.map(async (photo, index) => {
      const fileName = `${selectedPondUuid}_${selectedPeriod}_${Date.now()}_${index}.jpg`;
      return uploadToStorage(photo.uri, fileName);
    });

    const photoUrls = await Promise.all(uploadPromises);

    // 3. 創建提交記錄
    const submission = {
      pond_uuid: selectedPondUuid,
      owner_uuid: user.owner_uuid,
      category: '魚塘相片',
      period: selectedPeriod,
      photo_urls: photoUrls,
      photo_metadata: {
        gps_location: await getGPSLocation(),
        device_info: Platform.OS,
      },
      payment_status: 'pending',
    };

    await restFetch('/pond_submissions', {
      method: 'POST',
      body: submission,
    });

    // 4. 成功提示
    Alert.alert('成功', '相片已成功提交');
    navigation.goBack();
  } catch (error) {
    Alert.alert('錯誤', '提交失敗，請稍後再試');
  } finally {
    setIsSubmitting(false);
  }
};
```

---

## 9. 地圖功能

### 9.1 Leaflet 地圖實現

使用 WebView 集成 Leaflet.js：

```typescript
// FishSubmitScreen.tsx
const mapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    body, html, #map { 
      margin: 0; 
      padding: 0; 
      height: 100%; 
      width: 100%; 
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    // 初始化地圖
    const map = L.map('map').setView([22.4, 114.1], 12);

    // 添加地圖圖層
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    // 自定義標記圖標
    const blueIcon = L.divIcon({
      html: '<div style="background-color: #3B82F6; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 24],
    });

    const redIcon = L.divIcon({
      html: '<div style="background-color: #EF4444; width: 24px; height: 24px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 24],
    });

    // 添加魚塘標記
    const ponds = ${JSON.stringify(userPonds.map(p => ({
      uuid: p.id,
      lat: p.latitude,
      lng: p.longitude,
      name: p.pond_id,
    })))};

    ponds.forEach(pond => {
      const marker = L.marker([pond.lat, pond.lng], {
        icon: blueIcon,
      }).addTo(map);

      marker.on('click', () => {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'pondSelected',
          uuid: pond.uuid,
        }));
      });
    });
  </script>
</body>
</html>
`;

// 在組件中渲染 WebView
<WebView
  source={{ html: mapHtml }}
  style={{ flex: 1 }}
  onMessage={(event) => {
    const data = JSON.parse(event.nativeEvent.data);
    if (data.type === 'pondSelected') {
      setSelectedPondUuid(data.uuid);
    }
  }}
/>
```

### 9.2 GPS 定位

```typescript
import * as Location from 'expo-location';

/**
 * 獲取 GPS 位置
 */
const getGPSLocation = async () => {
  try {
    // 檢查權限
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return null;
    }

    // 獲取當前位置
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
    };
  } catch (error) {
    console.error('GPS error:', error);
    return null;
  }
};
```

---

## 10. UI 組件庫

### 10.1 自定義圖標

`CustomIcons.tsx` 提供 SVG 圖標組件：

```typescript
import Svg, { Path, Circle, Rect } from 'react-native-svg';

export function FishPondSubmitIcon({ size = 80 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* SVG 路徑 */}
    </Svg>
  );
}

export function BirdSubmitIcon({ size = 80 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* SVG 路徑 */}
    </Svg>
  );
}

// ... 更多圖標
```

### 10.2 狀態徽章

```typescript
// StatusBadge.tsx
type StatusBadgeProps = {
  status: 'pending' | 'approved' | 'rejected';
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    pending: { label: '待審核', color: '#F59E0B' },
    approved: { label: '已批准', color: '#10B981' },
    rejected: { label: '已拒絕', color: '#EF4444' },
  };

  const { label, color } = config[status];

  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}
```

### 10.3 共用樣式

```typescript
// 定義共用顏色
const Colors = {
  primary: 'rgba(0, 153, 153, 1)',
  secondary: '#065F46',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

// 定義共用間距
const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// 統一 Header 高度
const HEADER_MIN_HEIGHT = 24;
```

---

## 11. 狀態管理

### 11.1 使用 useState

```typescript
function FishSubmitScreen() {
  // 基本狀態
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPondUuid, setSelectedPondUuid] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(null);
  const [photos, setPhotos] = useState<{ uri: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 權限狀態
  const [hasGpsPermission, setHasGpsPermission] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  
  // ... 組件邏輯
}
```

### 11.2 使用 useEffect

```typescript
// 檢查網絡狀態
useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(state => {
    setIsOffline(!state.isConnected);
  });

  return () => unsubscribe();
}, []);

// 檢查 GPS 權限
useEffect(() => {
  const checkGPS = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setHasGpsPermission(status === 'granted');
  };

  checkGPS();
}, []);
```

### 11.3 使用 useMemo

```typescript
// 計算可提交狀態
const canGoNextPage = useMemo(() => {
  return (
    selectedPondUuid !== null &&
    hasGpsPermission &&
    !isOffline
  );
}, [selectedPondUuid, hasGpsPermission, isOffline]);

// 過濾階段狀態
const periodStatuses = useMemo<PeriodStatus[]>(() => {
  return FISH_PERIODS.map((period) => {
    const submissions = allSubmissions.filter((s) => s.period === period.id);
    const hasUploaded = submissions.length > 0;
    const isApproved = submissions.every((s) => s.payment_status === 'approved');
    
    return {
      period,
      hasUploaded,
      isApproved,
      submissions,
    };
  });
}, [allSubmissions]);
```

### 11.4 使用 useCallback

```typescript
const handlePhotoAdd = useCallback(async () => {
  if (photos.length >= MAX_PHOTOS) {
    Alert.alert('提示', `最多只能添加 ${MAX_PHOTOS} 張相片`);
    return;
  }

  Alert.alert(
    '選擇相片來源',
    '',
    [
      { text: '拍攝相片', onPress: () => takePhoto() },
      { text: '從相簿選擇', onPress: () => pickPhoto() },
      { text: '取消', style: 'cancel' },
    ]
  );
}, [photos.length]);
```

---

## 12. API 集成

### 12.1 API 端點列表

| 端點 | 方法 | 用途 |
|-----|------|------|
| `/functions/v1/app-login` | POST | 用戶登入 |
| `/rest/v1/owners` | GET | 獲取 Owner 詳情 |
| `/rest/v1/ponds` | GET | 獲取魚塘列表 |
| `/rest/v1/pond_submissions` | GET/POST | 獲取/創建提交記錄 |
| `/storage/v1/object/pond-photos/*` | POST | 上傳相片 |

### 12.2 錯誤處理

```typescript
try {
  const data = await functionsFetch('/app-login', {
    method: 'POST',
    body: { owner_id, phone },
  });

  if (!data?.success) {
    throw new Error(data?.error || '登入失敗');
  }

  // 處理成功情況
} catch (error) {
  if (error.message.includes('401')) {
    Alert.alert('錯誤', '帳號或密碼不正確');
  } else if (error.message.includes('network')) {
    Alert.alert('錯誤', '網絡連接失敗，請檢查網絡設定');
  } else {
    Alert.alert('錯誤', '操作失敗，請稍後再試');
  }
}
```

### 12.3 Token 刷新

```typescript
// 當 API 返回 401 時，嘗試刷新 Token
async function refreshAccessToken() {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  const { refresh_token } = JSON.parse(stored);

  const response = await functionsFetch('/refresh-token', {
    method: 'POST',
    body: { refresh_token },
  });

  if (response.access_token) {
    setAccessToken(response.access_token);
    return response.access_token;
  }

  return null;
}
```

---

## 13. 打包與發布

### 13.1 EAS Build 配置

```json
// eas.json
{
  "cli": {
    "version": ">= 12.0.0",
    "appVersionSource": "local"
  },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### 13.2 構建 APK

#### 步驟 1: 登入 Expo 帳號

```bash
npx eas-cli login
```

#### 步驟 2: 初始化 EAS 項目（首次）

```bash
npx eas-cli project:init
```

#### 步驟 3: 構建 Preview APK

```bash
npx eas-cli build --platform android --profile preview
```

#### 步驟 4: 等待構建完成

- 構建時間約 10-15 分鐘
- 可以在終端查看進度
- 或訪問 https://expo.dev 查看構建狀態

#### 步驟 5: 下載 APK

構建完成後：
- 終端會顯示下載鏈接
- 或在 Expo 網站下載
- 分發給用戶安裝

### 13.3 版本管理

每次發布前更新版本號：

```json
// app.json
{
  "expo": {
    "version": "0.23.0",  // 增加版本號
    "android": {
      "versionCode": 23   // 增加版本代碼（整數）
    }
  }
}
```

**版本號規範**（Semantic Versioning）:
- **Major (1.0.0)**: 重大更新，可能不兼容舊版本
- **Minor (0.1.0)**: 新功能，向後兼容
- **Patch (0.0.1)**: Bug 修復，向後兼容

### 13.4 生產構建

```bash
# 構建 AAB (Google Play Store)
npx eas-cli build --platform android --profile production
```

---

## 14. 測試

### 14.1 手動測試清單

#### 登入測試
- [ ] 使用正確的 Owner ID 和電話登入
- [ ] 使用錯誤的憑證登入
- [ ] 登出後重新登入
- [ ] 關閉應用後重新打開（自動登入）

#### 魚塘提交測試
- [ ] 選擇魚塘（地圖和下拉選單）
- [ ] GPS 開啟/關閉狀態檢查
- [ ] 網絡連接/斷開檢查
- [ ] 選擇不同階段
- [ ] 拍攝相片
- [ ] 從相簿選擇相片
- [ ] 添加多張相片（最多 6 張）
- [ ] 刪除相片
- [ ] 提交相片
- [ ] 重複提交同一階段（應該被阻止）

#### 雀鳥提交測試
- [ ] 與魚塘提交類似
- [ ] 確認可以多次提交同一階段
- [ ] 最多 3 張相片限制

#### 記錄測試
- [ ] 查看魚塘記錄
- [ ] 查看雀鳥記錄
- [ ] 切換不同魚塘
- [ ] 檢查階段狀態（已上傳/已審核）
- [ ] 點擊檢視按鈕

#### 相簿測試
- [ ] 瀏覽魚塘相簿
- [ ] 瀏覽雀鳥相簿
- [ ] 按魚塘篩選
- [ ] 按階段篩選
- [ ] 查看相片詳情

### 14.2 單元測試（可選）

```bash
# 安裝 Jest
npm install --save-dev jest @types/jest

# 運行測試
npm test
```

範例測試：

```typescript
// __tests__/api.test.ts
import { functionsFetch } from '../src/lib/api';

describe('API Functions', () => {
  it('should fetch data successfully', async () => {
    const data = await functionsFetch('/test-endpoint');
    expect(data).toBeDefined();
  });

  it('should handle errors', async () => {
    await expect(
      functionsFetch('/invalid-endpoint')
    ).rejects.toThrow();
  });
});
```

### 14.3 設備測試

在多種設備上測試：

| 設備類型 | Android 版本 | 螢幕尺寸 |
|---------|-------------|---------|
| Samsung Galaxy S21 | Android 12 | 6.2" |
| Google Pixel 5 | Android 13 | 6.0" |
| Xiaomi Redmi Note 10 | Android 11 | 6.43" |
| 平板電腦 | Android 11+ | 10"+ |

---

## 15. 常見問題排查

### 15.1 開發環境問題

#### Q: `npm install` 失敗
```bash
# 清除緩存
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### Q: Expo 無法啟動
```bash
# 重新安裝 Expo CLI
npm install -g expo-cli
npx expo start --clear
```

#### Q: Metro bundler 錯誤
```bash
# 清除 Metro 緩存
npx expo start --clear

# 或
rm -rf node_modules/.cache
```

### 15.2 運行時問題

#### Q: 白屏或閃退
- 檢查終端錯誤日誌
- 確認所有依賴已安裝
- 清除應用緩存並重啟

#### Q: GPS 無法獲取位置
- 確認設備 GPS 已開啟
- 確認應用已獲得位置權限
- 在戶外空曠環境測試

#### Q: 相片上傳失敗
- 檢查網絡連接
- 確認 Supabase Storage 配置正確
- 檢查相片大小（建議 < 10MB）

#### Q: 登入失敗
- 確認後端 API 正常運行
- 檢查 Supabase URL 和 Anon Key
- 確認用戶帳號已被批准

### 15.3 構建問題

#### Q: EAS Build 失敗
```bash
# 查看詳細日誌
npx eas-cli build --platform android --profile preview --verbose

# 常見原因：
# 1. 依賴衝突 → 更新或降級依賴
# 2. 配置錯誤 → 檢查 app.json 和 eas.json
# 3. 資產缺失 → 確認所有圖片檔案存在
```

#### Q: APK 安裝失敗
- 確認 Android 版本 >= 5.0
- 允許安裝未知來源
- 檢查是否與舊版本衝突（先卸載舊版本）

---

## 16. 最佳實踐

### 16.1 程式碼規範

#### 使用 ESLint 和 Prettier

```bash
npm install --save-dev eslint prettier
```

```json
// .eslintrc.js
module.exports = {
  extends: ['expo', 'prettier'],
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'error',
    'no-console': 'warn',
    '@typescript-eslint/no-unused-vars': 'error',
  },
};
```

#### 程式碼風格
- 使用 TypeScript 嚴格模式
- 函數組件優先於類組件
- 使用 Hooks 管理狀態
- 提取可重用邏輯到自定義 Hooks

### 16.2 性能優化

#### 1. 使用 React.memo

```typescript
const ExpensiveComponent = React.memo(({ data }) => {
  return <View>{/* 渲染邏輯 */}</View>;
});
```

#### 2. 使用 FlatList 渲染長列表

```typescript
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <ItemComponent item={item} />}
  initialNumToRender={10}
  maxToRenderPerBatch={10}
  windowSize={5}
/>
```

#### 3. 圖片優化

```typescript
<Image
  source={{ uri: photoUrl }}
  style={{ width: 200, height: 200 }}
  resizeMode="cover"
  // 使用 FastImage (如需要)
/>
```

#### 4. 避免不必要的重新渲染

```typescript
// 使用 useMemo 緩存計算結果
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(a, b);
}, [a, b]);

// 使用 useCallback 緩存函數
const handlePress = useCallback(() => {
  doSomething(id);
}, [id]);
```

### 16.3 安全最佳實踐

1. **不要在程式碼中硬編碼敏感資訊**
   - 使用環境變數
   - Supabase Keys 應該使用 Row Level Security (RLS)

2. **驗證用戶輸入**
   ```typescript
   const isValidPhone = (phone: string) => {
     return /^[0-9]{8}$/.test(phone);
   };
   ```

3. **處理錯誤時不暴露敏感資訊**
   ```typescript
   catch (error) {
     console.error('Detailed error:', error);
     Alert.alert('錯誤', '操作失敗，請稍後再試');
   }
   ```

### 16.4 用戶體驗最佳實踐

1. **提供即時反饋**
   - 顯示 Loading 指示器
   - 顯示成功/錯誤訊息
   - 使用樂觀更新

2. **離線支持**
   - 檢測網絡狀態
   - 緩存重要數據
   - 提示用戶網絡狀態

3. **錯誤處理**
   - 友好的錯誤訊息
   - 提供重試選項
   - 記錄錯誤日誌

---

## 17. 版本控制

### 17.1 Git 工作流程

```bash
# 創建功能分支
git checkout -b feature/fish-submission-page

# 提交更改
git add .
git commit -m "feat: add fish submission page"

# 推送到遠程
git push origin feature/fish-submission-page

# 合併到主分支
git checkout main
git merge feature/fish-submission-page
```

### 17.2 提交訊息規範

使用 Conventional Commits：

```
feat: 新功能
fix: Bug 修復
docs: 文檔更新
style: 程式碼格式調整
refactor: 程式碼重構
test: 測試相關
chore: 構建工具或依賴更新
```

範例：
```
feat: add bird submission page
fix: resolve GPS permission issue
docs: update development guide
refactor: extract API functions to lib/api.ts
```

---

## 18. 維護指南

### 18.1 定期維護任務

#### 每週
- [ ] 檢查並修復新報告的 Bug
- [ ] 審查用戶反饋
- [ ] 更新開發文檔

#### 每月
- [ ] 更新依賴套件
- [ ] 審查安全漏洞
- [ ] 性能分析和優化

#### 每季度
- [ ] 重大功能更新
- [ ] 大規模代碼重構
- [ ] 更新設計系統

### 18.2 依賴更新

```bash
# 檢查過期的依賴
npm outdated

# 更新所有依賴（謹慎使用）
npm update

# 更新特定依賴
npm install expo@latest
npm install react-navigation@latest
```

### 18.3 監控和日誌

建議集成監控工具：

- **Sentry**: 錯誤追蹤
- **Analytics**: 用戶行為分析
- **Performance Monitoring**: 性能監控

```bash
# 安裝 Sentry
npm install @sentry/react-native

# 配置 Sentry
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'your-sentry-dsn',
  enableNativeNdkIntegration: true,
});
```

### 18.4 備份和恢復

1. **代碼備份**: 使用 Git 和遠程倉庫
2. **數據備份**: Supabase 自動備份
3. **配置備份**: 定期導出 `app.json` 和 `eas.json`

---

## 附錄 A：關鍵檔案速查

| 檔案 | 主要功能 | 關鍵點 |
|-----|---------|-------|
| `app.json` | Expo 配置 | 版本號、權限、圖標 |
| `eas.json` | EAS Build 配置 | 構建設定 |
| `AuthContext.tsx` | 身份驗證 | 登入/登出邏輯 |
| `AppNavigator.tsx` | 導航架構 | 路由定義 |
| `FishSubmitScreen.tsx` | 魚塘提交 | 3頁流程、地圖、相片 |
| `BirdSubmitScreen.tsx` | 雀鳥提交 | 無限提交邏輯 |
| `lib/api.ts` | API 函數 | Supabase 集成 |
| `lib/submissions.ts` | 提交 API | 獲取/創建提交 |

---

## 附錄 B：常用命令

```bash
# 開發
npm start                          # 啟動開發服務器
npm run android                    # 在 Android 上運行
npx expo start --clear             # 清除緩存並啟動

# 構建
npx eas-cli build --platform android --profile preview    # 構建 Preview APK
npx eas-cli build --platform android --profile production # 構建生產 AAB

# 依賴管理
npm install <package>              # 安裝新套件
npm update                         # 更新依賴
npm outdated                       # 檢查過期依賴

# Git
git status                         # 查看狀態
git add .                          # 暫存所有更改
git commit -m "message"            # 提交更改
git push                           # 推送到遠程
```

---

## 附錄 C：聯絡資訊

| 角色 | 聯絡方式 |
|-----|---------|
| **技術支援** | support@hkwca.org |
| **開發團隊** | dev@hkwca.org |
| **項目經理** | pm@hkwca.org |

---

**版本歷史**
- v1.0 (2026-01-22): 初版發布

**文檔維護**
- 請在每次重大更新後更新此文檔
- 記錄所有架構變更和新增功能

---

© 2026 Hong Kong Wetland Conservation Association (HKWCA). All rights reserved.
