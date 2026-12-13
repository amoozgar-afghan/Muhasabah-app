import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useNotificationDeepLink, useReminderSync } from '@/features/reminders/reminderService';
import { GuideOverlay } from '@/features/guide/GuideOverlay';
import { LockGate } from '@/features/lock/LockGate';
import { ToastHost } from '@/components/Toast';
import { fontMap } from '@/theme/fonts';
import { useAppStore } from '@/store/useAppStore';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync();

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Android lays sheet content out at the largest detent, so at 0.6 the bottom of a long form
// (and its footer button) sat off screen and could not be scrolled to. Android opens sheets full height.
const SHEET: ComponentProps<typeof Stack.Screen>['options'] = {
  presentation: 'formSheet',
  sheetAllowedDetents: Platform.OS === 'android' ? [1] : [0.6, 1],
  sheetInitialDetentIndex: 0,
  sheetGrabberVisible: true,
};

function Shell() {
  const { colors, scheme } = useTheme();
  useNotificationDeepLink();
  const onboarded = useAppStore((s) => s.onboarded);
  useReminderSync(onboarded, useAppStore.getState().settings);
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="settings-qada" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="dev-components" />
        <Stack.Screen name="history/[id]" />
        <Stack.Screen name="item/[id]" options={SHEET} />
        <Stack.Screen name="add/zikr" options={SHEET} />
        <Stack.Screen name="add/deed" options={SHEET} />
        <Stack.Screen name="add/custom" options={SHEET} />
        <Stack.Screen name="schedule/[id]" options={SHEET} />
        <Stack.Screen name="report-range" options={SHEET} />
        <Stack.Screen name="qada-add" options={SHEET} />
        <Stack.Screen name="restore" options={SHEET} />
      </Stack>
      <GuideOverlay />
      <ToastHost />
    </>
  );
}

/** On a wide browser window, keep the app at phone width in the middle. Native: no wrapper. */
function WebFrame({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    // Browsers scroll an overflow:hidden box when focus lands on a screen that is off to the side,
    // which leaves whole screens shifted. Such boxes are never meant to scroll, so put them back.
    const onScroll = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || (el.scrollLeft === 0 && el.scrollTop === 0)) return;
      const cs = getComputedStyle(el);
      if (cs.overflowX === 'hidden' && cs.overflowY === 'hidden') {
        el.scrollLeft = 0;
        el.scrollTop = 0;
      }
    };
    document.addEventListener('scroll', onScroll, true);
    return () => document.removeEventListener('scroll', onScroll, true);
  }, []);
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: colors.nav }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', overflow: 'hidden', backgroundColor: colors.bg }}>
        {children}
      </View>
    </View>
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
        <WebFrame>
          <LockGate>
            <Shell />
          </LockGate>
        </WebFrame>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
