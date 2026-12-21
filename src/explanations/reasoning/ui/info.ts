import { S } from '../i18n';
import type { Player } from '../player';

const LINKS: [string, string][] = [
  ['Training Large Language Models to Reason in a Continuous Latent Space (Coconut)', 'https://arxiv.org/abs/2412.06769'],
  ['Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach', 'https://arxiv.org/abs/2502.05171'],
  ['Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', 'https://arxiv.org/abs/2201.11903'],
];


/** The side panel with explanations and research links. Opening it pauses the animation. */
export function mountInfo(root: HTMLElement, player: Player): { toggle: () => void } {
  const panel = document.createElement('aside');
  panel.className = 'info';
  panel.hidden = true;
  panel.setAttribute('aria-label', S.controls.about);
  const h = document.createElement('h2');
  h.textContent = S.info.title;
  panel.append(h);
  for (const [title, text] of S.info.sections) {
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    panel.append(h3, p);
  }
  const h3 = document.createElement('h3');
  h3.textContent = S.info.readMore;
  panel.append(h3);
  for (const [title, href] of LINKS) {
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
  note.textContent = S.info.note;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = '✕';
  close.setAttribute('aria-label', S.controls.close);
  panel.append(note, close);
  root.append(panel);

  const toggle = (): void => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) player.setPlaying(false);
  };
  close.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle();
  });
  return { toggle };
}
