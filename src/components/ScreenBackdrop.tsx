import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { colors } from '../theme/colors';

export function ScreenBackdrop() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <LinearGradient
        colors={['#FFF7FA', '#FFE9F0', '#FFDDE9']}
        locations={[0, 0.5, 1]}
        style={styles.gradient}
      />
      <View style={[styles.blob, styles.topBlob]} />
      <View style={[styles.blob, styles.bottomBlob]} />
      <View style={[styles.blob, styles.centerBlob]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  blob: {
    borderRadius: 999,
    position: 'absolute',
  },
  topBlob: {
    backgroundColor: '#FF8AA8',
    height: 300,
    opacity: 0.22,
    right: -90,
    top: -90,
    width: 300,
  },
  bottomBlob: {
    backgroundColor: '#FF4D7D',
    bottom: -160,
    height: 380,
    left: -120,
    opacity: 0.18,
    width: 380,
  },
  centerBlob: {
    backgroundColor: colors.atmosphereBlue,
    height: 240,
    opacity: 0.14,
    right: 40,
    top: '45%',
    width: 240,
  },
});