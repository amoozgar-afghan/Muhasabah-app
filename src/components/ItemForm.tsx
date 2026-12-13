import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import {
  clampReps,
  clampTimes,
  initialFormState,
  toFormValues,
  validateForm,
  type FormState,
  type ScheduleMode,
} from '@/domain/manage-form';
import { scheduleSummary } from '@/domain/schedule';
import type { Category, Item, ItemKind } from '@/domain/types';
import { t } from '@/i18n/t';
import { useToday } from '@/store/selectors';
import { useTheme } from '@/theme/ThemeProvider';
import { Sheet } from './Sheet';
import { Body, BodyStrong, Meta } from './Text';
import { Toggle } from './Toggle';
import { WeekdayChips } from './WeekdayChips';
import { DateRow } from './manage/DateRow';

export type ItemFormValues = Pick<
  Item,
  | 'title'
  | 'arabic'
  | 'note'
  | 'category'
  | 'group'
  | 'timesPerDay'
  | 'reps'
  | 'schedule'
  | 'startDate'
  | 'endDate'
  | 'allowQada'
>;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Meta style={{ fontFamily: undefined }}>{label}</Meta>
      {children}
    </View>
  );
}

function Input(props: TextInputProps & { arabic?: boolean; invalid?: boolean }) {
  const { colors, fonts, arabicSize } = useTheme();
  const { arabic, invalid, style, ...rest } = props;
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...rest}
      textAlign={arabic ? 'right' : undefined}
      style={[
        {
          minHeight: arabic ? 66 : 48,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: invalid ? colors.missed : colors.border,
          backgroundColor: colors.bg,
          paddingHorizontal: 14,
          paddingVertical: arabic ? 8 : 0,
          color: arabic ? colors.arabic : colors.text,
          fontFamily: arabic ? fonts.arabic : fonts.semibold,
          fontSize: arabic ? arabicSize + 3 : 15,
          writingDirection: arabic ? 'rtl' : 'ltr',
        },
        style,
      ]}
    />
  );
}

function Choice({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 56,
        padding: 12,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: selected ? colors.brass : colors.border,
        backgroundColor: selected ? colors.brass + '1F' : colors.bg,
      }}
    >
      <BodyStrong color={selected ? 'brass' : 'text'}>{label}</BodyStrong>
      <Meta style={{ marginTop: 2 }}>{hint}</Meta>
    </Pressable>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress(): void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: 14,
        borderRadius: 999,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: selected ? colors.text : colors.border,
        backgroundColor: selected ? colors.text : 'transparent',
      }}
    >
      <BodyStrong color={selected ? 'bg' : 'muted'}>{label}</BodyStrong>
    </Pressable>
  );
}

function Stepper({ value, onChange }: { value: number; onChange(n: number): void }) {
  const { colors } = useTheme();
  const btn = (label: string, a11y: string, next: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => onChange(clampTimes(next))}
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.cardInner,
      }}
    >
      <BodyStrong style={{ fontSize: 20 }}>{label}</BodyStrong>
    </Pressable>
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: colors.bg,
        borderRadius: 14,
        padding: 4,
      }}
    >
      {btn('−', t('item.fewer'), value - 1)}
      <BodyStrong style={{ width: 30, textAlign: 'center', fontSize: 17 }}>{value}</BodyStrong>
      {btn('+', t('item.more'), value + 1)}
    </View>
  );
}

export function ItemForm({
  kind,
  initial,
  onSubmit,
  onDelete,
  onHistory,
}: {
  kind: ItemKind;
  initial?: Item;
  onSubmit(values: ItemFormValues): void;
  onDelete?(): void;
  /** Editing: link to the item's history page. */
  onHistory?(): void;
}) {
  const { colors } = useTheme();
  const today = useToday();
  const [f, setF] = useState<FormState>(() => initialFormState(kind, today, initial));
  const [touched, setTouched] = useState(false);
  const patch = (p: Partial<FormState>) => setF((cur) => ({ ...cur, ...p }));

  const errors = useMemo(() => validateForm(f, today, initial), [f, today, initial]);
  const valid = Object.keys(errors).length === 0;

  const editing = !!initial;
  const title = editing
    ? t(kind === 'zikr' ? 'item.editZikr' : 'item.editDeed')
    : t(kind === 'zikr' ? 'item.newZikr' : 'item.newDeed');

  const modes: { key: ScheduleMode; label: string }[] = [
    { key: 'daily', label: t('item.everyDay') },
    { key: 'weekdays', label: t('item.someDays') },
    { key: 'weeklyAny', label: t('item.onceAWeek') },
    { key: 'monthlyAny', label: t('item.onceAMonth') },
    { key: 'once', label: t('item.once') },
  ];

  const submit = () => {
    setTouched(true);
    if (!valid) return;
    onSubmit(toFormValues(kind, f));
  };

  return (
    <Sheet
      title={title}
      footer={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !valid }}
          onPress={submit}
          style={{
            minHeight: 54,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.brass,
            opacity: valid ? 1 : 0.4,
          }}
        >
          <BodyStrong color="onBrass" style={{ fontSize: 16 }}>
            {editing ? t('item.saveChanges') : t('item.add')}
          </BodyStrong>
        </Pressable>
      }
    >
      {onHistory ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t('history.openAria', { title: initial?.title ?? '' })}
          onPress={onHistory}
          style={{
            minHeight: 44,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 14,
            borderRadius: 14,
            backgroundColor: colors.card,
          }}
        >
          <BodyStrong color="brass">{t('history.open')}</BodyStrong>
          <BodyStrong color="brass">›</BodyStrong>
        </Pressable>
      ) : null}
      <Field label={t('item.name')}>
        <Input
          value={f.title}
          onChangeText={(v) => patch({ title: v })}
          maxLength={60}
          invalid={touched && !!errors.title}
          accessibilityLabel={t('item.name')}
        />
      </Field>
      <Field label={t('item.arabic')}>
        <Input
          arabic
          multiline
          value={f.arabic}
          onChangeText={(v) => patch({ arabic: v })}
          accessibilityLabel={t('item.arabic')}
        />
      </Field>
      <Field label={t('item.note')}>
        <Input
          value={f.note}
          onChangeText={(v) => patch({ note: v })}
          accessibilityLabel={t('item.note')}
        />
      </Field>

      <Field label={t('item.type')}>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
          {(['obligatory', 'extra'] as Category[]).map((c) => (
            <Choice
              key={c}
              label={t(`item.${c}`)}
              hint={t(c === 'obligatory' ? 'item.obligatoryHint' : 'item.extraHint')}
              selected={f.category === c}
              onPress={() => patch({ category: c })}
            />
          ))}
        </View>
      </Field>

      {kind === 'zikr' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <BodyStrong>{t('item.timesPerDay')}</BodyStrong>
            <Meta>{t('item.timesHint')}</Meta>
          </View>
          <Stepper value={f.timesPerDay} onChange={(n) => patch({ timesPerDay: n })} />
        </View>
      ) : null}

      {kind === 'zikr' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <BodyStrong>{t('item.reps')}</BodyStrong>
            <Meta>{t('item.repsHint')}</Meta>
          </View>
          <Input
            accessibilityLabel={t('item.reps')}
            keyboardType="number-pad"
            placeholder={t('item.repsPlaceholder')}
            value={f.reps > 0 ? String(f.reps) : ''}
            onChangeText={(v) => patch({ reps: clampReps(parseInt(v.replace(/\D/g, ''), 10) || 0) })}
            style={{ width: 84, textAlign: 'center' }}
          />
        </View>
      ) : null}

      <Field label={t('item.repeat')}>
        {f.mode === 'hijriDays' && initial ? (
          <View style={{ gap: 8 }}>
            <Body>{t('item.hijriReadOnly', { summary: scheduleSummary(initial) })}</Body>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(`/schedule/${initial.id}`)}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <BodyStrong color="brass">{t('item.changeInSchedule')}</BodyStrong>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {modes.map((m) => (
                <Chip
                  key={m.key}
                  label={m.label}
                  selected={f.mode === m.key}
                  onPress={() => patch({ mode: m.key })}
                />
              ))}
            </View>
            {f.mode === 'weekdays' ? (
              <View style={{ gap: 6 }}>
                <WeekdayChips value={f.days} onChange={(days) => patch({ days })} />
                {touched && errors.days ? <Meta color="missed">{t('item.pickDays')}</Meta> : null}
              </View>
            ) : null}
            {f.mode === 'once' ? (
              <DateRow
                label={t('item.onDate')}
                value={f.onceDate}
                minimum={today}
                onChange={(k) => patch({ onceDate: k })}
                error={errors.onceDate ? t('item.invalidOnce') : undefined}
              />
            ) : null}
          </View>
        )}
      </Field>

      {kind === 'deed' ? (
        <View style={{ gap: 10 }}>
          <DateRow label={t('item.startDate')} value={f.startDate} onChange={(k) => patch({ startDate: k })} />
          <DateRow
            label={t('item.endDate')}
            value={f.endDate}
            minimum={f.startDate}
            emptyLabel={t('item.noEnd')}
            onChange={(k) => patch({ endDate: k })}
            onClear={() => patch({ endDate: undefined })}
            clearLabel={t('item.clearDate')}
            error={errors.endDate ? t('item.invalidEnd') : undefined}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <BodyStrong>{t('item.allowQada')}</BodyStrong>
              <Meta>{t('item.allowQadaHint')}</Meta>
            </View>
            <Toggle
              value={f.allowQada}
              onChange={(v) => patch({ allowQada: v })}
              accessibilityLabel={t('item.allowQada')}
            />
          </View>
        </View>
      ) : null}

      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          onPress={onDelete}
          style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}
        >
          <BodyStrong color="missed">{t('item.delete')}</BodyStrong>
        </Pressable>
      ) : null}
    </Sheet>
  );
}
