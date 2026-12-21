import { EXPLANATIONS, type ExplanationId } from '../../catalogue';
import { C, LANG, LANG_ROOTS } from '../i18n';

/** Each explanation's social card, used as its picture in the list. */
const CARD_FILE = 'og.png';

/** The list of every explanation, in this page's language, with the current one marked. */
export function mountMenu(root: HTMLElement, current: ExplanationId): { toggle: () => void } {
  const nav = document.createElement('nav');
  nav.className = 'menu';
  nav.hidden = true;
  nav.setAttribute('aria-label', C.controls.explanations);
  const base = LANG_ROOTS.find((l) => l.lang === LANG)!.path;
  for (const e of EXPLANATIONS) {
    const a = document.createElement('a');
    a.href = base + e.slug;
    if (e.id === current) a.setAttribute('aria-current', 'page');
    const img = document.createElement('img');
    img.src = `/${e.slug}${CARD_FILE}`;
    img.alt = '';
    img.loading = 'lazy';
    const title = document.createElement('span');
    title.textContent = C.titles[e.id];
    const length = document.createElement('small');
    length.textContent = `${e.seconds} ${C.seconds}`;
    a.append(img, title, length);
    nav.append(a);
  }
  root.append(nav);
  const toggle = (): void => {
    nav.hidden = !nav.hidden;
  };
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !nav.hidden) toggle();
  });
  return { toggle };
}
