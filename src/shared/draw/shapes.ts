import { LATIN_FONT, RTL, TEXT_FONT } from '../i18n';
import { DIAMOND, UNDERLINE_END_ALPHA, UNDERLINE_INNER, UNDERLINE_SPACING } from '../constants/ornament';

export type Ctx = CanvasRenderingContext2D;
export type Points = readonly (readonly [number, number])[];

export const BOLD = 600;
export const REGULAR = 400;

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

/** A #RRGGBB colour with an alpha, as #RRGGBBAA. */
export function withAlpha(color: string, alpha: number): string {
  return `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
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

/** Fills a diamond centred on (x, y). */
export function diamond(ctx: Ctx, x: number, y: number, r: number): void {
  polygon(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]]);
  ctx.fill();
}

/** A tapered double rule centred on cx, half as wide as `half`, ending in two small diamonds. */
export function underline(ctx: Ctx, cx: number, y: number, half: number, color: string): void {
  const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
  const faint = withAlpha(color, UNDERLINE_END_ALPHA);
  g.addColorStop(0, faint);
  g.addColorStop(0.5, color);
  g.addColorStop(1, faint);
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  line(ctx, [[cx - half, y], [cx + half, y]]);
  ctx.lineWidth = 1;
  line(ctx, [[cx - half * UNDERLINE_INNER, y + UNDERLINE_SPACING], [cx + half * UNDERLINE_INNER, y + UNDERLINE_SPACING]]);
  ctx.fillStyle = color;
  for (const sx of [-1, 1]) diamond(ctx, cx + sx * (half + DIAMOND * 2), y, DIAMOND);
}
