import React from 'react';
import { Pressable, View } from 'react-native';
import type { DueStatus, Item } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { CheckCircle } from './CheckCircle';
import { Pill } from './Pill';
import { StepDots } from './StepDots';
import { Arabic, Body, BodyStrong, Meta } from './Text';

export function ItemRow({
  item,
  status,
  onPress,
  planned,
  subtitle,
}: {
  item: Item;
  status: DueStatus;
  onPress(): void;
  planned?: boolean;
  subtitle?: string;
}) {
  const { colors } = useTheme();
  const elsewhere = status.kind === 'flexible' && status.doneElsewhere;
  const multi = status.kind === 'fixed' && status.target > 1;
  const done = status.done;
  const target = status.target;
  const complete = done >= target;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('muhasabah.itemAria', { title: item.title, done, target })}
      accessibilityState={{ disabled: elsewhere }}
      disabled={elsewhere}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        minHeight: 62,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        opacity: elsewhere ? 0.5 : pressed ? 0.7 : 1,
      })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <BodyStrong numberOfLines={1} style={{ flexShrink: 1 }}>{item.title}</BodyStrong>
          {item.reps && item.reps > 1 ? (
            <Meta color="brass" style={{ fontFamily: undefined }}>{t('muhasabah.reps', { n: item.reps })}</Meta>
          ) : null}
          {planned ? <Pill label={t('muhasabah.planned')} variant="planned" /> : null}
        </View>
        {subtitle ? <Meta numberOfLines={1}>{subtitle}</Meta> : null}
        {item.arabic ? <Arabic numberOfLines={1}>{item.arabic}</Arabic> : null}
      </View>
      {multi ? (
        <View style={{ alignItems: 'flex-end', gap: 5 }}>
          <StepDots done={done} total={target} />
          <Meta style={{ fontSize: 10.5 }}>{t('muhasabah.countText', { done, target })}</Meta>
        </View>
      ) : (
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <CheckCircle checked={complete || elsewhere} />
          {elsewhere ? <Body color="muted" style={{ fontSize: 10.5 }}>{t(item.schedule.type === 'monthlyAny' ? 'muhasabah.doneThisMonth' : 'muhasabah.doneThisWeek')}</Body> : null}
        </View>
      )}
    </Pressable>
  );
}
