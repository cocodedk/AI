import { C } from '../i18n';
import type { Playback } from '../playback';

export interface InfoContent {
  title: string;
  sections: readonly (readonly [string, string])[];
  /** Further reading: a title and its address. */
  links: readonly (readonly [string, string])[];
  note: string;
}

/** The side panel with explanations and links. Opening it pauses the animation. */
export function mountInfo(root: HTMLElement, playback: Playback, content: InfoContent): { toggle: () => void } {
  const panel = document.createElement('aside');
  panel.className = 'info';
  panel.hidden = true;
  panel.setAttribute('aria-label', C.controls.about);
  const h = document.createElement('h2');
  h.textContent = content.title;
  panel.append(h);
  for (const [title, text] of content.sections) {
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    panel.append(h3, p);
  }
  const h3 = document.createElement('h3');
  h3.textContent = C.readMore;
  panel.append(h3);
  for (const [title, href] of content.links) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = title;
    p.append(a);
    panel.append(p);
  }
  const note = document.createElement('p');
  note.className = 'note';
  note.textContent = content.note;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = '✕';
  close.setAttribute('aria-label', C.controls.close);
  panel.append(note, close);
  root.append(panel);

  const toggle = (): void => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) playback.setPlaying(false);
  };
  close.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle();
  });
  return { toggle };
}
