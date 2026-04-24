import React from 'react';
import { View, StyleSheet, Image, ImageSourcePropType } from 'react-native';

interface IconProps {
  size?: number;
  backgroundColor?: string;
}

// 1. 提交魚塘相片 - 相機 + 魚 + 波浪線
export function FishPondSubmitIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/Fish_CAM.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

// 2. 提交雀鳥相片 - 兩個疊加相框 + 鳥
export function BirdSubmitIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/bird_CAM.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

// 3. 雀鳥相片庫 - 兩個疊加相框 + 鳥
export function BirdGalleryIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/bird_Album.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

// 4. 我的雀鳥記錄 - 剪貼板 + 鳥
export function BirdRecordsIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/bird_log.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

// 4b. 雀鳥記錄（簡稱）
export function BirdLogIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return <BirdRecordsIcon size={size} backgroundColor={backgroundColor} />;
}

// 5. 我的魚塘記錄 - 剪貼板 + 魚 + 波浪線
export function FishPondRecordsIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/Fish_log.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

// 5b. 魚類記錄（簡稱）
export function FishLogIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return <FishPondRecordsIcon size={size} backgroundColor={backgroundColor} />;
}

// 6. 魚塘相片庫 - 魚 + 波浪線
export function FishPondGalleryIcon({ size = 80, backgroundColor = '#FFFFFF' }: IconProps) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}>
      <Image
        source={require('../../assets/Fish_Album.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
