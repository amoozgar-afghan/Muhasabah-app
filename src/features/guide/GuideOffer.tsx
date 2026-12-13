import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from '@/components/icons';
import { Star } from '@/components/Star';
import { Body, BodyStrong, Meta, Title } from '@/components/Text';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { GUIDE_STEPS } from './steps';

/** "Show me / I'll explore on my own": offered once on Home right after preset setup. */
export function GuideOffer() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const pending = useAppStore((s) => s.guide === 'pending' && s.guideStep === null);
  const explore = () => useAppStore.getState().endGuide();

  return (
    <Modal visible={pending} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={explore}>
      <View style={{ flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' }}>
        <View
          accessibilityViewIsModal
          accessibilityLabel={t('guide.dialog')}
          style={{
            width: '100%',
            maxWidth: 480,
            alignSelf: 'center',
            backgroundColor: colors.card,
            borderTopStartRadius: 28,
            borderTopEndRadius: 28,
            borderTopWidth: 1.5,
            borderColor: colors.brass,
            paddingTop: 12,
            paddingHorizontal: 22,
            paddingBottom: insets.bottom + 24,
          }}
        >
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.empty }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
            <Star size={22} fill={colors.brass} />
            <BodyStrong color="brass" style={{ flex: 1, fontSize: 12, letterSpacing: 1, fontWeight: '800' }}>
              {t('guide.offerKicker')}
            </BodyStrong>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={explore}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginEnd: -10 }}
            >
              <X size={20} color={colors.muted} />
            </Pressable>
          </View>
          <Title accessibilityRole="header" style={{ fontSize: 25, lineHeight: 30, marginTop: 10, marginBottom: 6 }}>
            {t('guide.offerTitle')}
          </Title>
          <Body color="muted" style={{ fontSize: 14, lineHeight: 21 }}>{t('guide.offerSub')}</Body>
          <View style={{ marginTop: 12 }}>
            {GUIDE_STEPS.map((s, i) => (
              <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.archFill,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BodyStrong color="brass" style={{ fontSize: 13, fontWeight: '800' }}>{i + 1}</BodyStrong>
                </View>
                <BodyStrong style={{ flex: 1, fontSize: 14.5 }}>{t(`guide.steps.${s.key}.list`)}</BodyStrong>
                <Meta>{t(`guide.steps.${s.key}.where`)}</Meta>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 20, gap: 6 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => useAppStore.getState().startGuide()}
              style={({ pressed }) => ({
                minHeight: 54,
                borderRadius: 16,
                backgroundColor: colors.brass,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <BodyStrong color="onBrass" style={{ fontSize: 16, fontWeight: '800' }}>{t('guide.showMe')}</BodyStrong>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={explore} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <BodyStrong color="muted">{t('guide.explore')}</BodyStrong>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
