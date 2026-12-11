import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Sheet } from '@/components/Sheet';
import { BodyStrong, Meta } from '@/components/Text';
import { clampBase } from '@/domain/manage-qada';
import { PRAYERS, type PrayerName, type QadaTarget } from '@/domain/types';
import { confirmAction } from '@/platform/confirm';
import { t } from '@/i18n/t';
import { useItems } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

export default function QadaAddScreen() {
  const { colors, fonts } = useTheme();
  const deeds = useItems('deed');
  const addBase = useAppStore((s) => s.qadaAddBase);
  const setBase = useAppStore((s) => s.qadaSetBase);
  const params = useLocalSearchParams<{ target?: string }>();
  // Edit mode: opened from a Qada row to change or remove its older entries.
  const editTarget = params.target as QadaTarget | undefined;
  const currentBase = useAppStore((s) =>
    !editTarget
      ? 0
      : (PRAYERS as readonly string[]).includes(editTarget)
        ? s.qada.prayerBase[editTarget as PrayerName]
        : (s.qada.itemBase[editTarget] ?? 0),
  );
  const targets = useMemo(
    () => [
      ...PRAYERS.map((p) => ({ key: p as QadaTarget, label: t(`prayers.${p}`) })),
      ...deeds.filter((d) => d.allowQada).map((d) => ({ key: d.id as QadaTarget, label: d.title })),
    ],
    [deeds],
  );
  const [target, setTarget] = useState<QadaTarget>(editTarget ?? 'fajr');
  const [n, setN] = useState(editTarget ? currentBase : 1);
  const editing = !!editTarget;
  const min = editing ? 0 : 1;
  const clamp = (v: number) => (editing ? Math.max(0, Math.min(999, Math.round(v))) : clampBase(v));
  const itemTitle = useAppStore((s) => (editTarget ? s.items[editTarget]?.title : undefined));
  const editLabel = targets.find((x) => x.key === editTarget)?.label ?? itemTitle ?? '';

  const stepBtn = (label: string, a11y: string, next: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => setN(clamp(next))}
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.cardInner,
      }}
    >
      <BodyStrong style={{ fontSize: 20 }}>{label}</BodyStrong>
    </Pressable>
  );

  return (
    <Sheet
      title={editing ? t('qada.editTitle', { title: editLabel }) : t('qada.addTitle')}
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (editing) setBase(target, n);
            else addBase(target, n);
            router.back();
          }}
          style={{
            minHeight: 54,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.brass,
          }}
        >
          <BodyStrong color="onBrass" style={{ fontSize: 16 }}>
            {editing ? t('qada.saveCta') : t('qada.addCta', { n })}
          </BodyStrong>
        </Pressable>
      }
    >
      <Meta>{editing ? t('qada.editHint') : t('qada.addHint')}</Meta>
      {editing ? null : <Meta>{t('qada.pick')}</Meta>}
      {editing ? null : (
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {targets.map((x) => {
          const on = x.key === target;
          return (
            <Pressable
              key={x.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setTarget(x.key)}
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
              <BodyStrong color={on ? 'bg' : 'text'}>{x.label}</BodyStrong>
            </Pressable>
          );
        })}
      </View>
      )}
      <Meta>{t('qada.howMany')}</Meta>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 6,
          backgroundColor: colors.bg,
          borderRadius: 14,
          padding: 4,
        }}
      >
        {stepBtn('−', t('qada.fewer'), n - 1)}
        <TextInput
          accessibilityLabel={t('qada.count')}
          keyboardType="number-pad"
          value={String(n)}
          onChangeText={(v) => setN(clamp(parseInt(v.replace(/\D/g, ''), 10) || min))}
          style={{ width: 60, textAlign: 'center', color: colors.text, fontFamily: fonts.bold, fontSize: 17 }}
        />
        {stepBtn('+', t('qada.more'), n + 1)}
      </View>
      {editing && currentBase > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            confirmAction({
              title: t('qada.removeOlderTitle', { title: editLabel }),
              body: t('qada.removeOlderBody', { n: currentBase }),
              confirmText: t('qada.removeOlder'),
              onConfirm: () => {
                setBase(target, 0);
                router.back();
              },
            })
          }
          style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
        >
          <BodyStrong color="missed">{t('qada.removeOlder')}</BodyStrong>
        </Pressable>
      ) : null}
    </Sheet>
  );
}
