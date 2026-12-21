import { COLOR } from '../../../shared/constants/colors';
import { HALF_W, MAZE_SMALL, STAGE_H } from '../constants/layout';
import type { Frame } from '../frame/types';
import type { Run } from '../sim/run';
import { drawAnswer } from './answer';
import type { Paint } from './context';
import { buildCloud, drawHiddenState } from './hiddenState';
import { drawInput } from './input';
import { drawLoop } from './loops';
import { drawMaze } from './maze';
import { drawNetwork } from './network';
import { drawLabel, drawPinned } from './text';
import { drawBoundaries, drawTokens } from './tokens';
import { applyWorld, type View } from '../../../shared/view';

export interface DrawOptions {
  labels: boolean;
  reduced: boolean;
  /** Canvas y for the scene hints, so they clear the page's control bar; the stage's own place when absent. */
  hintY?: number;
}

let cloud: ReturnType<typeof buildCloud> | null = null;
let cloudPoints = 0;

function backdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLOR.background;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.7);
  g.addColorStop(0, `${COLOR.inactive}59`);
  g.addColorStop(1, `${COLOR.background}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Paints one frame. Everything it shows comes from the frame and the run; nothing is remembered between calls. */
export function drawFrame(ctx: CanvasRenderingContext2D, v: View, frame: Frame, run: Run, points: number, opt: DrawOptions): void {
  if (!cloud || cloudPoints !== points) {
    cloud = buildCloud(points);
    cloudPoints = points;
  }
  const { width, height } = ctx.canvas;
  backdrop(ctx, width, height);
  applyWorld(ctx, v);
  const p: Paint = { ctx, px: 1 / (v.scale * v.cam.zoom), zoom: v.cam.zoom, t: frame.t, labels: opt.labels };
  if (frame.separator > 0) {
    ctx.globalAlpha = frame.separator * 0.5;
    ctx.fillStyle = COLOR.inactive;
    ctx.fillRect(HALF_W - p.px / 2, 110, p.px, STAGE_H - 160);
  }
  frame.sides.forEach((s, side) => {
    drawNetwork(p, side, s);
    drawLoop(p, side, s, run.tokens);
    drawBoundaries(p, side, s);
    if (s.state) drawHiddenState(p, cloud!, s.state, side === 1, s.dim, opt.reduced);
    drawInput(p, side, s);
    drawTokens(p, side, s);
  });
  frame.mazes.forEach((m, side) => {
    const fore = Math.max(0, Math.min(1, (m.size - MAZE_SMALL * 1.2) / MAZE_SMALL));
    if (fore > 0) {
      ctx.globalAlpha = 0.82 * fore * m.alpha;
      ctx.fillStyle = COLOR.background;
      ctx.fillRect(m.x - m.size * 0.58, m.y - m.size * 0.58, m.size * 1.16, m.size * 1.16);
    }
    drawMaze(p, run, side, m, frame.sides[side].mazeProgress, frame.solved);
  });
  drawAnswer(p, frame.answer);
  if (opt.labels) for (const l of frame.labels) drawLabel(p, l);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (opt.labels) drawPinned(ctx, v, frame.labels, opt.hintY);
  if (frame.fade < 1) {
    ctx.globalAlpha = 1 - frame.fade;
    ctx.fillStyle = COLOR.background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.globalAlpha = 1;
}
