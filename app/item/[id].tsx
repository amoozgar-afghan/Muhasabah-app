import { router, useLocalSearchParams } from 'expo-router';
import { confirmAction } from '@/platform/confirm';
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
      onHistory={() => {
        router.back();
        router.push({ pathname: '/history/[id]', params: { id: item.id } });
      }}
      onDelete={() =>
        confirmAction({
          title: t('item.deleteTitle', { title: item.title }),
          body: t('item.deleteBody'),
          confirmText: t('common.delete'),
          onConfirm: () => {
            deleteItem(item.id);
            router.back();
          },
        })
      }
    />
  );
}
