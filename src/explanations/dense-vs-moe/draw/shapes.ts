import { GRID_COLS, GRID_PITCH, GRID_SIZE, GRID_Y } from '../constants/layout';
import { ORNAMENT, TILE_RADIUS_RATIO, TILE_STROKE_GAP_RATIO, TILE_STROKE_RATIO } from '../constants/ornament';
import { COLOR } from '../../../shared/constants/colors';

import { type Ctx, line, polygon } from '../../../shared/draw/shapes';

export { BOLD, chamfered, type Ctx, diamond, line, type Points, polygon, REGULAR, text, withAlpha } from '../../../shared/draw/shapes';

/** The path of a regular hexagon with a flat top and bottom. */
export function hexagon(ctx: Ctx, x: number, y: number, r: number): void {
  polygon(ctx, Array.from({ length: 6 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3)] as const));
}

/** Fills a rounded square centred on (x, y). */
export function rounded(ctx: Ctx, x: number, y: number, size: number, radius: number): void {
  ctx.beginPath();
  ctx.roundRect(x - size / 2, y - size / 2, size, size, radius);
  ctx.fill();
}

/** The centre of part i in the grid whose centre is at cx. */
export function partAt(cx: number, i: number): [number, number] {
  const first = (GRID_PITCH - GRID_SIZE) / 2;
  return [cx + first + (i % GRID_COLS) * GRID_PITCH, GRID_Y + first + Math.floor(i / GRID_COLS) * GRID_PITCH];
}

/** A token: a small white ceramic tile with a bevel and two engraved strokes. */
export function tile(ctx: Ctx, x: number, y: number, size: number, alpha: number): void {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = COLOR.input;
  rounded(ctx, x, y, size, size * TILE_RADIUS_RATIO);
  ctx.strokeStyle = ORNAMENT.tileBevel;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = ORNAMENT.tileStroke;
  ctx.lineWidth = 1;
  const half = (size * TILE_STROKE_RATIO) / 2;
  const gap = size * TILE_STROKE_GAP_RATIO;
  line(ctx, [[x - half, y - gap], [x + half, y - gap]]);
  line(ctx, [[x - half, y + gap], [x + half, y + gap]]);
}
