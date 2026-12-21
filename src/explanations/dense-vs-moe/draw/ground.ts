import { backdrop } from '../../../shared/backdrop';
import { COLOR } from '../../../shared/constants/colors';
import { SIDE_CENTER_X, STAGE_H, STAGE_W } from '../../../shared/constants/stage';
import { applyWorld, type View } from '../../../shared/view';
import { GRID_Y, HEADING_SIZE, HEADING_Y, SIDE_COLOR } from '../constants/layout';
import {
  ARC_RADII, BORDER_INSET, BORDER_TRACE, DIAMOND, GROUND_ALPHA, LATTICE_DOT, LATTICE_PITCH, UNDERLINE_END_ALPHA, UNDERLINE_GAP, UNDERLINE_PAD, UNDERLINE_SPACING, VIGNETTE_ALPHA,
} from '../constants/ornament';
import { S } from '../i18n';
import { drawMachine } from './machine';
import { BOLD, type Ctx, diamond, line, text, withAlpha } from './shapes';

/** The vignette darkens the edges towards this colour. */
const SHADE = '#000000';

/** A heading with a tapered double underline that ends in two small diamonds, as wide as its own text. */
function heading(ctx: Ctx, side: number): void {
  const cx = SIDE_CENTER_X[side];
  const color = SIDE_COLOR[side];
  text(ctx, S.headings[side], cx, HEADING_Y, HEADING_SIZE, BOLD, color, 1);
  const half = ctx.measureText(S.headings[side]).width / 2 + UNDERLINE_PAD;
  const y = HEADING_Y + UNDERLINE_GAP;
  const g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
  const faint = withAlpha(color, UNDERLINE_END_ALPHA);
  g.addColorStop(0, faint);
  g.addColorStop(0.5, color);
  g.addColorStop(1, faint);
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  line(ctx, [[cx - half, y], [cx + half, y]]);
  ctx.lineWidth = 1;
  line(ctx, [[cx - half * 0.7, y + UNDERLINE_SPACING], [cx + half * 0.7, y + UNDERLINE_SPACING]]);
  ctx.fillStyle = color;
  for (const sx of [-1, 1]) diamond(ctx, cx + sx * (half + DIAMOND * 2), y, DIAMOND);
}

/** The faint engraved ground: a dotted lattice, arcs behind each machine, and a thin border with corner traces. */
function engraving(ctx: Ctx): void {
  ctx.globalAlpha = GROUND_ALPHA;
  ctx.fillStyle = COLOR.text;
  ctx.strokeStyle = COLOR.text;
  ctx.lineWidth = 1;
  for (let x = LATTICE_PITCH / 2; x < STAGE_W; x += LATTICE_PITCH) {
    for (let y = LATTICE_PITCH / 2; y < STAGE_H; y += LATTICE_PITCH) ctx.fillRect(x - LATTICE_DOT / 2, y - LATTICE_DOT / 2, LATTICE_DOT, LATTICE_DOT);
  }
  for (const cx of SIDE_CENTER_X) {
    for (const r of ARC_RADII) {
      ctx.beginPath();
      ctx.arc(cx, GRID_Y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const [l, r, t, b] = [BORDER_INSET, STAGE_W - BORDER_INSET, BORDER_INSET, STAGE_H - BORDER_INSET];
  ctx.strokeRect(l, t, r - l, b - t);
  for (const [x, sx] of [[l, 1], [r, -1]] as const) {
    for (const [y, sy] of [[t, 1], [b, -1]] as const) {
      line(ctx, [[x + sx * BORDER_TRACE, y + sy * 8], [x + sx * 8, y + sy * 8], [x + sx * 8, y + sy * BORDER_TRACE]]);
      diamond(ctx, x + sx * 8, y + sy * 8, DIAMOND - 1);
    }
  }
}

function vignette(ctx: Ctx, w: number, h: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, withAlpha(SHADE, 0));
  g.addColorStop(1, withAlpha(SHADE, VIGNETTE_ALPHA));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

let cached: { key: string; canvas: HTMLCanvasElement } | null = null;

/** Everything that never changes, painted once per canvas size: the ground, both machines and the headings. */
export function ground(v: View, width: number, height: number): HTMLCanvasElement {
  const key = `${width}x${height}:${v.scale}`;
  if (cached?.key === key) return cached.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  backdrop(ctx, width, height);
  applyWorld(ctx, v);
  engraving(ctx);
  for (const side of [0, 1]) {
    drawMachine(ctx, side);
    heading(ctx, side);
  }
  vignette(ctx, width, height);
  cached = { key, canvas };
  return canvas;
}
