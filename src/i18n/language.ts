import { useCallback, useSyncExternalStore } from 'react';
import { inputMessages, uiMessages } from './messages';
import { additionalMessages } from './additionalMessages';

export type UiLang = 'th' | 'en';
const storageKey = 'condohub_ui_lang';
const listeners = new Set<() => void>();

let language: UiLang = 'th';
try { if (localStorage.getItem(storageKey) === 'en') language = 'en'; }
catch { /* Thai is available without browser storage. */ }

export function initLanguage() {
  document.documentElement.lang = language;
  document.title = language === 'en' ? 'CondoHub — Buy, sell and rent condos' : 'CondoHub — แพลตฟอร์มลงประกาศขายและปล่อยเช่าคอนโด';
}

export function setUiLang(next: UiLang) {
  language = next;
  try { localStorage.setItem(storageKey, next); } catch { /* Keep the selection for this visit. */ }
  initLanguage();
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
export const getUiLang = () => language;

export function contentLanguage(text: string): UiLang | undefined {
  return /[\u0e00-\u0e7f]/.test(text) ? 'th' : undefined;
}

export function translate(lang: UiLang, source: string, values: Record<string, string | number> = {}) {
  const key = source.trim();
  const message = lang === 'en' ? additionalMessages[key] ?? uiMessages[key] ?? inputMessages[key] ?? key : key;
  return source.replace(key, () => message.replace(/\{(\w+)\}/g, (token, id: string) => String(values[id] ?? token)));
}

export function useUiLang() {
  return useSyncExternalStore(subscribe, getUiLang, getUiLang);
}

export function useT() {
  const lang = useUiLang();
  return useCallback((source: string, values?: Record<string, string | number>) => translate(lang, source, values), [lang]);
}
