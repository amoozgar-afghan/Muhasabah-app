import { router, useLocalSearchParams } from 'expo-router';
import { ItemForm } from '@/components/ItemForm';
import { useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import type { ItemKind } from '@/domain/types';

export default function AddCustomScreen() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const k: ItemKind = kind === 'deed' ? 'deed' : 'zikr';
  const addItem = useAppStore((s) => s.addItem);
  const today = useToday();
  return (
    <ItemForm
      kind={k}
      onSubmit={(v) => {
        addItem({ ...v, kind: k, startDate: v.startDate || today, active: true });
        router.dismissAll();
      }}
    />
  );
}
