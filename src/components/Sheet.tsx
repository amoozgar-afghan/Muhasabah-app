import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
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
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* nestedScrollEnabled: on Android the native form sheet only lets the content scroll back up
          when the ScrollView joins nested scrolling; otherwise every downward drag moves the sheet. */}
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingTop: 16, paddingBottom: 24, gap: 16 }}
      >
        {title ? <Title accessibilityRole="header" style={{ fontSize: 24 }}>{title}</Title> : null}
        {children}
      </ScrollView>
      {footer ? (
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
