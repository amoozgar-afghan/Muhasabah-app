import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';

export function StepDots({ done, total, size = 11 }: { done: number; total: number; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${Math.min(done, total)} of ${total}`}
      style={{ flexDirection: 'row', gap: 4 }}
    >
      {Array.from({ length: total }, (_, i) => (
        <Star key={i} size={size} fill={i < done ? colors.brass : colors.empty} />
      ))}
    </View>
  );
}
