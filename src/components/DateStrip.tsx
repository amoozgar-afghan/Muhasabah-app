import { format } from 'date-fns';
import React from 'react';
import { Pressable, View } from 'react-native';
import { fromKey, formatShort } from '@/domain/dates';
import type { DateKey } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Plus } from './icons';
import { Star } from './Star';
import { BodyStrong, Meta } from './Text';

export function DateStrip({
  days,
  selected,
  onSelect,
  reviewed,
  onAddEarlier,
}: {
  days: DateKey[];
  selected: DateKey;
  onSelect(k: DateKey): void;
  reviewed: Record<DateKey, boolean>;
  /** Shown as a "+ Earlier" chip at the start of the strip while an earlier day can be added. */
  onAddEarlier?: () => void;
}) {
  const { colors, fonts } = useTheme();
  // Cells keep the 7-across size even when fewer days are shown (fresh start).
  const cellMax = 64;
  return (
    <View accessibilityLabel={t('muhasabah.dayStrip')} style={{ flexDirection: 'row', gap: 6 }}>
      {onAddEarlier ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('muhasabah.earlierDayAria')}
          onPress={onAddEarlier}
          style={({ pressed }) => ({
            flex: 1,
            minWidth: 0,
            maxWidth: cellMax,
            height: 74,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
            borderWidth: 1,
            borderStyle: 'dashed',
            borderColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Plus size={16} color={colors.brass} />
          <Meta color="brass" style={{ fontSize: 9.5, fontFamily: fonts.bold }} numberOfLines={1}>
            {t('muhasabah.earlierDay')}
          </Meta>
        </Pressable>
      ) : null}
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
              maxWidth: cellMax,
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
