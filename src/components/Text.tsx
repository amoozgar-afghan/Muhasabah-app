import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { Palette } from '@/theme/tokens';

export type TextProps = RNTextProps & { color?: keyof Palette };

function make(
  build: (t: ReturnType<typeof useTheme>) => TextStyle,
  defaultColor: keyof Palette,
  displayName: string,
) {
  const C = ({ color, style, ...rest }: TextProps) => {
    const theme = useTheme();
    return <RNText {...rest} style={[{ color: theme.colors[color ?? defaultColor] }, build(theme), style]} />;
  };
  C.displayName = displayName;
  return C;
}

export const Title = make((t) => ({ fontFamily: t.fonts.title, fontSize: 30 }), 'text', 'Title');
export const CardTitle = make((t) => ({ fontFamily: t.fonts.title, fontSize: 18 }), 'text', 'CardTitle');
export const Big = make((t) => ({ fontFamily: t.fonts.title, fontSize: 48 }), 'text', 'Big');
export const Body = make((t) => ({ fontFamily: t.fonts.semibold, fontSize: 14 }), 'text', 'Body');
export const BodyStrong = make((t) => ({ fontFamily: t.fonts.bold, fontSize: 14 }), 'text', 'BodyStrong');
export const Meta = make((t) => ({ fontFamily: t.fonts.semibold, fontSize: 12 }), 'muted', 'Meta');
export const Tag = make(
  (t) => ({ fontFamily: t.fonts.extrabold, fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase' }),
  'muted',
  'Tag',
);
export const Arabic = make(
  (t) => ({
    fontFamily: t.fonts.arabic,
    fontSize: t.arabicSize,
    lineHeight: Math.round(t.arabicSize * 1.7),
    writingDirection: 'rtl',
  }),
  'arabic',
  'Arabic',
);
