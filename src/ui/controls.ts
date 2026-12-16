import { STAGE_H, STAGE_W } from '../constants/layout';
import { DIFFICULTIES } from '../constants/sim';
import { LOOP_SECONDS, SCENES, SPEEDS, UI_IDLE_MS } from '../constants/timing';
import { sceneIndexAt } from '../frame/timeline';
import type { Player } from '../player';
import { mountInfo } from './info';

const ZOOM_STEP = 1.1;
const DIFFICULTY_LABEL = { simple: 'Simple', medium: 'Medium', complex: 'Complex' } as const;

function button(text: string, title: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.title = title;
  b.setAttribute('aria-label', title);
  b.addEventListener('click', onClick);
  return b;
}

function sep(): HTMLElement {
  const s = document.createElement('span');
  s.className = 'sep';
  return s;
}

/** The control bar (fades when idle), drag-to-pan and wheel-to-zoom. */
export function mountControls(root: HTMLElement, canvas: HTMLCanvasElement, player: Player): void {
  const bar = document.createElement('div');
  bar.className = 'bar';
  const info = mountInfo(root, player);
  const play = button('❚❚', 'Play or pause (space)', () => player.setPlaying(!player.playing));
  const time = document.createElement('span');
  time.className = 'time';
  const speeds = SPEEDS.map((s) => button(`${s}×`, `Speed ${s}×`, () => player.setSpeed(s)));
  const levels = DIFFICULTIES.map((d) => button(DIFFICULTY_LABEL[d], `${DIFFICULTY_LABEL[d]} maze`, () => player.setDifficulty(d)));
  const labels = button('Aa', 'Show or hide labels', () => player.setLabels(!player.labels));
  bar.append(
    button('⟲', 'Restart', () => player.restart()),
    button('‹', 'Previous scene', () => player.step(-1)),
    play,
    button('›', 'Next scene', () => player.step(1)),
    time,
    sep(),
    ...speeds,
    sep(),
    ...levels,
    sep(),
    labels,
    button('⌖', 'Reset view', () => player.resetCamera()),
    button('⛶', 'Fullscreen', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())),
    button('i', 'About this animation', () => info.toggle()),
  );
  root.append(bar);

  const sync = (): void => {
    play.textContent = player.playing ? '❚❚' : '▶';
    speeds.forEach((b, i) => b.setAttribute('aria-pressed', String(SPEEDS[i] === player.speed)));
    levels.forEach((b, i) => b.setAttribute('aria-pressed', String(DIFFICULTIES[i] === player.run.difficulty)));
    labels.setAttribute('aria-pressed', String(player.labels));
  };
  player.onChange(sync);
  sync();

  const showTime = (): void => {
    time.textContent = `${SCENES[sceneIndexAt(player.t)].id} · ${Math.floor(player.t)}/${LOOP_SECONDS}s`;
    requestAnimationFrame(showTime);
  };
  showTime();

  let idle = 0;
  const wake = (): void => {
    bar.classList.remove('idle');
    clearTimeout(idle);
    idle = window.setTimeout(() => bar.matches(':hover, :focus-within') ? wake() : bar.classList.add('idle'), UI_IDLE_MS);
  };
  addEventListener('pointermove', wake);
  addEventListener('pointerdown', wake);
  addEventListener('keydown', (e) => {
    wake();
    if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      player.setPlaying(!player.playing);
    }
  });
  wake();

  const worldPerPixel = (): number => 1 / (Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H) * player.frame().camera.zoom);
  let drag: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = worldPerPixel();
    player.panBy(-(e.clientX - drag.x) * k, -(e.clientY - drag.y) * k);
    drag = { x: e.clientX, y: e.clientY };
  });
  const end = (): void => {
    drag = null;
    canvas.classList.remove('dragging');
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    player.zoomBy(e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
  }, { passive: false });
}
