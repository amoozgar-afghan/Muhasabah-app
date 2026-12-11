import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { scheduleSummary } from '@/domain/schedule';
import type { Item } from '@/domain/types';
import { t } from '@/i18n/t';
import { confirmAction } from '@/platform/confirm';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { Arabic, BodyStrong, Meta } from '../Text';
import { Pill } from '../Pill';
import { Toggle } from '../Toggle';
import { Trash } from '../icons';

/** Day view of My List: the toggle puts the item on/off the list for the chosen day(s). */
export interface DayToggle {
  state: 'all' | 'none' | 'some';
  week: boolean;
  onChange(on: boolean): void;
}

export function ManageItemRow({ item, first, day }: { item: Item; first: boolean; day?: DayToggle }) {
  const { colors } = useTheme();
  const setItemActive = useAppStore((s) => s.setItemActive);
  const remove = () =>
    confirmAction({
      title: t('myList.removeTitle', { title: item.title }),
      body: t('myList.removeBody'),
      confirmText: t('myList.remove'),
      onConfirm: () => useAppStore.getState().deleteItem(item.id),
    });
  const base = scheduleSummary(item);
  const summary = day?.state === 'some' ? `${base} · ${t('myList.someDays')}` : base;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${summary}${item.active ? '' : ', ' + t('myList.paused')}`}
        onPress={() => router.push(`/item/${item.id}`)}
        style={{ flex: 1, paddingVertical: 14, gap: 3, minHeight: 44, opacity: item.active ? 1 : 0.6 }}
      >
        <BodyStrong style={{ fontSize: 14.5 }}>{item.title}</BodyStrong>
        {item.arabic ? <Arabic numberOfLines={2}>{item.arabic}</Arabic> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <Pill
            label={t(item.category === 'obligatory' ? 'myList.obligatory' : 'myList.extra')}
            variant={item.category === 'obligatory' ? 'obligatory' : 'extra'}
          />
          <Meta>{item.active ? summary : `${summary} · ${t('myList.paused')}`}</Meta>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('myList.removeA11y', { title: item.title })}
        onPress={remove}
        hitSlop={4}
        style={({ pressed }) => ({ width: 40, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
      >
        <Trash size={19} color={colors.muted} />
      </Pressable>
      {day ? (
        <Toggle
          value={day.state === 'all'}
          disabled={!item.active}
          onChange={(v) => day.onChange(day.state === 'some' ? true : v)}
          accessibilityLabel={t(day.week ? 'myList.onWeekLabel' : 'myList.onDayLabel', { title: item.title })}
        />
      ) : (
        <Toggle
          value={item.active}
          onChange={(v) => setItemActive(item.id, v)}
          accessibilityLabel={t('myList.toggleLabel', { title: item.title })}
        />
      )}
    </View>
  );
}
