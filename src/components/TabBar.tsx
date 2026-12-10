import type { BottomTabBarProps } from 'expo-router/js-tabs';
import React from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '@/i18n/t';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/ThemeProvider';
import { Crescent, Home, ListIcon, QadaIcon, ReportIcon } from './icons';
import { Star } from './Star';
import { Meta } from './Text';

type IconC = (p: { size?: number; color: string }) => React.ReactElement;

const TABS: Record<string, { label: string; Icon: IconC }> = {
  index: { label: t('tabs.home'), Icon: Home },
  report: { label: t('tabs.report'), Icon: ReportIcon },
  muhasabah: { label: t('tabs.muhasabah'), Icon: Crescent },
  qada: { label: t('tabs.qada'), Icon: QadaIcon },
  'my-list': { label: t('tabs.myList'), Icon: ListIcon },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      role="tablist"
      accessibilityLabel={t('common.mainNavigation')}
      style={{
        position: 'absolute',
        start: 14,
        end: 14,
        bottom: insets.bottom + 18,
        height: 70,
        borderRadius: radius.nav,
        backgroundColor: colors.nav,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 4,
        ...Platform.select({
          ios: { shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 20, shadowOffset: { width: 0, height: 18 } },
          default: { elevation: 16 },
        }),
      }}
    >
      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const selected = state.index === index;
        const center = route.name === 'muhasabah';
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!selected && !event.defaultPrevented) navigateToTab(route.key);
        };
        const { Icon } = meta;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={meta.label}
            onPress={onPress}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48 }}
          >
            {center ? (
              <View style={{ alignItems: 'center', gap: 2, marginTop: -30 }}>
                <View style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ position: 'absolute' }}>
                    <Star size={64} fill={colors.brass} stroke={colors.bg} strokeWidth={1} />
                  </View>
                  <Icon size={24} color={colors.onBrass} />
                </View>
                <Meta
                  style={{ fontFamily: fonts.extrabold, fontSize: 10.5, color: selected ? colors.brass : colors.text }}
                >
                  {meta.label}
                </Meta>
              </View>
            ) : (
              <View style={{ alignItems: 'center', gap: 3 }}>
                <Icon size={21} color={selected ? colors.brass : colors.navIdle} />
                <Meta
                  style={{
                    fontFamily: selected ? fonts.bold : fonts.semibold,
                    fontSize: 10.5,
                    color: selected ? colors.brass : colors.navIdle,
                  }}
                >
                  {meta.label}
                </Meta>
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: selected ? colors.brass : 'transparent',
                  }}
                />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
