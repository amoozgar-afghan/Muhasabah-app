import { en } from './en';

export function t(key: string, vars?: Record<string, string | number>): string {
  let cur: unknown = en;
  for (const part of key.split('.')) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      cur = undefined;
      break;
    }
  }
  if (typeof cur !== 'string') {
    if (__DEV__) console.warn(`[i18n] missing key: ${key}`);
    return key;
  }
  if (!vars) return cur;
  return cur.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
