import { da } from './da';
import { type Common, en } from './en';
import { fa } from './fa';

export type Lang = 'en' | 'da' | 'fa';
export const COMMON: Record<Lang, Common> = { en, da, fa };

/** Each language's root address and the name a reader of that language knows it by, for the switcher. */
export const LANG_ROOTS: readonly { lang: Lang; path: string; name: string }[] = [
  { lang: 'en', path: '/', name: 'English' },
  { lang: 'da', path: '/da/', name: 'Dansk' },
  { lang: 'fa', path: '/fa/', name: 'فارسی' },
];

/** The page's language from <html lang>; English outside a browser and for any other value. */
export function pageLang(): Lang {
  const l = typeof document === 'undefined' ? 'en' : document.documentElement.lang;
  return l in COMMON ? (l as Lang) : 'en';
}

export const LANG: Lang = pageLang();
export const RTL = LANG === 'fa';
/** The face for Latin text and for numbers in every language. */
export const LATIN_FONT = 'Inter, sans-serif';
/** The canvas text face: Persian needs Vazirmatn, with Inter kept for Latin glyphs and arrows. */
export const TEXT_FONT = RTL ? `Vazirmatn, ${LATIN_FONT}` : LATIN_FONT;

/** This page's language out of one set of texts per language. */
export function pick<T>(sets: Record<Lang, T>): T {
  return sets[LANG];
}

export const C: Common = pick(COMMON);
