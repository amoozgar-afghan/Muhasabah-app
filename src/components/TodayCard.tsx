import React from 'react';
import { View } from 'react-native';
import type { DayProgress } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Bar } from './Bar';
import { ProgressRing } from './ProgressRing';
import { Body, BodyStrong, Meta } from './Text';

export function TodayCard({
  progress,
  doneTotal,
}: {
  progress: DayProgress;
  doneTotal: { done: number; total: number };
}) {
  const { colors, fonts } = useTheme();
  const rows = [
    { name: t('home.prayers'), r: progress.prayers },
    { name: t('home.azkar'), r: progress.azkar },
    { name: t('home.deeds'), r: progress.deeds },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View
        style={{
          width: 136,
          backgroundColor: colors.card,
          borderRadius: 22,
          padding: 14,
          alignItems: 'center',
          gap: 8,
        }}
      >
        <ProgressRing pct={progress.pct}>
          <BodyStrong style={{ fontSize: 24, fontFamily: fonts.extrabold }}>{progress.pct}%</BodyStrong>
          <Meta style={{ fontSize: 10 }}>{t('home.today')}</Meta>
        </ProgressRing>
        <Meta>{t('home.doneOf', doneTotal)}</Meta>
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        {rows.map((r) => (
          <View
            key={r.name}
            style={{
              flex: 1,
              backgroundColor: colors.card,
              borderRadius: 18,
              paddingVertical: 10,
              paddingHorizontal: 14,
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Body style={{ fontFamily: fonts.bold, fontSize: 13 }}>{r.name}</Body>
              <Meta>{`${r.r.done} / ${r.r.total}`}</Meta>
            </View>
            <Bar value={r.r.done} max={r.r.total} height={6} trackColor="cardInner" />
          </View>
        ))}
      </View>
    </View>
  );
}
