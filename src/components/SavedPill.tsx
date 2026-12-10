import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Check } from './icons';
import { Meta } from './Text';

// T03: when the store is merged, read `lastSavedAt` from useAppStore and make `at` unnecessary.
export function SavedPill({ at }: { at?: number | null } = {}) {
  const { colors, fonts } = useTheme();
  const lastSavedAt = at ?? null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);
  if (lastSavedAt == null) return null;
  const text =
    now - lastSavedAt < 60_000
      ? t('common.savedJustNow')
      : t('common.savedAt', { time: format(lastSavedAt, 'h:mm a') });
  return (
    <View
      accessibilityRole="text"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: colors.masjid + '1F',
      }}
    >
      <Check size={13} color={colors.masjid} />
      <Meta color="masjid" style={{ fontFamily: fonts.bold }}>{text}</Meta>
    </View>
  );
}
