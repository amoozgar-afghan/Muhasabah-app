import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { Sheet } from '@/components/Sheet';
import { Body, BodyStrong, Meta, Tag } from '@/components/Text';
import { calFormatShort } from '@/domain/calendar';
import { diffDays, fromKey, toKey } from '@/domain/dates';
import { isValidCustom, resolveRange } from '@/domain/daily-report';
import { presetRange, type RangePreset } from '@/domain/report';
import type { DateKey } from '@/domain/types';
import { t } from '@/i18n/t';
import { useCalOpts, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useReportRange } from '@/store/reportRange';
import { useTheme } from '@/theme/ThemeProvider';
import { WebPickerInput } from '@/platform/WebPickerInput';

const PRESETS: RangePreset[] = ['thisWeek', 'lastWeek', 'thisMonth', 'lastMonth', 'last30'];

export default function ReportRangeSheet() {
  const { colors } = useTheme();
  const router = useRouter();
  const today = useToday();
  const weekStartsOn = useAppStore((s) => s.settings.weekStartsOn);
  const cal = useCalOpts();
  const store = useReportRange();
  const initial = resolveRange(store, today, weekStartsOn, cal);
  const [from, setFrom] = useState<DateKey>(initial.from);
  const [to, setTo] = useState<DateKey>(initial.to > today ? today : initial.to);
  const valid = isValidCustom(from, to, today);
  const n = valid ? diffDays(to, from) + 1 : 0;

  const pickDate = (which: 'from' | 'to') => {
    const cur = which === 'from' ? from : to;
    if (Platform.OS !== 'android') return;
    DateTimePickerAndroid.open({
      value: fromKey(cur),
      mode: 'date',
      maximumDate: fromKey(today),
      onChange: (_e, d) => {
        if (!d) return;
        const k = toKey(d);
        if (which === 'from') setFrom(k);
        else setTo(k);
      },
    });
  };

  const row = (label: string, which: 'from' | 'to', value: DateKey) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 52,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Tag>{label}</Tag>
      {Platform.OS === 'web' ? (
        <WebPickerInput
          mode="date"
          label={label}
          value={value}
          max={today}
          onChange={(k) => (which === 'from' ? setFrom(k) : setTo(k))}
        />
      ) : Platform.OS === 'android' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${calFormatShort(value, cal)}`}
          onPress={() => pickDate(which)}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <BodyStrong color="brass">{calFormatShort(value, cal)}</BodyStrong>
        </Pressable>
      ) : (
        <DateTimePicker
          value={fromKey(value)}
          mode="date"
          display="compact"
          maximumDate={fromKey(today)}
          onChange={(_e, d) => {
            if (!d) return;
            if (which === 'from') setFrom(toKey(d));
            else setTo(toKey(d));
          }}
        />
      )}
    </View>
  );

  return (
    <Sheet
      title={t('report.rangeTitle')}
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !valid }}
          disabled={!valid}
          onPress={() => {
            store.set({ mode: 'custom', from, to, anchor: to });
            router.back();
          }}
          style={({ pressed }) => ({
            minHeight: 50,
            borderRadius: 16,
            backgroundColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: !valid ? 0.4 : pressed ? 0.7 : 1,
          })}
        >
          <BodyStrong color="onBrass" style={{ fontSize: 15 }}>
            {n === 1 ? t('report.showReportOne') : t('report.showReport', { n: valid ? n : '' })}
          </BodyStrong>
        </Pressable>
      }
    >
      <View style={{ gap: 8 }}>
        <Meta>{t('report.quickPicks')}</Meta>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {PRESETS.map((p) => {
            const r = presetRange(p, today, weekStartsOn, cal);
            const on = r.from === from && r.to === to;
            return (
              <Pressable
                key={p}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  setFrom(r.from);
                  setTo(r.to);
                }}
                style={({ pressed }) => ({
                  minHeight: 44,
                  paddingHorizontal: 16,
                  borderRadius: 999,
                  borderWidth: 1.5,
                  borderColor: on ? colors.brass : colors.border,
                  backgroundColor: on ? colors.brass : 'transparent',
                  justifyContent: 'center',
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Body color={on ? 'onBrass' : 'text'}>{t(`report.${p}`)}</Body>
              </Pressable>
            );
          })}
        </View>
      </View>
      {row(t('report.from'), 'from', from)}
      {row(t('report.to'), 'to', to)}
      {!valid ? <Meta color="missed">{t('report.invalidRange')}</Meta> : null}
    </Sheet>
  );
}
