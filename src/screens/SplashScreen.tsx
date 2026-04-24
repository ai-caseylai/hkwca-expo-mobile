import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet, Dimensions } from 'react-native';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

type Props = {
  onFinish: () => void;
};

export function SplashScreen({ onFinish }: Props) {
  const [gpsInitialized, setGpsInitialized] = useState(false);

  useEffect(() => {
    // 启动GPS
    const initGPS = async () => {
      try {
        console.log('啟動畫面: 開始初始化GPS...');
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          console.log('啟動畫面: GPS權限已授予');
          // 獲取一次位置以確保GPS已啟動
          const location = await Location.getCurrentPositionAsync({ 
            accuracy: Location.Accuracy.Balanced 
          });
          console.log('啟動畫面: GPS已啟動，位置:', location.coords.latitude, location.coords.longitude);
        } else {
          console.log('啟動畫面: GPS權限未授予');
        }
      } catch (error) {
        console.log('啟動畫面: GPS初始化錯誤:', error);
      } finally {
        setGpsInitialized(true);
      }
    };

    void initGPS();
  }, []);

  useEffect(() => {
    // 3秒後結束啟動畫面
    const timer = setTimeout(() => {
      console.log('啟動畫面: 3秒已過，準備進入應用');
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/App loading page_3 second.jpg')}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#5BC0BE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: width,
    height: height,
    resizeMode: 'contain',
  },
});
