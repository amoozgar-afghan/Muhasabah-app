import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { formatShort, fromKey, toKey } from '@/domain/dates';
import type { DateKey } from '@/domain/types';
import { WebPickerInput } from '@/platform/WebPickerInput';
import { useTheme } from '@/theme/ThemeProvider';
import { Body, BodyStrong, Meta } from '../Text';

export function DateRow({
  label,
  value,
  onChange,
  minimum,
  error,
  emptyLabel,
  onClear,
  clearLabel,
}: {
  label: string;
  value?: DateKey;
  onChange(k: DateKey): void;
  minimum?: DateKey;
  error?: string;
  emptyLabel?: string;
  onClear?: () => void;
  clearLabel?: string;
}) {
  const { colors } = useTheme();
  const [iosOpen, setIosOpen] = useState(false);
  const date = fromKey(value ?? minimum ?? toKey(new Date()));

  const open = () => {
    if (Platform.OS === 'web') return; // the inline browser input handles it
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: date,
        mode: 'date',
        minimumDate: minimum ? fromKey(minimum) : undefined,
        onChange: (e, d) => {
          if (e.type === 'set' && d) onChange(toKey(d));
        },
      });
    } else {
      setIosOpen((v) => !v);
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value ? formatShort(value) : emptyLabel ?? ''}`}
          onPress={open}
          style={{
            flex: 1,
            minHeight: 48,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: error ? colors.missed : colors.border,
            backgroundColor: colors.bg,
            paddingHorizontal: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Meta>{label}</Meta>
          {Platform.OS === 'web' ? (
            <WebPickerInput mode="date" label={label} value={value ?? ''} min={minimum} onChange={onChange} />
          ) : (
            <BodyStrong>{value ? formatShort(value) : emptyLabel}</BodyStrong>
          )}
        </Pressable>
        {onClear && value ? (
          <Pressable accessibilityRole="button" onPress={onClear} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Body color="brass">{clearLabel}</Body>
          </Pressable>
        ) : null}
      </View>
      {error ? <Meta color="missed">{error}</Meta> : null}
      {iosOpen && Platform.OS === 'ios' ? (
        <DateTimePicker
          value={date}
          mode="date"
          display="spinner"
          minimumDate={minimum ? fromKey(minimum) : undefined}
          onChange={(_, d) => d && onChange(toKey(d))}
        />
      ) : null}
    </View>
  );
}
