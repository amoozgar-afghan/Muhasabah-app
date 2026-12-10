import React from 'react';
import { View } from 'react-native';
import type { Item } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { CheckCircle } from './CheckCircle';
import { Star } from './Star';
import { Body, Meta, CardTitle } from './Text';

export function PlanVsDoneCard({ plan }: { plan: { item: Item; done: boolean }[] }) {
  const { colors } = useTheme();
  const done = plan.filter((p) => p.done).length;
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 22, padding: 18, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Star size={12} fill={colors.brass} />
          <CardTitle>{t('home.planTitle')}</CardTitle>
        </View>
        {plan.length > 0 ? <Meta>{t('home.planCount', { done, total: plan.length })}</Meta> : null}
      </View>
      {plan.length === 0 ? (
        <Body color="muted">{t('home.planEmpty')}</Body>
      ) : (
        plan.map((p) => (
          <View
            key={p.item.id}
            accessible
            accessibilityLabel={`${p.item.title}, ${p.done ? t('a11y.done') : t('a11y.notDone')}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 10,
              borderTopWidth: 1,
              borderTopColor: colors.line,
            }}
          >
            <CheckCircle checked={p.done} size={24} />
            <Body style={{ flex: 1 }} numberOfLines={1}>{p.item.title}</Body>
          </View>
        ))
      )}
    </View>
  );
}
