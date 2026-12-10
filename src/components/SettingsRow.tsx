import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { BodyStrong, Meta } from './Text';
import { Toggle } from './Toggle';

export function SettingsRow({
  title,
  sub,
  value,
  onPress,
  toggle,
  trailingText,
  first,
}: {
  title: string;
  sub?: string;
  value?: string;
  onPress?: () => void;
  toggle?: { value: boolean; onChange(v: boolean): void; disabled?: boolean };
  trailingText?: string;
  first?: boolean;
}) {
  const { colors } = useTheme();
  const body = (
    <View style={{ flex: 1, minWidth: 0 }}>
      <BodyStrong style={{ fontSize: 14.5 }}>{title}</BodyStrong>
      {sub ? <Meta style={{ marginTop: 2 }}>{sub}</Meta> : null}
    </View>
  );
  const row = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    minHeight: 58,
    borderTopWidth: first ? 0 : 1,
    borderTopColor: colors.line,
  };
  const valuePill = value ? (
    <View
      style={{
        minHeight: 38,
        paddingHorizontal: 12,
        borderRadius: 12,
        backgroundColor: colors.bg,
        justifyContent: 'center',
      }}
    >
      <BodyStrong color="brass">{value}</BodyStrong>
    </View>
  ) : null;

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `${title}, ${value}` : title}
        onPress={onPress}
        style={row}
      >
        {body}
        {valuePill}
      </Pressable>
    );
  }
  return (
    <View style={row}>
      {body}
      {trailingText ? <Meta style={{ fontWeight: '700' }}>{trailingText}</Meta> : null}
      {toggle ? (
        <Toggle
          value={toggle.value}
          onChange={toggle.onChange}
          disabled={toggle.disabled}
          accessibilityLabel={title}
        />
      ) : null}
    </View>
  );
}
