import React from 'react';
import Svg, { Polygon } from 'react-native-svg';
import { STAR_POINTS } from '@/theme/tokens';

export type StarProps = {
  size: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
};

export function Star({ size, fill = 'none', stroke, strokeWidth = 1, dashed }: StarProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Polygon
        points={STAR_POINTS}
        fill={fill}
        stroke={stroke}
        strokeWidth={stroke ? strokeWidth : 0}
        strokeDasharray={dashed ? '1.4 1' : undefined}
      />
    </Svg>
  );
}
