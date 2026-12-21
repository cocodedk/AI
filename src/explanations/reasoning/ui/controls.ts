import { STAGE_H, STAGE_W } from '../../../shared/constants/stage';
import { button, mountBar, sep } from '../../../shared/ui/bar';
import { DIFFICULTIES } from '../constants/sim';
import { S } from '../i18n';
import type { Player } from '../player';

const ZOOM_STEP = 1.1;

/** Research the info panel links to. */
const LINKS: [string, string][] = [
  ['Training Large Language Models to Reason in a Continuous Latent Space (Coconut)', 'https://arxiv.org/abs/2412.06769'],
  ['Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach', 'https://arxiv.org/abs/2502.05171'],
  ['Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', 'https://arxiv.org/abs/2201.11903'],
];

/** The shared control bar with this animation's own buttons, plus drag-to-pan and wheel-to-zoom. */
export function mountControls(root: HTMLElement, canvas: HTMLCanvasElement, player: Player): void {
  const levels = DIFFICULTIES.map((d) => button(S.controls.difficulty[d], `${S.controls.maze}: ${S.controls.difficulty[d]}`, () => player.setDifficulty(d)));
  const labels = button('Aa', S.controls.labels, () => player.setLabels(!player.labels));
  mountBar(root, player, {
    id: 'reasoning',
    scenes: S.scenes,
    extras: [...levels, sep(), labels, button('⌖', S.controls.resetView, () => player.resetCamera())],
    info: { ...S.info, links: LINKS },
  });

  const sync = (): void => {
    levels.forEach((b, i) => b.setAttribute('aria-pressed', String(DIFFICULTIES[i] === player.run.difficulty)));
    labels.setAttribute('aria-pressed', String(player.labels));
  };
  player.onChange(sync);
  sync();

  const worldPerPixel = (): number => 1 / (Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H) * player.frame().camera.zoom);
  canvas.classList.add('pannable');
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
