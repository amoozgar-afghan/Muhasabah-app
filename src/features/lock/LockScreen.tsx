import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Body, BodyStrong, Meta, Title } from '@/components/Text';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';

export function LockScreen({
  onUnlock,
  cover,
  message,
}: {
  onUnlock?: () => void;
  cover?: boolean;
  message?: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: colors.bg }]}
      accessibilityViewIsModal
    >
      <Title>{t('lock.title')}</Title>
      {!cover && (
        <>
          <Meta style={styles.gap}>{t('lock.hint')}</Meta>
          {message ? (
            <Body color="muted" style={styles.gap}>
              {message}
            </Body>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('lock.unlock')}
            onPress={onUnlock}
            style={[styles.btn, { backgroundColor: colors.masjid }]}
          >
            <BodyStrong color="bg">{t('lock.unlock')}</BodyStrong>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, zIndex: 1000 },
  gap: { marginTop: 12, textAlign: 'center' },
  btn: {
    marginTop: 28,
    minHeight: 48,
    minWidth: 160,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
