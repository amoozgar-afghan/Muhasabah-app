import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { X } from '../icons';
import { Body, BodyStrong, CardTitle, Meta } from '../Text';

export interface Option {
  key: string;
  label: string;
  sub?: string;
}

export function OptionModal({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: Option[];
  selected: string;
  onSelect(key: string): void;
  onClose(): void;
}) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={t('settings.cancel')}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(4,16,14,.62)', justifyContent: 'center', padding: 24 }}
      >
        <Pressable
          accessible={false}
          style={{
            width: '100%',
            maxWidth: 420,
            alignSelf: 'center',
            backgroundColor: colors.card,
            borderRadius: 24,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            gap: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <CardTitle style={{ flex: 1, paddingHorizontal: 4 }}>{title}</CardTitle>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              onPress={onClose}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginEnd: -6 }}
            >
              <X size={18} color={colors.muted} />
            </Pressable>
          </View>
          {options.map((o) => {
            const on = o.key === selected;
            return (
              <Pressable
                key={o.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  onSelect(o.key);
                  onClose();
                }}
                style={{
                  minHeight: 52,
                  paddingHorizontal: 12,
                  borderRadius: 14,
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: on ? colors.brass : 'transparent',
                  backgroundColor: on ? colors.brass + '1F' : 'transparent',
                }}
              >
                <BodyStrong color={on ? 'brass' : 'text'}>{o.label}</BodyStrong>
                {o.sub ? <Meta>{o.sub}</Meta> : null}
              </Pressable>
            );
          })}
          <Pressable onPress={onClose} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Body color="muted">{t('settings.cancel')}</Body>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
