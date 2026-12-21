import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT } from '../../../shared/constants/ornament';
import { chamfered } from '../../../shared/draw/shapes';
import { HOUSING } from '../constants/look';
import { LATENT_CYCLES } from '../constants/sim';
import type { MazePlacement } from '../frame/types';
import { cellCol, cellRow, type Maze } from '../sim/maze';
import { support } from '../sim/reasoning';
import type { Run } from '../sim/run';
import { glow, mixColor, type Paint } from './context';

function centre(m: Maze, at: MazePlacement, cell: number): [number, number] {
  const s = at.size / m.size;
  return [at.x - at.size / 2 + (cellCol(m, cell) + 0.5) * s, at.y - at.size / 2 + (cellRow(m, cell) + 0.5) * s];
}

/** The maze sits in a chamfered recess with a rim, like the machines of the other animation; it scales with the maze. */
function housing(p: Paint, at: MazePlacement): void {
  const { ctx } = p;
  const k = at.size / HOUSING.at;
  const side = at.size + 2 * HOUSING.pad * k;
  ctx.globalAlpha = at.alpha * HOUSING.recessAlpha;
  ctx.fillStyle = ORNAMENT.recess;
  chamfered(ctx, at.x, at.y, side, side, HOUSING.cut * k);
  ctx.fill();
  ctx.strokeStyle = COLOR.wall;
  ctx.globalAlpha = at.alpha * HOUSING.rimAlpha;
  ctx.lineWidth = Math.max(p.px, HOUSING.rim * k);
  ctx.stroke();
  ctx.globalAlpha = at.alpha * HOUSING.innerAlpha;
  ctx.lineWidth = p.px;
  const inner = side - 2 * HOUSING.innerInset * k;
  chamfered(ctx, at.x, at.y, inner, inner, HOUSING.cut * k);
  ctx.stroke();
  if (at.size < HOUSING.fastenerFrom) return;
  ctx.fillStyle = COLOR.wall;
  const d = inner / 2 - HOUSING.cut * k;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) ctx.fillRect(at.x + sx * d - HOUSING.fastener / 2, at.y + sy * d - HOUSING.fastener / 2, HOUSING.fastener, HOUSING.fastener);
}

function walls(p: Paint, m: Maze, at: MazePlacement): void {
  const { ctx } = p;
  const s = at.size / m.size;
  const x0 = at.x - at.size / 2;
  const y0 = at.y - at.size / 2;
  ctx.globalAlpha = at.alpha * 0.9;
  ctx.strokeStyle = COLOR.wall;
  ctx.lineWidth = Math.max(1.3 * p.px, s * 0.05);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 + s, y0);
  ctx.lineTo(x0 + at.size, y0);
  ctx.lineTo(x0 + at.size, y0 + at.size - s);
  ctx.moveTo(x0 + at.size - s, y0 + at.size);
  ctx.lineTo(x0, y0 + at.size);
  ctx.lineTo(x0, y0);
  for (let c = 0; c < m.size * m.size; c++) {
    const x = x0 + cellCol(m, c) * s;
    const y = y0 + cellRow(m, c) * s;
    if (cellCol(m, c) < m.size - 1 && !m.open[c].includes(c + 1)) {
      ctx.moveTo(x + s, y);
      ctx.lineTo(x + s, y + s);
    }
    if (cellRow(m, c) < m.size - 1 && !m.open[c].includes(c + m.size)) {
      ctx.moveTo(x, y + s);
      ctx.lineTo(x + s, y + s);
    }
  }
  ctx.stroke();
}

/** Draws the first `count` cells of a route (fractional: the last step is partial). */
function route(p: Paint, m: Maze, at: MazePlacement, cells: readonly number[], count: number, color: string, alpha: number, width: number): void {
  if (count <= 0 || alpha <= 0.01) return;
  const { ctx } = p;
  ctx.globalAlpha = Math.min(1, alpha) * at.alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const whole = Math.min(Math.floor(count), cells.length - 1);
  for (let i = 0; i <= whole; i++) {
    const [x, y] = centre(m, at, cells[i]);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  const f = count - whole;
  if (f > 0 && whole + 1 < cells.length) {
    const [ax, ay] = centre(m, at, cells[whole]);
    const [bx, by] = centre(m, at, cells[whole + 1]);
    ctx.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
  }
  ctx.stroke();
}

function shared(a: readonly number[], b: readonly number[]): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/** Explicit: one route at a time, grown token by token; a dead end turns grey before the next try. */
function explicitOverlay(p: Paint, run: Run, at: MazePlacement, k: number, solved: number, w: number): void {
  run.attempts.forEach((a, i) => {
    const start = run.attemptStart[i];
    const end = run.attemptStart[i + 1];
    if (k <= start) return;
    const prefix = i ? shared(a.cells, run.attempts[i - 1].cells) : 1;
    const f = Math.min((k - start) / (end - start), 1);
    const count = prefix - 1 + f * (a.cells.length - prefix);
    const failed = !a.success && k >= end;
    const color = a.success ? mixColor(COLOR.explicit, COLOR.success, solved) : failed ? COLOR.discarded : COLOR.explicit;
    route(p, run.maze, at, a.cells, count, color, 1, w);
  });
}

/** Latent: every branch at once, brightness = support; weak branches fade, the solution comes to dominate. */
function latentOverlay(p: Paint, run: Run, at: MazePlacement, cycle: number, solved: number, w: number): void {
  p.ctx.globalCompositeOperation = 'lighter';
  for (const b of run.branches) {
    const s = support(b, cycle, LATENT_CYCLES);
    const color = b.success ? mixColor(COLOR.latent, COLOR.success, solved) : COLOR.alternative;
    route(p, run.maze, at, b.cells, b.cells.length - 1, color, s * 0.85, w * (0.45 + 0.75 * s));
  }
  p.ctx.globalCompositeOperation = 'source-over';
}

export function drawMaze(p: Paint, run: Run, side: number, at: MazePlacement, progress: number | null, solved: number): void {
  if (at.alpha <= 0) return;
  const m = run.maze;
  p.ctx.save();
  housing(p, at);
  walls(p, m, at);
  const w = (at.size / m.size) * 0.2;
  if (progress !== null) {
    if (side === 0) explicitOverlay(p, run, at, progress, solved, w);
    else latentOverlay(p, run, at, progress, solved, w);
  }
  p.ctx.globalCompositeOperation = 'lighter';
  const [ex, ey] = centre(m, at, m.entrance);
  const [gx, gy] = centre(m, at, m.exit);
  glow(p, COLOR.input, ex, ey, at.size / m.size, 0.8 * at.alpha);
  glow(p, COLOR.success, gx, gy, at.size / m.size, 0.9 * at.alpha);
  p.ctx.restore();
}
