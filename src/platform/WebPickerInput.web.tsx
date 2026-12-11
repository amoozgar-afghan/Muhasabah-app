import { createElement } from 'react';
import { useTheme } from '@/theme/ThemeProvider';
import type { WebPickerInputProps } from './WebPickerInput';

/** Browser date/time input, styled to sit inside a row. */
export function WebPickerInput({ mode, value, min, max, label, onChange }: WebPickerInputProps) {
  const { colors, scheme } = useTheme();
  return createElement('input', {
    type: mode,
    value,
    min,
    max,
    'aria-label': label,
    onChange: (e: { target: { value: string } }) => {
      if (e.target.value) onChange(e.target.value);
    },
    style: {
      minHeight: 40,
      padding: '6px 10px',
      borderRadius: 10,
      border: `1px solid ${colors.border}`,
      background: colors.bg,
      color: colors.brass,
      fontSize: 15,
      fontWeight: 600,
      fontFamily: 'inherit',
      colorScheme: scheme,
    },
  });
}
