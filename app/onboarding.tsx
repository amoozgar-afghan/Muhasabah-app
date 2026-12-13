import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { StarWatermark } from '@/components/StarWatermark';
import { Arabic, Body, BodyStrong, Meta, Title } from '@/components/Text';
import { ONBOARDING_PICKS } from '@/domain/presets';
import { ensurePermission, REMINDERS_SUPPORTED, syncReminders } from '@/features/reminders/reminderService';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { useKeyboardScroll } from '@/components/useKeyboardScroll';
import { STAR_POINTS } from '@/theme/tokens';

const HADITH = 'حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا';

function formatTime(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? t('onboarding.am') : t('onboarding.pm')}`;
}

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const initialTime = useAppStore((s) => s.settings.reminderTime);

  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ONBOARDING_PICKS.map((p) => [p.key, p.defaultOn])),
  );
  const [name, setName] = useState('');
  const [time, setTime] = useState(initialTime);
  const [busy, setBusy] = useState(false);

  const count = ONBOARDING_PICKS.filter((p) => on[p.key]).length;
  const cta = count === 0 ? t('onboarding.ctaNone') : count === 1 ? t('onboarding.ctaOne') : t('onboarding.cta', { n: count });
  const timeText = formatTime(time.hour, time.minute);

  const pickTime = () => {
    const value = new Date();
    value.setHours(time.hour, time.minute, 0, 0);
    DateTimePickerAndroid.open({
      value,
      mode: 'time',
      is24Hour: false,
      onValueChange: (_e, d) => setTime({ hour: d.getHours(), minute: d.getMinutes() }),
    });
  };

  const finish = async (presetIds: string[]) => {
    if (busy) return;
    setBusy(true);
    try {
      completeOnboarding({ name, presetIds, reminderTime: time });
      const granted = await ensurePermission();
      updateSettings({ reminderEnabled: granted });
      await syncReminders(useAppStore.getState().settings);
    } finally {
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    }
  };

  const scrollRef = useRef<ScrollViewInstance>(null);
  const { keyboardHeight, onScroll } = useKeyboardScroll(scrollRef);

  const picked = () => ONBOARDING_PICKS.filter((p) => on[p.key]).flatMap((p) => p.presetIds);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StarWatermark />
      <ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 16 + (Platform.OS === 'ios' ? 0 : keyboardHeight), gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: 'flex-end' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.skip')}
            onPress={() => finish([])}
            disabled={busy}
            hitSlop={8}
            style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' }}
          >
            <BodyStrong color="muted">{t('onboarding.skip')}</BodyStrong>
          </Pressable>
        </View>

        <View style={{ alignItems: 'center', gap: 6 }}>
          <Svg width={44} height={44} viewBox="0 0 24 24">
            <Polygon points={STAR_POINTS} fill="none" stroke={colors.brass} strokeWidth={1.1} />
            <Circle cx={12} cy={12} r={3} fill={colors.brass} />
          </Svg>
          <Arabic style={{ textAlign: 'center' }}>{HADITH}</Arabic>
          <Title style={{ textAlign: 'center', fontSize: 27 }} accessibilityRole="header">
            {t('onboarding.title')}
          </Title>
          <Body color="muted" style={{ textAlign: 'center', maxWidth: 300 }}>
            {t('onboarding.sub')}
          </Body>
        </View>

        <View
          accessible
          accessibilityLabel={`${t('onboarding.prayersTitle')}, ${t('onboarding.prayersSub')}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 18, padding: 14 }}
        >
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {[colors.masjid, colors.masjid, colors.alone, colors.masjid, colors.masjid].map((c, i) => (
              <View key={i} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c }} />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <BodyStrong>{t('onboarding.prayersTitle')}</BodyStrong>
            <Meta>{t('onboarding.prayersSub')}</Meta>
          </View>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.muted} strokeWidth={2} strokeLinecap="round" accessibilityLabel={t('onboarding.locked')}>
            <Rect x={5} y={11} width={14} height={10} rx={2} />
            <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </Svg>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ONBOARDING_PICKS.map((p) => {
            const sel = on[p.key];
            return (
              <Pressable
                key={p.key}
                accessibilityRole="button"
                accessibilityLabel={`${p.title}. ${p.sub}`}
                accessibilityState={{ selected: sel }}
                accessibilityHint={sel ? t('onboarding.selected') : t('onboarding.notSelected')}
                onPress={() => setOn((o) => ({ ...o, [p.key]: !o[p.key] }))}
                style={{
                  width: '48.5%',
                  flexGrow: 1,
                  minHeight: 78,
                  padding: 12,
                  borderTopStartRadius: 26,
                  borderTopEndRadius: 26,
                  borderBottomStartRadius: 14,
                  borderBottomEndRadius: 14,
                  borderWidth: 1.5,
                  borderColor: sel ? colors.brass : colors.border,
                  backgroundColor: sel ? colors.archFill : colors.card,
                }}
              >
                <BodyStrong style={{ paddingEnd: 24 }}>{p.title}</BodyStrong>
                <Meta style={{ marginTop: 3 }}>{p.sub}</Meta>
                {sel ? (
                  <Svg width={22} height={22} viewBox="0 0 24 24" style={{ position: 'absolute', top: 10, end: 10 }}>
                    <Polygon points={STAR_POINTS} fill={colors.brass} />
                    <Path d="M8 12.3l2.6 2.6L16 9.5" fill="none" stroke={colors.onBrass} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 6 }}>
          <Meta>{t('onboarding.nameLabel')}</Meta>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('onboarding.namePlaceholder')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('onboarding.nameLabel')}
            maxLength={40}
            returnKeyType="done"
            style={{
              minHeight: 48,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.card,
              color: colors.text,
              paddingHorizontal: 14,
              fontSize: 14,
            }}
          />
        </View>

        {REMINDERS_SUPPORTED ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderRadius: 18, padding: 12, paddingHorizontal: 16 }}>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.brass} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z" />
          </Svg>
          <View style={{ flex: 1 }}>
            <BodyStrong>{t('onboarding.reminderTitle')}</BodyStrong>
            <Meta>{t('onboarding.reminderSub')}</Meta>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.reminderTimeLabel', { time: timeText })}
            onPress={pickTime}
            style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.bg, justifyContent: 'center' }}
          >
            <BodyStrong color="brass">{timeText}</BodyStrong>
          </Pressable>
        </View>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={cta}
          disabled={busy}
          onPress={() => finish(picked())}
          style={{ height: 54, borderRadius: 18, backgroundColor: colors.brass, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.6 : 1 }}
        >
          <BodyStrong color="onBrass" style={{ fontSize: 16 }}>
            {cta}
          </BodyStrong>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
