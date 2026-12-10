import React, { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

const ARCH_RY = 70;

export function ArchCard({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) => (b.w === width && b.h === height ? b : { w: width, h: height }));
  };
  const { w, h } = box;
  const ry = Math.min(ARCH_RY, h / 2);
  const rad = 24;
  // Elliptical arch top, rounded bottom corners.
  const d =
    w > 0
      ? `M0.5 ${ry} A${w / 2 - 0.5} ${ry - 0.5} 0 0 1 ${w - 0.5} ${ry} V${h - rad} Q${w - 0.5} ${h - 0.5} ${w - rad} ${h - 0.5} H${rad} Q0.5 ${h - 0.5} 0.5 ${h - rad} Z`
      : '';
  return (
    <View onLayout={onLayout} style={[{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 20 }, style]}>
      {w > 0 && (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Path d={d} fill={colors.archFill} stroke={colors.border} strokeWidth={1} />
        </Svg>
      )}
      {children}
    </View>
  );
}
