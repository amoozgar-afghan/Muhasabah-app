import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, View } from 'react-native';
import { calFormatDay } from '@/domain/calendar';
import { useCalOpts } from '@/store/selectors';
import type { DateKey, Item, ItemId } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Check } from './icons';
import { Body, CardTitle, Meta } from './Text';

/** "Plan for tomorrow" arch card. `date` is the day being planned (selected + 1). */
export function PlanCard({
  date,
  items,
  planned,
  onToggle,
}: {
  date: DateKey;
  items: Item[];
  planned: ItemId[];
  onToggle(id: ItemId): void;
}) {
  const { colors } = useTheme();
  const cal = useCalOpts();
  const count = planned.length;
  return (
    <View
      style={{
        borderWidth: 1.5,
        borderColor: colors.brass + '99',
        borderTopLeftRadius: 120,
        borderTopRightRadius: 120,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        paddingTop: 30,
        paddingHorizontal: 18,
        paddingBottom: 18,
        gap: 12,
        backgroundColor: colors.archFill,
      }}
    >
      <View style={{ alignItems: 'center', gap: 2 }}>
        <CardTitle style={{ fontSize: 21 }}>{t('muhasabah.planTitle')}</CardTitle>
        <Meta>{t('muhasabah.planSub', { date: calFormatDay(date, cal) })}</Meta>
      </View>
      {items.length === 0 ? (
        <Body color="muted" style={{ textAlign: 'center' }}>{t('muhasabah.planEmpty')}</Body>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {items.map((it) => {
            const on = planned.includes(it.id);
            return (
              <Pressable
                key={it.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${it.title}, ${on ? t('muhasabah.planned') : t('muhasabah.notPlanned')}`}
                onPress={() => {
                  Haptics.selectionAsync();
                  onToggle(it.id);
                }}
                style={({ pressed }) => ({
                  minHeight: 44,
                  paddingHorizontal: 14,
                  borderRadius: 999,
                  borderWidth: 1.5,
                  borderColor: on ? colors.brass : colors.border,
                  backgroundColor: on ? colors.brass : 'transparent',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                {on ? <Check size={13} color={colors.onBrass} /> : null}
                <Body color={on ? 'onBrass' : 'text'} style={{ fontSize: 13 }}>{it.title}</Body>
              </Pressable>
            );
          })}
        </View>
      )}
      <Meta style={{ textAlign: 'center' }}>{t('muhasabah.planFooter', { n: count })}</Meta>
    </View>
  );
}
