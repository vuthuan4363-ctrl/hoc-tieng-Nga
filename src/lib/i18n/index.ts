/**
 * Khung i18n tối giản: t('nav.home'), t('ex.progress', { i: 1, n: 5 }).
 * Hiện chỉ có tiếng Việt; thêm ngôn ngữ bằng cách đăng ký bộ chuỗi cùng cấu trúc.
 */
import { vi, type Messages } from './vi';

type Path<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Path<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Path<Messages>;

const bundles: Record<string, Messages> = { vi };
let current: Messages = vi;

export function setLocale(locale: string): void {
  current = bundles[locale] ?? vi;
  document.documentElement.lang = bundles[locale] ? locale : 'vi';
}

export function registerLocale(locale: string, messages: Messages): void {
  bundles[locale] = messages;
}

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  let v: unknown = current;
  for (const part of key.split('.')) v = (v as Record<string, unknown>)[part];
  let s = typeof v === 'string' ? v : key;
  if (params)
    for (const [k, val] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(val));
  return s;
}
