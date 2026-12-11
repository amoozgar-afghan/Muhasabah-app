import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ComponentProps } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useNotificationDeepLink } from '@/features/reminders/reminderService';
import { GuideOverlay } from '@/features/guide/GuideOverlay';
import { LockGate } from '@/features/lock/LockGate';
import { ToastHost } from '@/components/Toast';
import { fontMap } from '@/theme/fonts';
import { useAppStore } from '@/store/useAppStore';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const SHEET: ComponentProps<typeof Stack.Screen>['options'] = {
  presentation: 'formSheet',
  sheetAllowedDetents: [0.6, 1],
  sheetInitialDetentIndex: 0,
  sheetGrabberVisible: true,
};

function Shell() {
  const { colors, scheme } = useTheme();
  useNotificationDeepLink();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="dev-components" />
        <Stack.Screen name="item/[id]" options={SHEET} />
        <Stack.Screen name="add/zikr" options={SHEET} />
        <Stack.Screen name="add/deed" options={SHEET} />
        <Stack.Screen name="add/custom" options={SHEET} />
        <Stack.Screen name="schedule/[id]" options={SHEET} />
        <Stack.Screen name="report-range" options={SHEET} />
        <Stack.Screen name="qada-add" options={SHEET} />
      </Stack>
      <GuideOverlay />
      <ToastHost />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts(fontMap);
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const ready = (loaded || !!error) && hasHydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LockGate>
          <Shell />
        </LockGate>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
