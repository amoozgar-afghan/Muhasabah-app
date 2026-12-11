import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderActions } from './HeaderActions';
import { Meta, Title } from './Text';

export function ScreenHeader({
  title,
  overline,
  right,
  actions = true,
}: {
  title: string;
  overline?: string;
  /** Extra content shown before the app-bar actions (e.g. the saved pill). */
  right?: React.ReactNode;
  /** Show the settings button (default true). */
  actions?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 10,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        {overline ? <Meta numberOfLines={1}>{overline}</Meta> : null}
        <Title accessibilityRole="header" numberOfLines={1}>{title}</Title>
      </View>
      {actions ? <HeaderActions before={right} /> : right}
    </View>
  );
}
