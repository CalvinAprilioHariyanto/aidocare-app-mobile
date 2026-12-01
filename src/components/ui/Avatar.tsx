import React from 'react';
import { StyleSheet, View } from 'react-native';
import { fonts } from '../../theme/tokens';
import { AppText } from './AppText';

const tones = [
  { bg: '#ccfbf1', fg: '#115e59' },
  { bg: '#e0f2fe', fg: '#075985' },
  { bg: '#fef3c7', fg: '#92400e' },
  { bg: '#ffe4e6', fg: '#9f1239' },
  { bg: '#ede9fe', fg: '#5b21b6' },
  { bg: '#ecfccb', fg: '#3f6212' },
];

function initials(name = '') {
  const parts = name.replace(/^(dr\.?|drg\.?)\s+/i, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return `${parts[0][0] || ''}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
}

/** Initials avatar; the same name always gets the same tone (matches the web Avatar). */
export function Avatar({ name, size = 44 }: { name?: string; size?: number }) {
  const tone = tones[[...String(name || '')].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tones.length];
  return (
    <View style={[styles.base, { width: size, height: size, borderRadius: size / 2, backgroundColor: tone.bg }]} accessibilityElementsHidden importantForAccessibility="no">
      <AppText style={{ fontFamily: fonts.semibold, fontSize: Math.round(size * 0.34), color: tone.fg }}>{initials(name)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
});
