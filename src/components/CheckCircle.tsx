import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Check } from './icons';

export function CheckCircle({ checked, size = 28 }: { checked: boolean; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: checked ? colors.brass : 'transparent',
        borderWidth: 1.5,
        borderColor: checked ? colors.brass : colors.uncheck,
      }}
    >
      {checked && <Check size={Math.round(size * 0.54)} color={colors.onBrass} />}
    </View>
  );
}
