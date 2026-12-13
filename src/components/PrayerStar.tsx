import React from 'react';
import { Pressable, View } from 'react-native';
import { prayerLabelKey } from '@/domain/prayer-label';
import type { DateKey, PrayerName, PrayerStatus } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Mosque, Person, X } from './icons';
import { Star } from './Star';
import { BodyStrong, Meta } from './Text';

export function PrayerStar({
  prayer,
  status,
  onPress,
  selected,
  date,
}: {
  prayer: PrayerName;
  /** The day shown: Dhuhr on a Friday is labelled Jumu'ah. */
  date?: DateKey;
  status: PrayerStatus | null;
  onPress(): void;
  selected: boolean;
}) {
  const { colors } = useTheme();
  const name = t(`prayers.${prayerLabelKey(prayer, date)}`);
  const statusLabel = status ? t(`status.${status}`) : t('muhasabah.tap');
  const color = status ? colors[status] : colors.muted;
  const ring = selected ? { borderWidth: 4, borderColor: colors.brass + '80' } : null;
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('muhasabah.prayerAria', {
          prayer: name,
          status: status ? t(`status.${status}`).toLowerCase() : t('muhasabah.notMarked'),
        })}
        onPress={onPress}
        style={({ pressed }) => ({
          width: 56,
          height: 56,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        })}
      >
        {status ? (
          <View
            style={[
              {
                position: 'absolute',
                top: 3,
                bottom: 3,
                start: 3,
                end: 3,
                borderRadius: 999,
                backgroundColor: colors[status],
                alignItems: 'center',
                justifyContent: 'center',
              },
              ring,
            ]}
          >
            {status === 'masjid' ? <Mosque size={24} color={colors.bg} /> : null}
            {status === 'alone' ? <Person size={24} color={colors.bg} /> : null}
            {status === 'missed' ? <X size={22} color={colors.bg} /> : null}
          </View>
        ) : (
          <View style={{ position: 'absolute' }}>
            <Star
              size={56}
              fill={selected ? colors.brass + '40' : 'none'}
              stroke={colors.brass}
              strokeWidth={0.8}
              dashed
            />
          </View>
        )}
      </Pressable>
      <BodyStrong style={{ fontSize: 12.5 }}>{name}</BodyStrong>
      <Meta style={{ color, marginTop: -4, fontSize: 11 }}>{statusLabel}</Meta>
    </View>
  );
}
