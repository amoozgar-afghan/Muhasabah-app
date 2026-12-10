import { router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { ItemForm } from '@/components/ItemForm';
import { Sheet } from '@/components/Sheet';
import { Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useAppStore((s) => s.items[id]);
  const updateItem = useAppStore((s) => s.updateItem);
  const deleteItem = useAppStore((s) => s.deleteItem);

  if (!item || item.deletedAt) {
    return (
      <Sheet>
        <Meta>{t('item.notFound')}</Meta>
      </Sheet>
    );
  }

  return (
    <ItemForm
      key={item.id}
      kind={item.kind}
      initial={item}
      onSubmit={(v) => {
        updateItem(item.id, v);
        router.back();
      }}
      onDelete={() =>
        Alert.alert(t('item.deleteTitle', { title: item.title }), t('item.deleteBody'), [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('common.delete'),
            style: 'destructive',
            onPress: () => {
              deleteItem(item.id);
              router.back();
            },
          },
        ])
      }
    />
  );
}
