import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import { HINT_ABOVE_BAR_PX } from './constants/stage';
import { RTL } from './i18n';
import type { Playback } from './playback';
import './styles/main.css';

const MAX_DPR = 2;
const SLOW_FRAME_MS = 28;
const SLOW_FRAMES_TO_DROP = 30;
const MAX_STEP_SECONDS = 0.1;

export interface Stage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** The visitor asked for reduced motion; never set in a recording. */
  reduced: boolean;
  /** Canvas y for the scene caption, so it clears the control bar; absent in a recording, where it keeps the stage's own place. */
  hintY?: number;
}

export interface Show {
  render: (stage: Stage) => void;
  /** Mounts the controls and tools; not called in a recording. */
  mount: (stage: Stage) => void;
}

/** Sizes the canvas, loads the fonts and runs the frame loop; in a video or social-card export (?record) it exposes renderAt(seconds) instead. */
export async function boot(playback: Playback, show: Show): Promise<void> {
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const record = new URLSearchParams(location.search).has('record');
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d')!;
  const stage = (): Stage => ({
    canvas, ctx, reduced: !record && reducedQuery.matches,
    hintY: record ? undefined : canvas.height - HINT_ABOVE_BAR_PX * (canvas.height / innerHeight),
  });
  let dprCap = MAX_DPR;
  let slowFrames = 0;

  function resize(): void {
    const dpr = record ? 1 : Math.min(devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
  }

  let last = performance.now();
  function tick(now: number): void {
    const ms = now - last;
    last = now;
    playback.advance(Math.min(ms / 1000, MAX_STEP_SECONDS));
    show.render(stage());
    slowFrames = ms > SLOW_FRAME_MS ? slowFrames + 1 : 0;
    if (slowFrames > SLOW_FRAMES_TO_DROP && dprCap > 1) {
      dprCap = 1;
      resize();
    }
    requestAnimationFrame(tick);
  }

  addEventListener('resize', resize);
  resize();
  if (RTL) await import('@fontsource/vazirmatn/400.css');
  await Promise.all([
    document.fonts.load('400 30px Inter'),
    document.fonts.load('600 30px Inter'),
    ...(RTL ? [document.fonts.load('400 30px Vazirmatn', 'فارسی')] : []),
  ]);

  if (record) {
    document.documentElement.classList.add('recording');
    (window as unknown as { renderAt: (s: number) => void }).renderAt = (s: number) => {
      playback.seek(s);
      show.render(stage());
    };
    show.render(stage());
  } else {
    show.mount(stage());
    requestAnimationFrame(tick);
  }
}
