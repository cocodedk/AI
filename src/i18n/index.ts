import { da } from './da';
import { en, type Strings } from './en';
import { fa } from './fa';

export const LANGS = { en, da, fa } as const;
export type Lang = keyof typeof LANGS;

/** Each page's address and the name a reader of that language knows it by, for the switcher. */
export const LANG_PAGES: readonly { lang: Lang; path: string; name: string }[] = [
  { lang: 'en', path: '/', name: 'English' },
  { lang: 'da', path: '/da/', name: 'Dansk' },
  { lang: 'fa', path: '/fa/', name: 'فارسی' },
];

/** The page's language from <html lang>; English outside a browser and for any other value. */
export function pageLang(): Lang {
  const l = typeof document === 'undefined' ? 'en' : document.documentElement.lang;
  return l in LANGS ? (l as Lang) : 'en';
}

export const LANG: Lang = pageLang();
export const S: Strings = LANGS[LANG];
export const RTL = LANG === 'fa';
/** The canvas text face: Persian needs Vazirmatn, with Inter kept for Latin glyphs and arrows. */
export const TEXT_FONT = RTL ? 'Vazirmatn, Inter, sans-serif' : 'Inter, sans-serif';
