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
  onRemove,
}: {
  title: string;
  arabic?: string;
  when: string;
  added: boolean;
  first?: boolean;
  onAdd(): void;
  /** When set, the "Added" mark becomes a button that takes the item off the list again. */
  onRemove?: () => void;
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={onRemove ? t('myList.picker.removeA11y', { title }) : t('myList.picker.added')}
          accessibilityHint={onRemove ? t('myList.picker.removeHint') : undefined}
          disabled={!onRemove}
          onPress={onRemove}
          style={({ pressed }) => ({
            minHeight: 44,
            paddingHorizontal: 10,
            borderRadius: 14,
            borderWidth: onRemove ? 1 : 0,
            borderColor: colors.line,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Check size={14} color={colors.masjid} />
          <BodyStrong color="masjid" style={{ fontSize: 12 }}>
            {t('myList.picker.added')}
          </BodyStrong>
          {onRemove ? (
            <BodyStrong color="muted" style={{ fontSize: 12 }}>
              {' · '}
              {t('myList.picker.remove')}
            </BodyStrong>
          ) : null}
        </Pressable>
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
