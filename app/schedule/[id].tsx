import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Sheet } from '@/components/Sheet';
import { Arabic, BodyStrong, Meta } from '@/components/Text';
import { Toggle } from '@/components/Toggle';
import { WeekdayChips } from '@/components/WeekdayChips';
import { DateRow } from '@/components/manage/DateRow';
import {
  buildSchedulePatch,
  initialSchedState,
  isSchedValid,
  schedKind,
  schedModes,
  type SchedMode,
  type SchedState,
} from '@/domain/manage-schedule';
import type { Item } from '@/domain/types';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

function Radio({
  label,
  sub,
  selected,
  onPress,
}: {
  label: string;
  sub: string;
  selected: boolean;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: selected ? colors.brass : colors.border,
        backgroundColor: selected ? colors.brass + '1F' : colors.bg,
      }}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: selected ? colors.brass : colors.muted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? (
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brass }} />
        ) : null}
      </View>
      <View style={{ flex: 1 }}>
        <BodyStrong style={{ fontSize: 14.5 }}>{label}</BodyStrong>
        <Meta>{sub}</Meta>
      </View>
    </Pressable>
  );
}

function ScheduleForm({ item, fromAdd }: { item: Item; fromAdd: boolean }) {
  const { colors } = useTheme();
  const updateItem = useAppStore((s) => s.updateItem);
  const kind = schedKind(item);
  const [s, setS] = useState<SchedState>(() => initialSchedState(kind, item));
  const [allowQada, setAllowQada] = useState(item.allowQada);
  const valid = isSchedValid(s);
  const night = kind === 'tahajjud';

  const text = (m: SchedMode): { label: string; sub: string } => {
    if (m === 'choose') {
      return night
        ? { label: t('item.sched.chooseNights'), sub: t('item.sched.chooseNightsSub') }
        : { label: t('item.sched.choose'), sub: t('item.sched.chooseSub') };
    }
    if (m === 'every') {
      return night
        ? { label: t('item.sched.everyNight'), sub: t('item.sched.everyNightSub') }
        : { label: t('item.sched.every'), sub: t('item.sched.everySub') };
    }
    return { label: t(`item.sched.${m}`), sub: t(`item.sched.${m}Sub`) };
  };

  const save = () => {
    if (!valid) return;
    updateItem(item.id, { ...buildSchedulePatch(kind, s), allowQada });
    if (fromAdd) router.dismissAll();
    else router.back();
  };

  return (
    <Sheet
      title={item.title}
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !valid }}
          onPress={save}
          style={{
            minHeight: 54,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.brass,
            opacity: valid ? 1 : 0.4,
          }}
        >
          <BodyStrong color="onBrass" style={{ fontSize: 16 }}>
            {t('item.sched.save')}
          </BodyStrong>
        </Pressable>
      }
    >
      {item.arabic ? <Arabic>{item.arabic}</Arabic> : null}
      <Meta>{t(kind === 'fasting' ? 'item.sched.howOften' : 'item.sched.howOftenNight')}</Meta>
      <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
        {schedModes(kind).map((m) => {
          const { label, sub } = text(m);
          return (
            <Radio key={m} label={label} sub={sub} selected={s.mode === m} onPress={() => setS({ ...s, mode: m })} />
          );
        })}
      </View>

      {s.mode === 'period' ? (
        <View style={{ gap: 10 }}>
          <DateRow
            label={t('item.sched.from')}
            value={s.startDate}
            onChange={(k) => setS({ ...s, startDate: k, endDate: s.endDate && s.endDate < k ? k : s.endDate })}
          />
          <DateRow
            label={t('item.sched.to')}
            value={s.endDate}
            minimum={s.startDate}
            emptyLabel={t('item.sched.pickEnd')}
            onChange={(k) => setS({ ...s, endDate: k })}
          />
        </View>
      ) : null}
      {s.mode === 'choose' ? (
        <View style={{ gap: 6 }}>
          <WeekdayChips value={s.days} onChange={(days) => setS({ ...s, days })} />
          {s.days.length === 0 ? <Meta color="missed">{t('item.pickDays')}</Meta> : null}
        </View>
      ) : null}

      {kind !== 'tahajjud' && (kind === 'fasting' || item.kind === 'deed') ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <BodyStrong>{t(kind === 'fasting' ? 'item.sched.qadaFast' : 'item.sched.qadaGeneric')}</BodyStrong>
            {kind === 'fasting' ? <Meta>{t('item.sched.qadaFastHint')}</Meta> : null}
          </View>
          <Toggle
            value={allowQada}
            onChange={setAllowQada}
            accessibilityLabel={t(kind === 'fasting' ? 'item.sched.qadaFast' : 'item.sched.qadaGeneric')}
          />
        </View>
      ) : null}
    </Sheet>
  );
}

export default function ScheduleScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const item = useAppStore((s) => s.items[id]);
  if (!item || item.deletedAt) {
    return (
      <Sheet>
        <Meta>{t('item.notFound')}</Meta>
      </Sheet>
    );
  }
  return <ScheduleForm key={item.id} item={item} fromAdd={from === 'add'} />;
}
