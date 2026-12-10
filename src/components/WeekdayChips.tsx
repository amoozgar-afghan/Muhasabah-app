import React from 'react';
import { Pressable, View } from 'react-native';
import type { Weekday } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { BodyStrong } from './Text';

const ORDER: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

export function WeekdayChips({
  value,
  onChange,
}: {
  value: Weekday[];
  onChange(days: Weekday[]): void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {ORDER.map((d) => {
        const on = value.includes(d);
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityLabel={t(`item.daysFull.${d}`)}
            accessibilityState={{ selected: on }}
            onPress={() => {
              const next = on ? value.filter((x) => x !== d) : [...value, d];
              onChange(next.sort((a, b) => a - b) as Weekday[]);
            }}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 22,
              borderBottomLeftRadius: 10,
              borderBottomRightRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: on ? colors.brass : colors.border,
              backgroundColor: on ? colors.brass : colors.bg,
            }}
          >
            <BodyStrong color={on ? 'onBrass' : 'muted'}>{t(`item.daysLetter.${d}`)}</BodyStrong>
          </Pressable>
        );
      })}
    </View>
  );
}
