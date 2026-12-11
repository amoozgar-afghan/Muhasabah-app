import { GuideTarget } from '@/features/guide/GuideTarget';
import React from 'react';
import { Pressable, View } from 'react-native';
import type { CtaState } from '@/domain/daily-home';
import type { DateKey } from '@/domain/types';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Check } from './icons';
import { Star } from './Star';
import { Big, BodyStrong, CardTitle, Meta } from './Text';

export function StreakCard({
  count,
  nights,
  cta,
  onCta,
}: {
  count: number;
  nights: { date: DateKey; reviewed: boolean; notStarted?: boolean; letter: string }[];
  cta: CtaState;
  onCta(): void;
}) {
  const { colors } = useTheme();
  const label = cta === 'begin' ? t('home.ctaBegin') : cta === 'continue' ? t('home.ctaContinue') : t('home.ctaDone');
  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderWidth: 1.5,
        borderColor: colors.brass + '8C',
        borderTopLeftRadius: 170,
        borderTopRightRadius: 170,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        paddingTop: 34,
        paddingHorizontal: 22,
        paddingBottom: 22,
        alignItems: 'center',
        gap: 6,
      }}
    >
      <View style={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute' }}><Star size={96} fill={colors.brass} /></View>
        <Big color="onBrass" style={{ fontSize: 36 }}>{count}</Big>
      </View>
      <CardTitle style={{ fontSize: 21, marginTop: 4 }}>
        {count === 1 ? t('home.nightOf') : t('home.nightsOf')}
      </CardTitle>
      <Meta style={{ fontSize: 13, textAlign: 'center', maxWidth: 260, lineHeight: 19 }}>{t('home.streakNote')}</Meta>
      <View accessibilityLabel={t('home.last7Nights')} style={{ flexDirection: 'row', gap: 8, marginVertical: 8 }}>
        {nights.map((n) => (
          <View
            key={n.date}
            accessible
            accessibilityLabel={`${n.letter}, ${
              n.notStarted ? t('home.nightNotStarted') : n.reviewed ? t('home.nightReviewed') : t('home.nightNotReviewed')
            }`}
            style={{ alignItems: 'center', gap: 4, opacity: n.notStarted ? 0.4 : 1 }}
          >
            <Star
              size={20}
              fill={n.reviewed ? colors.brass : 'none'}
              stroke={n.notStarted ? colors.uncheck : colors.brass}
              strokeWidth={1.4}
              dashed={n.notStarted}
            />
            <Meta style={{ fontSize: 10 }}>{n.letter}</Meta>
          </View>
        ))}
      </View>
      <GuideTarget id="home.cta" style={{ alignSelf: 'stretch' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onCta}
        style={({ pressed }) => ({
          alignSelf: 'stretch',
          minHeight: 50,
          borderRadius: 16,
          backgroundColor: colors.brass,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <BodyStrong color="onBrass" style={{ fontSize: 15 }}>{label}</BodyStrong>
        {cta === 'done' ? <Check size={16} color={colors.onBrass} /> : null}
      </Pressable>
      </GuideTarget>
    </View>
  );
}
