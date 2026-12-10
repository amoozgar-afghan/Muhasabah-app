import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { BodyStrong } from './Text';

export function Segmented({
  options,
  value,
  onChange,
  variant,
}: {
  options: { key: string; label: string }[];
  value: string;
  onChange(key: string): void;
  variant: 'underline' | 'pill';
}) {
  const { colors } = useTheme();
  const pill = variant === 'pill';
  return (
    <View
      accessibilityRole="tablist"
      style={
        pill
          ? { flexDirection: 'row', backgroundColor: colors.cardInner, borderRadius: 999, padding: 4, borderWidth: 1, borderColor: colors.border }
          : { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line }
      }
    >
      {options.map((o) => {
        const selected = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.key)}
            style={[
              { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
              pill
                ? { borderRadius: 999, backgroundColor: selected ? colors.brass : 'transparent' }
                : { borderBottomWidth: 2, borderBottomColor: selected ? colors.brass : 'transparent', marginBottom: -1 },
            ]}
          >
            <BodyStrong
              color={pill ? (selected ? 'onBrass' : 'muted') : selected ? 'brass' : 'muted'}
            >
              {o.label}
            </BodyStrong>
          </Pressable>
        );
      })}
    </View>
  );
}
