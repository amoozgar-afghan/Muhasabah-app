import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Sheet } from '@/components/Sheet';
import { showToast } from '@/components/Toast';
import { Body, BodyStrong, Meta } from '@/components/Text';
import { syncReminders } from '@/features/reminders/reminderService';
import { t } from '@/i18n/t';
import { confirmAction } from '@/platform/confirm';
import { CAN_PICK_FILE, pickBackupFile } from '@/platform/pickBackupFile';
import { parseBackup } from '@/store/backup';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

/** Settings › Data › Restore from backup: paste (or on web, choose) an export and replace the data with it. */
export default function RestoreScreen() {
  const { colors, fonts, radius } = useTheme();
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const result = useMemo(() => parseBackup(text), [text]);

  const restore = () => {
    setTried(true);
    if (!result.ok) return;
    confirmAction({
      title: t('restore.confirmTitle'),
      body: t('restore.confirmBody'),
      confirmText: t('restore.restore'),
      onConfirm: () => {
        useAppStore.getState().importData(result.data);
        void syncReminders(useAppStore.getState().settings).catch(() => undefined);
        showToast(t('restore.done'));
        router.dismissTo('/(tabs)');
      },
    });
  };

  const error = !result.ok && (tried || (text.trim() !== '' && result.error !== 'empty')) ? t(`restore.errors.${result.error}`) : null;

  return (
    <Sheet
      title={t('restore.title')}
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !result.ok }}
          onPress={restore}
          style={{
            minHeight: 52,
            borderRadius: radius.pill,
            backgroundColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: result.ok ? 1 : 0.5,
          }}
        >
          <BodyStrong color="onBrass">{t('restore.restore')}</BodyStrong>
        </Pressable>
      }
    >
      <Body color="muted" style={{ lineHeight: 21 }}>{t('restore.intro')}</Body>
      {CAN_PICK_FILE ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void pickBackupFile().then((s) => {
              if (s !== null) setText(s);
            });
          }}
          style={{
            minHeight: 48,
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: colors.brass,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BodyStrong color="brass">{t('restore.pickFile')}</BodyStrong>
        </Pressable>
      ) : null}
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoCorrect={false}
        autoCapitalize="none"
        placeholder={t('restore.placeholder')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('restore.placeholder')}
        textAlignVertical="top"
        style={{
          minHeight: 180,
          maxHeight: 320,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: error ? colors.missed : colors.border,
          backgroundColor: colors.card,
          color: colors.text,
          padding: 14,
          fontFamily: fonts.body,
          fontSize: 12,
        }}
      />
      {result.ok ? (
        <View accessibilityLiveRegion="polite">
          <BodyStrong color="masjid">{t('restore.found', { items: result.items, days: result.days })}</BodyStrong>
        </View>
      ) : error ? (
        <Meta accessibilityLiveRegion="polite" style={{ color: colors.missed }}>{error}</Meta>
      ) : null}
    </Sheet>
  );
}
