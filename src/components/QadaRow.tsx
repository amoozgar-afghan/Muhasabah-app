import React from 'react';
import { Pressable, View } from 'react-native';
import { confirmAction } from '@/platform/confirm';
import { qadaSubline } from '@/domain/manage-qada';
import type { QadaRow as Row } from '@/domain/qada';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Check, Pencil, Undo } from './icons';
import { Arabic, BodyStrong, Meta } from './Text';

export function QadaRow({
  row,
  variant,
  first,
  onMadeUp,
  onUndo,
  onEdit,
}: {
  row: Row;
  variant: 'prayer' | 'item';
  first?: boolean;
  onMadeUp(): void;
  onUndo(): void;
  /** Opens the older-entries editor. */
  onEdit?: () => void;
}) {
  const { colors } = useTheme();
  const done = row.owed === 0;
  const confirmUndo = () =>
    confirmAction({
      title: t('qada.undoTitle'),
      body: t('qada.undoBody', { title: row.title }),
      confirmText: t('qada.undo'),
      onConfirm: onUndo,
    });

  const sub = variant === 'item' ? qadaSubline(row) : null;
  const subText =
    sub?.kind === 'earlier'
      ? t('qada.fromEarlier', { done: sub.done, total: sub.total })
      : sub?.kind === 'missed'
        ? t('qada.missed', { days: sub.days.join(', ') })
        : null;

  const button = done ? (
    <View
      accessible
      accessibilityLabel={`${row.title}, ${t('qada.left', { n: 0 })}`}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Check size={20} color={colors.muted} />
    </View>
  ) : (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('qada.madeUpA11y', { title: row.title })}
      onPress={onMadeUp}
      style={{
        minHeight: 44,
        paddingHorizontal: 12,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: variant === 'prayer' ? colors.masjid : 'transparent',
        borderWidth: variant === 'prayer' ? 0 : 1.5,
        borderColor: colors.masjid,
      }}
    >
      {variant === 'prayer' ? <Check size={14} color={colors.onBrass} /> : null}
      <BodyStrong color={variant === 'prayer' ? 'onBrass' : 'masjid'} style={{ fontSize: 13 }}>
        {t('qada.madeUp')}
      </BodyStrong>
    </Pressable>
  );

  return (
    <Pressable
      onLongPress={confirmUndo}
      accessibilityActions={[{ name: 'undo', label: t('qada.undo') }]}
      onAccessibilityAction={() => confirmUndo()}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 10,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <BodyStrong style={{ fontSize: 15 }}>{row.title}</BodyStrong>
          {variant === 'prayer' && row.arabic ? <Arabic style={{ fontSize: 16 }}>{row.arabic}</Arabic> : null}
        </View>
        {subText ? <Meta>{subText}</Meta> : null}
        {variant === 'prayer' && row.base > 0 ? <Meta>{t('qada.older', { n: row.base })}</Meta> : null}
        {onEdit && row.base > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('qada.editOlderA11y', { title: row.title })}
            onPress={onEdit}
            hitSlop={8}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', minHeight: 30 }}
          >
            <Pencil size={13} color={colors.brass} />
            <Meta color="brass" style={{ fontFamily: undefined }}>{t('qada.editOlder')}</Meta>
          </Pressable>
        ) : null}
      </View>
      {row.madeUp > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('qada.undoA11y', { title: row.title })}
          onPress={confirmUndo}
          style={({ pressed }) => ({
            width: 40,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Undo size={18} color={colors.muted} />
        </Pressable>
      ) : null}
      <BodyStrong color={done ? 'muted' : 'missed'} style={{ fontSize: 22, minWidth: 28, textAlign: 'right' }}>
        {row.owed}
      </BodyStrong>
      {button}
    </Pressable>
  );
}
