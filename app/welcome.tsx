import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Polygon } from 'react-native-svg';
import { Arabic, Body, BodyStrong, Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useSampleData } from '@/features/sample/useSampleData';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { STAR_POINTS } from '@/theme/tokens';

function FilledStar({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Polygon points={STAR_POINTS} fill={colors.brass} />
    </Svg>
  );
}

export default function WelcomeScreen() {
  const { colors, fonts } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const sample = useSampleData();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View pointerEvents="none" style={{ position: 'absolute', start: -85, top: -150, opacity: 0.06 }}>
        <Svg width={560} height={560} viewBox="0 0 24 24" fill="none" stroke={colors.brass} strokeWidth={0.12}>
          <Polygon points={STAR_POINTS} />
          <G transform="translate(12 12) scale(0.72) translate(-12 -12)">
            <Polygon points={STAR_POINTS} />
          </G>
          <G transform="translate(12 12) scale(0.44) translate(-12 -12)">
            <Polygon points={STAR_POINTS} />
          </G>
          <Circle cx={12} cy={12} r={2.2} />
        </Svg>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 20, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <FilledStar size={14} />
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.title, fontSize: 17, letterSpacing: 2.4, color: colors.brass }}
          >
            {t('welcome.brand')}
          </Text>
          <FilledStar size={14} />
        </View>

        <View
          style={{
            flexGrow: 1,
            minHeight: 440,
            maxHeight: 540,
            marginHorizontal: 26,
            marginTop: 24,
            borderWidth: 1.5,
            borderColor: colors.brass + '99',
            borderTopStartRadius: 170,
            borderTopEndRadius: 170,
            borderBottomStartRadius: 26,
            borderBottomEndRadius: 26,
            backgroundColor: colors.archFill,
            paddingTop: 70,
            paddingHorizontal: 24,
            paddingBottom: 26,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
          }}
        >
          <FilledStar size={30} />
          <Arabic
            accessibilityLanguage="ar"
            style={{ fontSize: 27, lineHeight: 47, textAlign: 'center', writingDirection: 'rtl' }}
          >
            {t('welcome.quoteArabic')}
          </Arabic>
          <View style={{ width: 60, height: 1, backgroundColor: colors.brass, opacity: 0.5 }} />
          <Text
            style={{ fontFamily: fonts.title, fontSize: 20, lineHeight: 29, color: colors.text, textAlign: 'center' }}
          >
            {t('welcome.quote')}
          </Text>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <BodyStrong color="brass">{t('welcome.author')}</BodyStrong>
            <Meta>{t('welcome.honorific')}</Meta>
          </View>
        </View>

        <Body color="muted" style={{ textAlign: 'center', lineHeight: 21, marginHorizontal: 40, marginTop: 20 }}>
          {t('welcome.sub')}
        </Body>
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 18 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('welcome.cta')}
          onPress={() => {
            // Guide first, then "What will you hold yourself to?" (opened by the tabs once the guide closes).
            useAppStore.getState().beginJourney();
            router.replace('/(tabs)');
          }}
          style={{
            minHeight: 56,
            borderRadius: 18,
            backgroundColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: fonts.extrabold, fontSize: 16, color: colors.onBrass }}>{t('welcome.cta')}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('welcome.explore')}
          accessibilityHint={t('welcome.exploreHint')}
          onPress={sample.load}
          style={({ pressed }) => ({
            minHeight: 48,
            marginTop: 10,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.brass + '80',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <BodyStrong color="brass">{t('welcome.explore')}</BodyStrong>
        </Pressable>
      </View>
    </View>
  );
}
