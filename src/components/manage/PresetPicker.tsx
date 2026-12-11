import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { presetToItem } from '@/domain/presets';
import { scheduleSummary } from '@/domain/schedule';
import { customLibrary, matchesCustom, needsScheduleSheet } from '@/domain/manage-presets';
import { confirmAction } from '@/platform/confirm';
import type { Item, ItemKind, Preset } from '@/domain/types';
import { t } from '@/i18n/t';
import { useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { Search, X, ChevronRight, Plus } from '../icons';
import { PresetRow } from '../PresetRow';
import { Sheet } from '../Sheet';
import { Body, BodyStrong, Meta } from '../Text';

export function PresetPicker({
  kind,
  chips,
  presets,
  filter,
}: {
  kind: ItemKind;
  chips: string[];
  presets: Preset[];
  filter(chip: string, query: string): Preset[];
}) {
  const { colors } = useTheme();
  const today = useToday();
  const items = useAppStore((s) => s.items);
  const addPreset = useAppStore((s) => s.addPreset);
  const [query, setQuery] = useState('');
  const [chip, setChip] = useState('all');

  const addedIds = useMemo(() => {
    const set = new Set<string>();
    for (const i of Object.values(items)) if (i.presetId && !i.deletedAt) set.add(i.presetId);
    return set;
  }, [items]);
  const list = useMemo(() => filter(chip, query), [filter, chip, query]);
  const own = useMemo(
    () => (chip === 'all' ? customLibrary(items, kind).filter((c) => matchesCustom(c.item, query)) : []),
    [items, kind, chip, query],
  );

  const removeItem = (id: string, title: string) =>
    confirmAction({
      title: t('myList.removeTitle', { title }),
      body: t('myList.removeBody'),
      confirmText: t('myList.remove'),
      onConfirm: () => useAppStore.getState().deleteItem(id),
    });
  const presetItemId = (presetId: string) =>
    Object.values(items).find((i) => i.presetId === presetId && !i.deletedAt)?.id;
  const zikr = kind === 'zikr';

  const when = (p: Preset) =>
    zikr && p.pickerCategory
      ? t(`myList.picker.when.${p.pickerCategory}`)
      : scheduleSummary(presetToItem(p, today, 0, 'preview', 0) as Item);

  const add = (p: Preset) => {
    const id = addPreset(p.id);
    if (id && needsScheduleSheet(p.id)) {
      router.push({ pathname: '/schedule/[id]', params: { id, from: 'add' } });
    }
  };

  return (
    <Sheet
      title={t(zikr ? 'myList.picker.addZikrTitle' : 'myList.picker.addDeedTitle')}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('myList.picker.close')}
        onPress={() => router.back()}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 44,
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}
      >
        <X size={18} color={colors.text} />
      </Pressable>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 48,
          borderRadius: 14,
          backgroundColor: colors.bg,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 14,
        }}
      >
        <Search size={18} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel={t(zikr ? 'myList.picker.searchLabelZikr' : 'myList.picker.searchLabelDeed')}
          placeholder={t(zikr ? 'myList.picker.searchZikr' : 'myList.picker.searchDeed')}
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          style={{ flex: 1, color: colors.text, fontSize: 14 }}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/add/custom', params: { kind } })}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          padding: 12,
          borderRadius: 16,
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: colors.brass,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: colors.brass + '26',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Plus size={20} color={colors.brass} />
        </View>
        <View style={{ flex: 1 }}>
          <BodyStrong style={{ fontSize: 15 }}>
            {t(zikr ? 'myList.picker.writeZikr' : 'myList.picker.writeDeed')}
          </BodyStrong>
          <Meta>{t(zikr ? 'myList.picker.writeZikrSub' : 'myList.picker.writeDeedSub')}</Meta>
        </View>
        <ChevronRight size={18} color={colors.brass} />
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {chips.map((c) => {
          const on = c === chip;
          return (
            <Pressable
              key={c}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setChip(c)}
              style={{
                minHeight: 44,
                paddingHorizontal: 14,
                borderRadius: 999,
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: on ? colors.text : colors.border,
                backgroundColor: on ? colors.text : 'transparent',
              }}
            >
              <BodyStrong color={on ? 'bg' : 'text'} style={{ fontSize: 12.5 }}>
                {t(`myList.picker.chip.${c}`)}
              </BodyStrong>
            </Pressable>
          );
        })}
      </ScrollView>

      {own.length > 0 ? (
        <View>
          <Meta style={{ fontFamily: undefined, marginBottom: 2 }}>{t('myList.picker.yourOwn')}</Meta>
          {own.map((c, i) => (
            <PresetRow
              key={c.item.id}
              first={i === 0}
              title={c.item.title}
              arabic={c.item.arabic}
              when={scheduleSummary(c.item)}
              added={c.added}
              onAdd={() => useAppStore.getState().restoreItem(c.item.id)}
              onRemove={() => removeItem(c.item.id, c.item.title)}
            />
          ))}
        </View>
      ) : null}

      <View>
        {own.length > 0 && list.length > 0 ? (
          <Meta style={{ fontFamily: undefined, marginBottom: 2 }}>{t('myList.picker.suggested')}</Meta>
        ) : null}
        {list.length === 0 && own.length === 0 ? <Body color="muted">{t('myList.picker.none')}</Body> : null}
        {list.map((p, i) => (
          <PresetRow
            key={p.id}
            first={i === 0}
            title={p.title}
            arabic={p.arabic}
            when={when(p)}
            added={addedIds.has(p.id)}
            onAdd={() => add(p)}
            onRemove={() => {
              const id = presetItemId(p.id);
              if (id) removeItem(id, p.title);
            }}
          />
        ))}
      </View>
    </Sheet>
  );
}
