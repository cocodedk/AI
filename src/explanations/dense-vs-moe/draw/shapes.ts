import { LATIN_FONT, RTL, TEXT_FONT } from '../../../shared/i18n';
import { GRID_COLS, GRID_PITCH, GRID_SIZE, GRID_Y } from '../constants/layout';
import { ORNAMENT, TILE_RADIUS_RATIO, TILE_STROKE_GAP_RATIO, TILE_STROKE_RATIO } from '../constants/ornament';
import { COLOR } from '../../../shared/constants/colors';

export type Ctx = CanvasRenderingContext2D;
export type Points = readonly (readonly [number, number])[];
export const BOLD = 600;
export const REGULAR = 400;

/** A #RRGGBB colour with an alpha, as #RRGGBBAA. */
export function withAlpha(color: string, alpha: number): string {
  return `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
}

/** Centred text. Numbers are always drawn left to right, words in the page's direction. */
export function text(ctx: Ctx, s: string, x: number, y: number, size: number, weight: number, color: string, alpha: number, words = true): void {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${words ? TEXT_FONT : LATIN_FONT}`;
  ctx.direction = words && RTL ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** The path of a rectangle centred on (cx, cy) with its corners cut off. */
export function chamfered(ctx: Ctx, cx: number, cy: number, w: number, h: number, c: number): void {
  const [l, r, t, b] = [cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2];
  polygon(ctx, [[l + c, t], [r - c, t], [r, t + c], [r, b - c], [r - c, b], [l + c, b], [l, b - c], [l, t + c]]);
}

/** A closed path through the points. */
export function polygon(ctx: Ctx, points: Points): void {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** Strokes an open line through the points. */
export function line(ctx: Ctx, points: Points): void {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

/** The path of a regular hexagon with a flat top and bottom. */
export function hexagon(ctx: Ctx, x: number, y: number, r: number): void {
  polygon(ctx, Array.from({ length: 6 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3)] as const));
}

/** Fills a diamond centred on (x, y). */
export function diamond(ctx: Ctx, x: number, y: number, r: number): void {
  polygon(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]]);
  ctx.fill();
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
