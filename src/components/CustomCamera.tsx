import React, { useState, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  onCapture: (uri: string) => void;
  onCancel: () => void;
};

export function CustomCamera({ onCapture, onCancel }: Props) {
  const [facing, setFacing] = useState<CameraType>('back');
  const [zoom, setZoom] = useState(0);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>需要相機權限才能拍照</Text>
          <Pressable style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>授予權限</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.85,
        });
        if (photo?.uri) {
          onCapture(photo.uri);
        }
      } catch (error) {
        console.error('拍照錯誤:', error);
      }
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const zoomIn = () => {
    setZoom(current => Math.min(current + 0.1, 1));
  };

  const zoomOut = () => {
    setZoom(current => Math.max(current - 0.1, 0));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <CameraView 
        ref={cameraRef}
        style={styles.camera} 
        facing={facing}
        zoom={zoom}
      >
        {/* 頂部控制欄 */}
        <SafeAreaView style={styles.topBar}>
          <Pressable style={styles.topButton} onPress={onCancel}>
            <Ionicons name="close" size={32} color="#FFFFFF" />
          </Pressable>
          <Pressable style={styles.topButton} onPress={toggleCameraFacing}>
            <Ionicons name="camera-reverse" size={32} color="#FFFFFF" />
          </Pressable>
        </SafeAreaView>

        {/* 右側縮放控制 */}
        <View style={styles.zoomControls}>
          <Pressable 
            style={styles.zoomButton} 
            onPress={zoomIn}
            disabled={zoom >= 1}
          >
            <Ionicons name="add" size={32} color={zoom >= 1 ? '#666666' : '#FFFFFF'} />
          </Pressable>
          
          {/* 縮放指示器 */}
          <View style={styles.zoomIndicator}>
            <Text style={styles.zoomText}>{(zoom * 10).toFixed(1)}x</Text>
          </View>
          
          <Pressable 
            style={styles.zoomButton} 
            onPress={zoomOut}
            disabled={zoom <= 0}
          >
            <Ionicons name="remove" size={32} color={zoom <= 0 ? '#666666' : '#FFFFFF'} />
          </Pressable>
        </View>

        {/* 底部拍照按鈕 */}
        <View style={styles.bottomBar}>
          <Pressable style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureButtonInner} />
          </Pressable>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  
  // 權限請求
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  permissionText: {
    fontSize: 16,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 24,
  },
  permissionButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 頂部控制欄
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  topButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 縮放控制（右側）
  zoomControls: {
    position: 'absolute',
    right: 16,
    top: '40%',
    alignItems: 'center',
    gap: 12,
  },
  zoomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomIndicator: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  zoomText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  // 底部拍照按鈕
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 32,
    paddingTop: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
  },
});
