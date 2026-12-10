import React from 'react';
import { View } from 'react-native';
import type { Report, StripCell } from '@/domain/report';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Bar } from './Bar';
import { Body, BodyStrong } from './Text';
import { Star } from './Star';

export function AzkarStrip({ row }: { row: Report['azkar'][number] }) {
  const { colors } = useTheme();
  const fill = (c: StripCell) =>
    c === 'done' ? colors.brass : c === 'partial' ? colors.brass + '66' : c === 'none' ? colors.empty : 'none';
  const long = row.strip.length > 10;
  return (
    <View
      accessible
      accessibilityLabel={t('report.azkarAria', { title: row.item.title, done: row.daysDone, due: row.daysDue })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 28 }}
    >
      <Body style={{ flex: 1 }} numberOfLines={1}>{row.item.title}</Body>
      {long ? (
        <View style={{ width: 110 }}>
          <Bar value={row.daysDone} max={row.daysDue} height={7} trackColor="cardInner" />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {row.strip.map((c, i) => (
            <Star
              key={i}
              size={13}
              fill={fill(c)}
              stroke={c === 'notDue' ? colors.emptyCell : undefined}
              strokeWidth={1}
            />
          ))}
        </View>
      )}
      <BodyStrong style={{ minWidth: 34, textAlign: 'right', fontSize: 13 }}>
        {`${row.daysDone}/${row.daysDue}`}
      </BodyStrong>
    </View>
  );
}
