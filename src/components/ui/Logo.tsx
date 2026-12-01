import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

const logo = require('../../assets/images/logo.png');

/** The Aido Care wordmark (same asset as the web app). */
export function Logo({ height = 32, style }: { height?: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={logo}
      accessibilityRole="image"
      accessibilityLabel="Aido Care"
      resizeMode="contain"
      style={[{ height, width: height * (325 / 90) }, style]}
    />
  );
}
