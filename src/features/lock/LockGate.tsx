import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { LockScreen } from './LockScreen';
import { authenticate, canUseLock, enableLock } from './lockService';

export function LockGate({ children }: { children: React.ReactNode }) {
  const appLock = useAppStore((s) => s.settings.appLock);
  const lockAfterMs = useAppStore((s) => s.settings.lockAfterMs);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [locked, setLocked] = useState(appLock); // memory only, never persisted
  const [cover, setCover] = useState(false);
  const [message, setMessage] = useState<string | undefined>();
  const authInProgress = useRef(false);
  const leftAt = useRef<number | null>(null);
  const autoTried = useRef(false);
  const cfg = useRef({ appLock, lockAfterMs });
  useEffect(() => {
    cfg.current = { appLock, lockAfterMs };
  }, [appLock, lockAfterMs]);

  const unlock = useCallback(async () => {
    if (authInProgress.current) return;
    authInProgress.current = true;
    try {
      const can = await canUseLock();
      if (!can.ok && can.reason === 'noScreenLock') {
        // The phone's screen lock was removed: do not lock the user out forever.
        updateSettings({ appLock: false });
        setLocked(false);
        return;
      }
      const r = await authenticate();
      if (r.ok) {
        setMessage(undefined);
        setLocked(false);
      } else {
        setMessage(r.reason === 'cancelled' ? t('lock.cancelled') : t('lock.failed'));
      }
    } finally {
      // The system prompt can emit AppState events just after it closes.
      setTimeout(() => {
        authInProgress.current = false;
        leftAt.current = null;
      }, 600);
    }
  }, [updateSettings]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (authInProgress.current) return;
      const { appLock: on, lockAfterMs: after } = cfg.current;
      if (next === 'inactive' || next === 'background') {
        if (!on) return;
        setCover(true);
        if (leftAt.current === null) leftAt.current = Date.now();
      } else if (next === 'active') {
        setCover(false);
        const left = leftAt.current;
        leftAt.current = null;
        if (on && left !== null && Date.now() - left >= after) {
          autoTried.current = false;
          setLocked(true);
        }
      }
    });
    return () => sub.remove();
  }, []);

  // Auto-prompt once per lock.
  useEffect(() => {
    if (locked && appLock && !autoTried.current) {
      autoTried.current = true;
      void unlock();
    }
    if (!locked) autoTried.current = false;
  }, [locked, appLock, unlock]);

  const isLocked = locked && appLock;

  return (
    <View style={styles.fill}>
      <View
        style={styles.fill}
        accessibilityElementsHidden={isLocked}
        importantForAccessibility={isLocked ? 'no-hide-descendants' : 'auto'}
      >
        {children}
      </View>
      {isLocked ? (
        <LockScreen onUnlock={unlock} message={message} />
      ) : cover && appLock ? (
        <LockScreen cover />
      ) : null}
      {__DEV__ ? <DevLockToggle /> : null}
    </View>
  );
}

/** __DEV__ only: lets us test the lock before Settings (T16) exists. */
function DevLockToggle() {
  const { colors } = useTheme();
  const appLock = useAppStore((s) => s.settings.appLock);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [msg, setMsg] = useState('');
  const onPress = async () => {
    if (appLock) {
      updateSettings({ appLock: false });
      setMsg('');
      return;
    }
    const r = await enableLock();
    if (r.ok) {
      updateSettings({ appLock: true });
      setMsg('');
    } else {
      setMsg(r.message ?? r.reason);
    }
  };
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.dev, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <Meta>{appLock ? t('lock.devDisable') : t('lock.devEnable')}</Meta>
      {msg ? <Meta>{msg}</Meta> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dev: {
    position: 'absolute',
    start: 8,
    bottom: 110,
    minHeight: 44,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    opacity: 0.6,
    zIndex: 2000,
  },
});
