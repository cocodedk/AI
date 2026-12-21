import { type ExplanationId, explanation } from '../../catalogue';
import { SPEEDS, UI_IDLE_MS } from '../constants/playback';
import { C, LANG, LANG_ROOTS } from '../i18n';
import type { Playback } from '../playback';
import { type InfoContent, mountInfo } from './info';
import { mountMenu } from './menu';

export interface BarOptions {
  id: ExplanationId;
  /** Each scene's name in the page's language, by scene id, for the time display. */
  scenes: Record<string, string>;
  /** The explanation's own buttons, placed after the speeds. */
  extras: HTMLElement[];
  info: InfoContent;
}

export function button(text: string, title: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.title = title;
  b.setAttribute('aria-label', title);
  b.addEventListener('click', onClick);
  return b;
}

export function sep(): HTMLElement {
  const s = document.createElement('span');
  s.className = 'sep';
  return s;
}

/** Links to the same explanation in the other languages. */
function languageLinks(id: ExplanationId): HTMLElement[] {
  return LANG_ROOTS.filter((l) => l.lang !== LANG).map((l) => {
    const a = document.createElement('a');
    a.className = 'lang';
    a.href = l.path + explanation(id).slug;
    a.lang = l.lang;
    a.hreflang = l.lang;
    a.textContent = l.name;
    a.title = `${C.controls.language}: ${l.name}`;
    return a;
  });
}

/** The control bar every explanation has (it fades when idle), with the info panel and the list of explanations. */
export function mountBar(root: HTMLElement, playback: Playback, opt: BarOptions): void {
  const bar = document.createElement('div');
  bar.className = 'bar';
  const info = mountInfo(root, playback, opt.info);
  const menu = mountMenu(root, opt.id);
  const play = button('❚❚', C.controls.play, () => playback.setPlaying(!playback.playing));
  const time = document.createElement('span');
  time.className = 'time';
  const speeds = SPEEDS.map((s) => button(`${s}×`, `${C.controls.speed} ${s}×`, () => playback.setSpeed(s)));
  bar.append(
    button('⟲', C.controls.restart, () => playback.restart()),
    button('‹', C.controls.previous, () => playback.step(-1)),
    play,
    button('›', C.controls.next, () => playback.step(1)),
    time,
    sep(),
    ...speeds,
    sep(),
    ...opt.extras,
    button('⛶', C.controls.fullscreen, () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())),
    button('i', C.controls.about, () => info.toggle()),
    sep(),
    button('☰', C.controls.explanations, () => menu.toggle()),
    ...languageLinks(opt.id),
  );
  root.append(bar);

  const sync = (): void => {
    play.textContent = playback.playing ? '❚❚' : '▶';
    speeds.forEach((b, i) => b.setAttribute('aria-pressed', String(SPEEDS[i] === playback.speed)));
  };
  playback.onChange(sync);
  sync();

  let shown = '';
  const showTime = (): void => {
    const text = `${opt.scenes[playback.scene().id]} · ${Math.floor(playback.t)}/${playback.loopSeconds}s`;
    if (text !== shown) time.textContent = shown = text;
    requestAnimationFrame(showTime);
  };
  showTime();

  let idle = 0;
  const wake = (): void => {
    bar.classList.remove('idle');
    clearTimeout(idle);
    idle = window.setTimeout(() => (bar.matches(':hover, :focus-within') ? wake() : bar.classList.add('idle')), UI_IDLE_MS);
  };
  addEventListener('pointermove', wake);
  addEventListener('pointerdown', wake);
  addEventListener('keydown', (e) => {
    wake();
    if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      playback.setPlaying(!playback.playing);
    }
  });
  wake();
}
