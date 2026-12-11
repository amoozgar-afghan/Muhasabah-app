import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { useInbox } from '@/store/selectors';
import { Bell, Gear } from './icons';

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

/** Bell with a brass dot while there are unread notifications. */
export function BellButton() {
  const { colors } = useTheme();
  const { unread } = useInbox();
  return (
    <HeaderIconButton
      label={unread ? t('a11y.notificationsNew', { n: unread }) : t('a11y.notifications')}
      onPress={() => router.push('/notifications')}
    >
      <Bell size={21} color={colors.text} />
      {unread ? (
        <View
          style={{
            position: 'absolute',
            top: 9,
            end: 10,
            width: 9,
            height: 9,
            borderRadius: 5,
            backgroundColor: colors.brass,
            borderWidth: 2,
            borderColor: colors.bg,
          }}
        />
      ) : null}
    </HeaderIconButton>
  );
}

/** The app-bar actions shown on every tab: notifications bell, then settings. */
export function HeaderActions({ before }: { before?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {before}
      <BellButton />
      <HeaderIconButton label={t('a11y.settings')} onPress={() => router.push('/settings')}>
        <Gear size={21} color={colors.text} />
      </HeaderIconButton>
    </View>
  );
}
