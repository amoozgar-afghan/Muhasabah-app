import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { showToast } from '@/components/Toast';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';

/** "Explore with sample data" / "Remove sample data": one switch, used on Welcome, Home and Settings. */
export function useSampleData() {
  const router = useRouter();
  const active = useAppStore((s) => !!s.sampleBackup);

  const load = useCallback(() => {
    useAppStore.getState().loadSampleData();
    showToast(t('settings.sampleLoaded'));
    router.replace('/(tabs)');
  }, [router]);

  const remove = useCallback(() => {
    useAppStore.getState().removeSampleData();
    showToast(t('settings.sampleRemoved'));
    // Sample data loaded from the Welcome screen: back to a fresh start.
    if (!useAppStore.getState().onboarded) router.replace('/welcome');
  }, [router]);

  return { active, load, remove, toggle: active ? remove : load };
}
