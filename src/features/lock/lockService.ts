import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import { t } from '@/i18n/t';

export type LockCheck =
  | { ok: true }
  | { ok: false; reason: 'noScreenLock' | 'cancelled' | 'error'; message?: string };

/** The lock uses the phone's own screen lock, which a browser does not have. */
export const LOCK_SUPPORTED = Platform.OS !== 'web';

export async function canUseLock(): Promise<LockCheck> {
  if (!LOCK_SUPPORTED) return { ok: false, reason: 'noScreenLock', message: t('settings.mobileOnly') };
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (level === LocalAuthentication.SecurityLevel.NONE) {
      return { ok: false, reason: 'noScreenLock', message: t('lock.noScreenLock') };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: 'error', message: String(e) };
  }
}

export async function authenticate(): Promise<LockCheck> {
  if (!LOCK_SUPPORTED) return { ok: false, reason: 'noScreenLock', message: t('settings.mobileOnly') };
  try {
    const r = await LocalAuthentication.authenticateAsync({
      promptMessage: t('lock.prompt'),
      promptSubtitle: t('lock.subtitle'),
      cancelLabel: t('common.cancel'),
      disableDeviceFallback: false,
      requireConfirmation: false,
    });
    if (r.success) return { ok: true };
    if (r.error === 'not_enrolled' || r.error === 'passcode_not_set') {
      return { ok: false, reason: 'noScreenLock', message: t('lock.noScreenLock') };
    }
    const cancelled = r.error === 'user_cancel' || r.error === 'system_cancel' || r.error === 'app_cancel';
    return { ok: false, reason: cancelled ? 'cancelled' : 'error', message: r.error };
  } catch (e) {
    return { ok: false, reason: 'error', message: String(e) };
  }
}

/** Settings toggle: caller saves appLock=true only when this returns ok. */
export async function enableLock(): Promise<LockCheck> {
  const can = await canUseLock();
  if (!can.ok) return can;
  return authenticate();
}
