import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Gear } from './icons';

/** A square 44pt icon button for the app bar. */
export function HeaderIconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress(): void;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}

/**
 * The app-bar actions shown on every tab: settings today, with room for a notifications bell later
 * (add another HeaderIconButton before the gear).
 */
export function HeaderActions({ before }: { before?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {before}
      <HeaderIconButton label={t('a11y.settings')} onPress={() => router.push('/settings')}>
        <Gear size={21} color={colors.text} />
      </HeaderIconButton>
    </View>
  );
}
