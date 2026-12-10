import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/tokens';

export function Bar({
  value,
  max,
  color = 'brass',
  trackColor = 'empty',
  height = 8,
}: {
  value: number;
  max: number;
  color?: keyof Palette;
  trackColor?: keyof Palette;
  height?: number;
}) {
  const { colors } = useTheme();
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: colors[trackColor], overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: height / 2, backgroundColor: colors[color] }} />
    </View>
  );
}
