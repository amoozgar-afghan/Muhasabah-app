export type WebPickerInputProps = {
  mode: 'date' | 'time';
  /** `YYYY-MM-DD` for date, `HH:mm` for time. */
  value: string;
  min?: string;
  max?: string;
  label: string;
  onChange(value: string): void;
};

/** Native platforms use @react-native-community/datetimepicker instead. */
export function WebPickerInput(_props: WebPickerInputProps): null {
  return null;
}
