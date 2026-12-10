import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { t } from '@/i18n/t';
import { Check, Plus } from './icons';
import { Arabic, BodyStrong, Meta } from './Text';

export function PresetRow({
  title,
  arabic,
  when,
  added,
  first,
  onAdd,
}: {
  title: string;
  arabic?: string;
  when: string;
  added: boolean;
  first?: boolean;
  onAdd(): void;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <BodyStrong>{title}</BodyStrong>
        {arabic ? <Arabic numberOfLines={2}>{arabic}</Arabic> : null}
        <Meta>{when}</Meta>
      </View>
      {added ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Check size={14} color={colors.masjid} />
          <BodyStrong color="masjid" style={{ fontSize: 12 }}>
            {t('myList.picker.added')}
          </BodyStrong>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('myList.picker.addA11y', { title })}
          onPress={onAdd}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Plus size={18} color={colors.onBrass} />
        </Pressable>
      )}
    </View>
  );
}
