import { format } from 'date-fns';
import React from 'react';
import { Pressable, View } from 'react-native';
import { fromKey, formatShort } from '@/domain/dates';
import type { DateKey } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { BodyStrong, Meta } from './Text';

export function DateStrip({
  days,
  selected,
  onSelect,
  reviewed,
}: {
  days: DateKey[];
  selected: DateKey;
  onSelect(k: DateKey): void;
  reviewed: Record<DateKey, boolean>;
}) {
  const { colors, fonts } = useTheme();
  return (
    <View accessibilityLabel={t('muhasabah.dayStrip')} style={{ flexDirection: 'row', gap: 6 }}>
      {days.map((d) => {
        const isSel = d === selected;
        const done = !!reviewed[d];
        const dt = fromKey(d);
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityState={{ selected: isSel }}
            accessibilityLabel={`${formatShort(d)}, ${done ? t('muhasabah.dayReviewed') : t('muhasabah.dayNotReviewed')}`}
            onPress={() => onSelect(d)}
            style={({ pressed }) => ({
              flex: 1,
              minWidth: 0,
              height: 74,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderBottomLeftRadius: 12,
              borderBottomRightRadius: 12,
              borderWidth: 1,
              borderColor: isSel ? colors.brass : colors.line,
              backgroundColor: isSel ? colors.brass : colors.card,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Meta color={isSel ? 'onBrass' : 'text'} style={{ fontSize: 10.5, fontFamily: fonts.bold, opacity: 0.85 }}>
              {format(dt, 'EEE')}
            </Meta>
            <BodyStrong color={isSel ? 'onBrass' : 'text'} style={{ fontSize: 18, fontFamily: fonts.extrabold }}>
              {format(dt, 'd')}
            </BodyStrong>
            <Star size={9} fill={done ? colors.masjid : 'none'} stroke={done ? undefined : colors.uncheck} strokeWidth={1.4} />
          </Pressable>
        );
      })}
    </View>
  );
}
