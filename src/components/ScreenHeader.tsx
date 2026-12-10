import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Meta, Title } from './Text';

export function ScreenHeader({
  title,
  overline,
  right,
}: {
  title: string;
  overline?: string;
  right?: React.ReactNode;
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
      {right}
    </View>
  );
}
