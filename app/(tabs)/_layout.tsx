import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { TabBar } from '@/components/TabBar';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

export default function TabsLayout() {
  const { colors } = useTheme();
  // New users see the guide first; once it is finished, skipped or declined, open the preset setup.
  const setupDue = useAppStore((s) => !!s.setupPending && s.guide === 'done' && s.guideStep === null);
  useEffect(() => {
    if (!setupDue) return;
    // Let the guide's own closing navigation settle first.
    const id = setTimeout(() => router.push('/onboarding'), 350);
    return () => clearTimeout(id);
  }, [setupDue]);

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="report" />
      <Tabs.Screen name="muhasabah" />
      <Tabs.Screen name="qada" />
      <Tabs.Screen name="my-list" />
    </Tabs>
  );
}
