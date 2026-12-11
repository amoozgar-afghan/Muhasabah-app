import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ChevronLeft, Search } from '@/components/icons';
import { SettingsRow } from '@/components/SettingsRow';
import { StarWatermark } from '@/components/StarWatermark';
import { Meta, Title } from '@/components/Text';
import { normalizeSearch } from '@/domain/manage-presets';
import { t } from '@/i18n/t';
import { useItems } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

/** Settings > Qada > All good deeds: one switch per deed, with search for long lists. */
export default function SettingsQadaScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const deeds = useItems('deed');
  const updateItem = useAppStore((s) => s.updateItem);
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = normalizeSearch(query);
    return q ? deeds.filter((d) => normalizeSearch(d.title).includes(q)) : deeds;
  }, [deeds, query]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: insets.bottom + 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.back')}
            onPress={() => router.back()}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginStart: -10 }}
          >
            <ChevronLeft size={22} color={colors.text} />
          </Pressable>
          <Title accessibilityRole="header" style={{ fontSize: 24, flex: 1 }} numberOfLines={1}>
            {t('settings.qadaDeedsTitle')}
          </Title>
        </View>
        <Meta style={{ lineHeight: 18 }}>{t('settings.qadaNote')}</Meta>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            minHeight: 48,
            borderRadius: 14,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 14,
          }}
        >
          <Search size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            accessibilityLabel={t('settings.qadaDeedsSearch')}
            placeholder={t('settings.qadaDeedsSearch')}
            placeholderTextColor={colors.muted}
            autoCorrect={false}
            style={{ flex: 1, color: colors.text, fontSize: 14 }}
          />
        </View>
        <Card style={{ paddingVertical: 4, paddingHorizontal: 16, borderRadius: 22 }}>
          {shown.length === 0 ? (
            <SettingsRow first title={deeds.length ? t('settings.qadaDeedsNone') : t('settings.noDeeds')} />
          ) : (
            shown.map((d, i) => (
              <SettingsRow
                key={d.id}
                first={i === 0}
                title={d.title}
                toggle={{ value: d.allowQada, onChange: (v) => updateItem(d.id, { allowQada: v }) }}
              />
            ))
          )}
        </Card>
      </ScrollView>
    </View>
  );
}
