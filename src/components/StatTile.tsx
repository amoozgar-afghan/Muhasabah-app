import React from 'react';
import { View } from 'react-native';
import type { PrayerStatus } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Big, Meta, Tag } from './Text';

export function StatTile({ status, count, pct }: { status: PrayerStatus; count: number; pct: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${t(`report.${status}`)}: ${count}, ${pct}%`}
      style={{
        flex: 1,
        borderRadius: 14,
        padding: 10,
        borderWidth: 1,
        borderColor: colors[status] + '59',
      }}
    >
      <Tag style={{ color: colors[status] }}>{t(`report.${status}`)}</Tag>
      <Big style={{ fontSize: 22, lineHeight: 28 }}>{count}</Big>
      <Meta style={{ fontSize: 11 }}>{pct}%</Meta>
    </View>
  );
}
