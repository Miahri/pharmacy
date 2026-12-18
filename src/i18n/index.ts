import { useCallback } from 'react';
import { useApp } from '@/store/app';
import type { Lang, Medicine } from '@/types';
import { DICTS, type DictKey } from './dict';

export type TFn = (key: DictKey, params?: Record<string, string | number>) => string;

export function translate(lang: Lang, key: DictKey, params?: Record<string, string | number>) {
  let s = DICTS[lang][key] ?? DICTS.ru[key] ?? key;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function useT() {
  const lang = useApp((s) => s.lang);
  const t: TFn = useCallback((key, params) => translate(lang, key, params), [lang]);
  return { t, lang };
}

const locale = (lang: Lang) => (lang === 'en' ? 'en-US' : 'ru-RU');

export const fmtPrice = (n: number, lang: Lang) =>
  `${new Intl.NumberFormat(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)} TMT`;

export const fmtNum = (n: number, lang: Lang, digits = 1) =>
  new Intl.NumberFormat(locale(lang), { maximumFractionDigits: digits }).format(n);

export const medName = (m: Medicine, lang: Lang) => (lang === 'ru' ? m.nameRu : m.name);
export const innName = (m: Medicine, lang: Lang) => (lang === 'ru' ? m.innRu : m.inn);

export function fmtDistance(km: number, t: TFn, lang: Lang) {
  return km < 1 ? `${Math.round((km * 1000) / 10) * 10} ${t('m')}` : `${fmtNum(km, lang)} ${t('km')}`;
}

export function fmtAgo(min: number, t: TFn) {
  return min < 60 ? t('minAgo', { n: min }) : t('hAgo', { n: Math.round(min / 60) });
}

export function plural(n: number, lang: Lang, key1: DictKey, keyN: DictKey, t: TFn) {
  return n === 1 && lang !== 'tk' ? t(key1) : t(keyN, { n });
}
