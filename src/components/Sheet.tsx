import React, { useRef } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useKeyboardScroll } from './useKeyboardScroll';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { t } from '@/i18n/t';
import { X } from './icons';
import { Title } from './Text';

export function Sheet({
  children,
  title,
  footer,
}: {
  children: React.ReactNode;
  title?: string;
  footer?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { keyboardHeight, onScroll } = useKeyboardScroll(scrollRef);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingStart: 20, paddingEnd: 10, paddingTop: 14 }}>
        <View style={{ flex: 1 }}>
          {title ? <Title accessibilityRole="header" style={{ fontSize: 24 }}>{title}</Title> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          hitSlop={6}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.card : 'transparent',
          })}
        >
          <X size={20} color={colors.muted} />
        </Pressable>
      </View>
      {/* nestedScrollEnabled: on Android the native form sheet only lets the content scroll back up
          when the ScrollView joins nested scrolling; otherwise every downward drag moves the sheet. */}
      <ScrollView
        ref={scrollRef}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={32}
        contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 24 + keyboardHeight, gap: 16 }}
      >
        {children}
      </ScrollView>
      {footer && keyboardHeight === 0 ? (
        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom + 12,
            borderTopWidth: 1,
            borderTopColor: colors.line,
            backgroundColor: colors.bg,
          }}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
}
