import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { PrayerStatus } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { BodyStrong, Tag } from './Text';

const OPTIONS: { key: PrayerStatus; sub: string }[] = [
  { key: 'masjid', sub: 'muhasabah.masjidSub' },
  { key: 'alone', sub: 'muhasabah.aloneSub' },
  { key: 'missed', sub: 'muhasabah.missedSub' },
];

/** Rendered inside the prayers card, under the row of 5 columns. Caret points at column `anchorIndex`. */
export function StatusPopover({
  visible,
  anchorIndex,
  current,
  onPick,
  onClose,
}: {
  visible: boolean;
  anchorIndex: 0 | 1 | 2 | 3 | 4;
  current: PrayerStatus | null;
  onPick(s: PrayerStatus | null): void;
  onClose(): void;
}) {
  const { colors, radius } = useTheme();
  const [width, setWidth] = useState(0);
  if (!visible) return null;
  const caretLeft = width > 0 ? (width / 5) * (anchorIndex + 0.5) - 7 : 0;
  return (
    <View
      accessibilityViewIsModal={false}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{
        marginTop: 14,
        backgroundColor: colors.popover,
        borderRadius: radius.popover,
        padding: 8,
        flexDirection: 'row',
        gap: 8,
        shadowColor: '#000',
        shadowOpacity: 0.4,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 14 },
        elevation: 8,
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -7,
          start: caretLeft,
          width: 14,
          height: 14,
          backgroundColor: colors.popover,
          transform: [{ rotate: '45deg' }],
        }}
      />
      {OPTIONS.map((o) => {
        const isCurrent = current === o.key;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isCurrent }}
            accessibilityLabel={`${t(`status.${o.key}`)}, ${t(o.sub)}`}
            onPress={() => onPick(isCurrent ? null : o.key)}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 54,
              borderRadius: radius.option,
              backgroundColor: colors[o.key],
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
              borderWidth: isCurrent ? 2.5 : 0,
              borderColor: colors.onPopover,
            })}
          >
            <BodyStrong style={{ color: colors.bg, fontSize: 13 }}>{t(`status.${o.key}`)}</BodyStrong>
            <Tag style={{ color: colors.bg, fontSize: 10, textTransform: 'none', letterSpacing: 0, opacity: 0.8 }}>
              {t(o.sub)}
            </Tag>
          </Pressable>
        );
      })}
      {current ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('muhasabah.clear')}, ${t('muhasabah.clearSub')}`}
          onPress={() => onPick(null)}
          style={({ pressed }) => ({
            flex: 0.8,
            minHeight: 54,
            borderRadius: radius.option,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: colors.onPopover,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <BodyStrong style={{ color: colors.onPopover, fontSize: 13 }}>{t('muhasabah.clear')}</BodyStrong>
          <Tag style={{ color: colors.onPopover, fontSize: 10, textTransform: 'none', letterSpacing: 0, opacity: 0.8 }}>
            {t('muhasabah.clearSub')}
          </Tag>
        </Pressable>
      ) : null}
    </View>
  );
}
