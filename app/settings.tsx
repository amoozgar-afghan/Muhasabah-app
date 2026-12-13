import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ChevronLeft } from '@/components/icons';
import { OptionModal, type Option } from '@/components/manage/OptionModal';
import { SettingsRow } from '@/components/SettingsRow';
import { StarWatermark } from '@/components/StarWatermark';
import { showToast } from '@/components/Toast';
import { Meta, Title } from '@/components/Text';
import { calFormatFull, CALENDARS } from '@/domain/calendar';
import { formatHijri, toHijri } from '@/domain/hijri';
import {
  ARABIC_SIZES,
  formatTime,
  HIJRI_OFFSETS,
  LOCK_AFTER,
  THEMES,
  WEEK_STARTS,
} from '@/domain/manage-settings';
import type { Settings } from '@/domain/types';
import { GuideTarget } from '@/features/guide/GuideTarget';
import { enableLock, LOCK_SUPPORTED } from '@/features/lock/lockService';
import { useSampleData } from '@/features/sample/useSampleData';
import {
  ensurePermission,
  hasExactAlarms,
  REMINDERS_SUPPORTED,
  requestExactAlarms,
  scheduleTestReminder,
  syncReminders,
} from '@/features/reminders/reminderService';
import { confirmAction, notify } from '@/platform/confirm';
import { saveExport } from '@/platform/saveExport';
import { t } from '@/i18n/t';
import { useItems, useSettings, useToday } from '@/store/selectors';
import { DEFAULT_SETTINGS, useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

type PickerId = 'lockAfter' | 'theme' | 'arabic' | 'week' | 'hijri' | 'calendar';

/** Deeds shown in the main Settings Qada section; the rest are on their own page. */
const QADA_PREVIEW = 4;

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Meta style={{ fontWeight: '800', letterSpacing: 0.6, paddingLeft: 4 }}>{title}</Meta>
      <Card style={{ paddingVertical: 4, paddingHorizontal: 16, borderRadius: 22 }}>{children}</Card>
      {note ? <Meta style={{ paddingHorizontal: 4, lineHeight: 18 }}>{note}</Meta> : null}
    </View>
  );
}

export default function SettingsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useSettings();
  const today = useToday();
  const deeds = useItems('deed');
  const updateSettings = useAppStore((st) => st.updateSettings);
  const updateItem = useAppStore((st) => st.updateItem);
  const [picker, setPicker] = useState<PickerId | null>(null);
  const [iosTime, setIosTime] = useState(false);
  const sample = useSampleData();

  const apply = async (patch: Partial<Settings>) => {
    updateSettings(patch);
    const next = useAppStore.getState().settings;
    // Reminders are on by default but permission is only asked at setup; ask here too, otherwise
    // nothing gets scheduled (e.g. after "Explore with sample data", which skips setup).
    if (next.reminderEnabled && !(await ensurePermission())) {
      notify(t('settings.nightly'), t('settings.permissionDenied'));
      return;
    }
    await syncReminders(next);
    void hasExactAlarms().then((ok) => setExactOk(ok));
  };

  const toggleReminder = async (v: boolean) => {
    if (v) {
      const ok = await ensurePermission();
      if (!ok) {
        notify(t('settings.nightly'), t('settings.permissionDenied'));
        return;
      }
    }
    await apply({ reminderEnabled: v });
  };

  const [exactOk, setExactOk] = useState(true);
  useEffect(() => {
    void hasExactAlarms().then(setExactOk);
  }, []);
  const allowExact = async () => {
    const ok = await requestExactAlarms();
    setExactOk(await hasExactAlarms());
    if (!ok) notify(t('settings.exactTitle'), t('settings.exactUnavailable'));
    else await syncReminders(useAppStore.getState().settings);
  };
  const testReminder = async () => {
    const ok = await scheduleTestReminder(5);
    if (ok) showToast(t('settings.testScheduled'));
    else notify(t('settings.nightly'), t('settings.permissionDenied'));
  };

  const toggleLock = async (v: boolean) => {
    if (!v) {
      updateSettings({ appLock: false });
      return;
    }
    const r = await enableLock();
    if (r.ok) updateSettings({ appLock: true });
    else if (r.reason !== 'cancelled') notify(t('settings.appLock'), r.message ?? t('settings.lockFailed'));
  };

  const timeDate = new Date(2000, 0, 1, s.reminderTime.hour, s.reminderTime.minute);
  const pickTime = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: timeDate,
        mode: 'time',
        is24Hour: false,
        onChange: (e, d) => {
          if (e.type === 'set' && d) void apply({ reminderTime: { hour: d.getHours(), minute: d.getMinutes() } });
        },
      });
    } else {
      setIosTime((v) => !v);
    }
  };

  const hijriLabel = (o: number) => {
    if (o === 0) return t('settings.hijriNone');
    const n = Math.abs(o);
    const key = o > 0 ? (n === 1 ? 'hijriPlus' : 'hijriPlusMany') : n === 1 ? 'hijriMinus' : 'hijriMinusMany';
    return t(`settings.${key}`, { n });
  };

  const hijriFor = (o: number) => formatHijri(toHijri(today, o));

  const pickers = useMemo((): Record<PickerId, { title: string; options: Option[]; selected: string; apply(k: string): void }> => ({
    lockAfter: {
      title: t('settings.lockAfter'),
      options: LOCK_AFTER.map((v) => ({ key: String(v), label: t(`settings.lockAfterOptions.${v}`) })),
      selected: String(s.lockAfterMs),
      apply: (k) => updateSettings({ lockAfterMs: Number(k) as Settings['lockAfterMs'] }),
    },
    theme: {
      title: t('settings.theme'),
      options: THEMES.map((v) => ({ key: v, label: t(`settings.themeOptions.${v}`) })),
      selected: s.theme,
      apply: (k) => updateSettings({ theme: k as Settings['theme'] }),
    },
    arabic: {
      title: t('settings.arabicSize'),
      options: ARABIC_SIZES.map((v) => ({ key: v, label: t(`settings.arabicOptions.${v}`) })),
      selected: s.arabicSize,
      apply: (k) => updateSettings({ arabicSize: k as Settings['arabicSize'] }),
    },
    week: {
      title: t('settings.weekStarts'),
      options: WEEK_STARTS.map((v) => ({ key: String(v), label: t(`settings.weekOptions.${v}`) })),
      selected: String(s.weekStartsOn),
      apply: (k) => updateSettings({ weekStartsOn: Number(k) as Settings['weekStartsOn'] }),
    },
    calendar: {
      title: t('settings.calendar'),
      options: CALENDARS.map((c) => ({
        key: c,
        label: t(`settings.calendarOptions.${c}`),
        sub: calFormatFull(today, { calendar: c, hijriOffset: s.hijriOffset }),
      })),
      selected: s.calendar ?? 'gregorian',
      apply: (k) => updateSettings({ calendar: k as Settings['calendar'] }),
    },
    hijri: {
      title: t('settings.hijri'),
      options: HIJRI_OFFSETS.map((v) => ({
        key: String(v),
        label: hijriLabel(v),
        sub: formatHijri(toHijri(today, v)),
      })),
      selected: String(s.hijriOffset),
      apply: (k) => updateSettings({ hijriOffset: Number(k) as Settings['hijriOffset'] }),
    },
  }), [s, today, updateSettings]);

  const active = picker ? pickers[picker] : null;

  const exportData = () => {
    void saveExport(t('settings.exportTitle'), useAppStore.getState().exportData()).catch(() => undefined);
  };

  const resetQada = () =>
    confirmAction({
      title: t('settings.resetQadaTitle'),
      body: t('settings.resetQadaBody'),
      confirmText: t('settings.resetQadaDo'),
      onConfirm: () => {
        useAppStore.getState().resetQada();
        showToast(t('settings.resetQadaDone'));
      },
    });

  const reset = () =>
    confirmAction({
      title: t('settings.resetTitle'),
      body: t('settings.resetBody'),
      confirmText: t('settings.reset'),
      onConfirm: () =>
        confirmAction({
          title: t('settings.resetConfirmTitle'),
          body: t('settings.resetConfirmBody'),
          confirmText: t('settings.resetDo'),
          onConfirm: async () => {
            useAppStore.getState().resetAll();
            await syncReminders(DEFAULT_SETTINGS);
            router.replace('/welcome');
          },
        }),
    });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: insets.bottom + 40, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.back')}
            onPress={() => router.back()}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginStart: -10 }}
          >
            <ChevronLeft size={22} color={colors.text} />
          </Pressable>
          <Title accessibilityRole="header" style={{ fontSize: 28 }}>
            {t('settings.title')}
          </Title>
        </View>

        <GuideTarget id="settings.top" style={{ gap: 18 }}>
        <Section title={t('settings.reminders')}>
          <SettingsRow
            first
            title={t('settings.nightly')}
            sub={REMINDERS_SUPPORTED ? t('settings.nightlySub') : t('settings.mobileOnly')}
            toggle={{
              value: REMINDERS_SUPPORTED && s.reminderEnabled,
              onChange: (v) => void toggleReminder(v),
              disabled: !REMINDERS_SUPPORTED,
            }}
          />
          {REMINDERS_SUPPORTED ? (
          <>
          <SettingsRow
            title={t('settings.reminderTime')}
            value={formatTime(s.reminderTime.hour, s.reminderTime.minute)}
            onPress={pickTime}
          />
          {iosTime && Platform.OS === 'ios' ? (
            <DateTimePicker
              value={timeDate}
              mode="time"
              display="spinner"
              onChange={(_, d) => d && void apply({ reminderTime: { hour: d.getHours(), minute: d.getMinutes() } })}
            />
          ) : null}
          <SettingsRow
            title={t('settings.nudge')}
            sub={t('settings.nudgeSub')}
            toggle={{
              value: s.nudgeEnabled,
              onChange: (v) => void apply({ nudgeEnabled: v }),
              disabled: !s.reminderEnabled,
            }}
          />
          {s.reminderEnabled && !exactOk ? (
            <SettingsRow title={t('settings.exactTitle')} sub={t('settings.exactSub')} value={t('settings.exactAllow')} onPress={() => void allowExact()} />
          ) : null}
          <SettingsRow title={t('settings.testReminder')} sub={t('settings.testReminderSub')} value={'›'} onPress={() => void testReminder()} />
          </>
          ) : null}
        </Section>

        <Section title={t('settings.privacy')}>
          <SettingsRow
            first
            title={t('settings.appLock')}
            sub={LOCK_SUPPORTED ? t('settings.appLockSub') : t('settings.mobileOnly')}
            toggle={{ value: LOCK_SUPPORTED && s.appLock, onChange: (v) => void toggleLock(v), disabled: !LOCK_SUPPORTED }}
          />
          {LOCK_SUPPORTED ? (
            <SettingsRow
              title={t('settings.lockAfter')}
              value={t(`settings.lockAfterOptions.${s.lockAfterMs}`)}
              onPress={() => setPicker('lockAfter')}
            />
          ) : null}
        </Section>
        </GuideTarget>

        <Section title={t('settings.qada')} note={t('settings.qadaNote')}>
          <SettingsRow first title={t('settings.qadaPrayers')} trailingText={t('settings.always')} />
          {deeds.length === 0 ? (
            <SettingsRow title={t('settings.noDeeds')} />
          ) : (
            deeds.slice(0, QADA_PREVIEW).map((d) => (
              <SettingsRow
                key={d.id}
                title={d.title}
                toggle={{ value: d.allowQada, onChange: (v) => updateItem(d.id, { allowQada: v }) }}
              />
            ))
          )}
          {deeds.length > QADA_PREVIEW ? (
            <SettingsRow
              title={t('settings.qadaAllDeeds', { n: deeds.length })}
              sub={t('settings.qadaAllDeedsSub')}
              value={'›'}
              onPress={() => router.push('/settings-qada')}
            />
          ) : null}
          <SettingsRow title={t('settings.resetQada')} sub={t('settings.resetQadaSub')} value={'›'} onPress={resetQada} />
        </Section>

        <Section title={t('settings.appearance')}>
          <SettingsRow
            first
            title={t('settings.calendar')}
            sub={calFormatFull(today, { calendar: s.calendar ?? 'gregorian', hijriOffset: s.hijriOffset })}
            value={t(`settings.calendarOptions.${s.calendar ?? 'gregorian'}`)}
            onPress={() => setPicker('calendar')}
          />
          <SettingsRow title={t('settings.theme')} value={t(`settings.themeOptions.${s.theme}`)} onPress={() => setPicker('theme')} />
          <SettingsRow title={t('settings.arabicSize')} value={t(`settings.arabicOptions.${s.arabicSize}`)} onPress={() => setPicker('arabic')} />
          <SettingsRow title={t('settings.weekStarts')} value={t(`settings.weekOptions.${s.weekStartsOn}`)} onPress={() => setPicker('week')} />
          <SettingsRow
            title={t('settings.hijri')}
            sub={t('settings.hijriToday', { date: hijriFor(s.hijriOffset) })}
            value={hijriLabel(s.hijriOffset)}
            onPress={() => setPicker('hijri')}
          />
        </Section>

        <Section title={t('settings.data')}>
          <SettingsRow
            first
            title={sample.active ? t('settings.sampleRemove') : t('settings.sampleLoad')}
            sub={sample.active ? t('settings.sampleRemoveSub') : t('settings.sampleLoadSub')}
            onPress={sample.toggle}
            value={'›'}
          />
          <SettingsRow title={t('settings.export')} sub={t('settings.exportSub')} onPress={exportData} value={'›'} />
          <SettingsRow title={t('settings.restore')} sub={t('settings.restoreSub')} onPress={() => router.push('/restore')} value={'›'} />
          <SettingsRow title={t('settings.reset')} sub={t('settings.resetSub')} onPress={reset} value={'›'} />
        </Section>

        <Section title={t('settings.about')}>
          <SettingsRow
            first
            title={t('settings.guide')}
            sub={t('settings.guideSub')}
            value={t('settings.guideReplay')}
            onPress={() => useAppStore.getState().startGuide()}
          />
          <SettingsRow title={t('settings.version')} trailingText={Constants.expoConfig?.version ?? '1.0.0'} />
          <View style={{ paddingVertical: 14 }}>
            <Meta style={{ lineHeight: 19, fontStyle: 'italic' }}>{t('settings.hadith')}</Meta>
          </View>
        </Section>
      </ScrollView>

      {active ? (
        <OptionModal
          visible
          title={active.title}
          options={active.options}
          selected={active.selected}
          onSelect={active.apply}
          onClose={() => setPicker(null)}
        />
      ) : null}
    </View>
  );
}
