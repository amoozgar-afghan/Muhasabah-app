import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Tag } from './Text';

export type PillVariant = 'obligatory' | 'extra' | 'planned' | 'saved' | 'neutral';

export function Pill({ label, variant }: { label: string; variant: PillVariant }) {
  const { colors } = useTheme();
  const spec = {
    obligatory: { fg: colors.brass, bg: 'transparent', bd: colors.brass },
    extra: { fg: colors.extraTag, bg: 'transparent', bd: colors.alone + '99' },
    planned: { fg: colors.onBrass, bg: colors.brass, bd: colors.brass },
    saved: { fg: colors.masjid, bg: colors.masjid + '1F', bd: 'transparent' },
    neutral: { fg: colors.muted, bg: 'transparent', bd: colors.border },
  }[variant];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: spec.bd,
        backgroundColor: spec.bg,
      }}
    >
      <Tag style={{ color: spec.fg }}>{label}</Tag>
    </View>
  );
}
