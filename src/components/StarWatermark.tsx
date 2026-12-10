import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Polygon } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { STAR_POINTS } from '@/theme/tokens';

export function StarWatermark() {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={340} height={340} viewBox="0 0 24 24" fill="none" stroke={colors.brass} strokeWidth={0.15}>
        <Polygon points={STAR_POINTS} />
        <G transform="translate(12 12) scale(0.72) translate(-12 -12)"><Polygon points={STAR_POINTS} /></G>
        <G transform="translate(12 12) scale(0.44) translate(-12 -12)"><Polygon points={STAR_POINTS} /></G>
        <Circle cx={12} cy={12} r={2.2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', end: -120, top: -110, opacity: 0.07, width: 340, height: 340 },
});
