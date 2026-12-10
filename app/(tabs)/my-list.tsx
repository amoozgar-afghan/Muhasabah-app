import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Card } from '@/components/Card';
import { Plus } from '@/components/icons';
import { ManageItemRow } from '@/components/manage/ManageItemRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { StarWatermark } from '@/components/StarWatermark';
import { BodyStrong, Meta } from '@/components/Text';
import type { ItemKind } from '@/domain/types';
import { t } from '@/i18n/t';
import { useItems } from '@/store/selectors';
import { useTheme } from '@/theme/ThemeProvider';

export default function MyListScreen() {
  const { colors } = useTheme();
  const [kind, setKind] = useState<ItemKind>('zikr');
  const zikrs = useItems('zikr');
  const deeds = useItems('deed');
  const items = kind === 'zikr' ? zikrs : deeds;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScreenHeader title={t('tabs.myList')} />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 140, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Segmented
          variant="underline"
          value={kind}
          onChange={(k) => setKind(k as ItemKind)}
          options={[
            { key: 'zikr', label: t('myList.azkar', { n: zikrs.length }) },
            { key: 'deed', label: t('myList.deeds', { n: deeds.length }) },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => // TODO(T08): route to '/add/zikr' | '/add/deed' once the preset pickers exist.
            router.push({ pathname: '/add/custom', params: { kind } })}
          style={{
            minHeight: 56,
            borderRadius: 18,
            backgroundColor: colors.brass,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Plus size={18} color={colors.onBrass} />
          <BodyStrong color="onBrass" style={{ fontSize: 15 }}>
            {t(kind === 'zikr' ? 'myList.addZikr' : 'myList.addDeed')}
          </BodyStrong>
        </Pressable>

        {items.length === 0 ? (
          <Meta style={{ textAlign: 'center', paddingVertical: 12 }}>
            {t(kind === 'zikr' ? 'myList.emptyZikr' : 'myList.emptyDeed')}
          </Meta>
        ) : (
          <Card style={{ paddingVertical: 4 }}>
            {items.map((item, i) => (
              <ManageItemRow key={item.id} item={item} first={i === 0} />
            ))}
          </Card>
        )}
        <Meta style={{ textAlign: 'center' }}>{t('myList.footer')}</Meta>
      </ScrollView>
    </View>
  );
}
