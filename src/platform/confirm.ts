import { Alert, Platform } from 'react-native';
import { t } from '@/i18n/t';

/** Asks before a destructive step. Alert buttons do nothing on web, so web uses the browser dialog. */
export function confirmAction(opts: { title: string; body: string; confirmText: string; onConfirm(): void }): void {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${opts.title}\n\n${opts.body}`)) opts.onConfirm();
    return;
  }
  Alert.alert(opts.title, opts.body, [
    { text: t('common.cancel'), style: 'cancel' },
    { text: opts.confirmText, style: 'destructive', onPress: opts.onConfirm },
  ]);
}

/** One-button message that also shows on web. */
export function notify(title: string, body: string): void {
  if (Platform.OS === 'web') {
    globalThis.alert?.(`${title}\n\n${body}`);
    return;
  }
  Alert.alert(title, body);
}
