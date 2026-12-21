import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import { RTL } from './i18n';
import '../../shared/styles/main.css';
import { HINT_ABOVE_BAR_PX } from './constants/layout';
import { STATE_POINTS, STATE_POINTS_REDUCED } from './constants/sim';
import { drawFrame } from './draw/scene';
import { fitView } from '../../shared/view';
import { Player } from './player';
import { mountControls } from './ui/controls';
import { registerTools } from './webmcp';

const MAX_DPR = 2;
const SLOW_FRAME_MS = 28;
const SLOW_FRAMES_TO_DROP = 30;
const MAX_STEP_SECONDS = 0.1;

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const record = new URLSearchParams(location.search).has('record');
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const player = new Player();
let dprCap = MAX_DPR;
let slowFrames = 0;

function resize(): void {
  const dpr = record ? 1 : Math.min(devicePixelRatio || 1, dprCap);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}

function render(): void {
  const frame = player.frame();
  const reduced = reducedQuery.matches;
  const view = fitView(canvas.width, canvas.height, frame.camera);
  drawFrame(ctx, view, frame, player.run, reduced ? STATE_POINTS_REDUCED : STATE_POINTS, {
    labels: player.labels,
    reduced,
    hintY: record ? undefined : canvas.height - HINT_ABOVE_BAR_PX * (canvas.height / innerHeight),
  });
}

let last = performance.now();
function tick(now: number): void {
  const ms = now - last;
  last = now;
  player.advance(Math.min(ms / 1000, MAX_STEP_SECONDS));
  render();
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
  player.setPlaying(false);
  (window as unknown as { renderAt: (s: number) => void }).renderAt = (s: number) => {
    player.seek(s);
    render();
  };
  render();
} else {
  mountControls(document.getElementById('ui')!, canvas, player);
  registerTools(player);
  requestAnimationFrame(tick);
}
