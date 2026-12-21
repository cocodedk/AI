import { backdrop } from '../backdrop';
import { COLOR } from '../constants/colors';
import {
  ARC_RADII, BORDER_INSET, BORDER_TRACE, CORNER_OFFSET, DIAMOND, GROUND_ALPHA, LATTICE_DOT, LATTICE_PITCH, VIGNETTE_ALPHA,
} from '../constants/ornament';
import { STAGE_H, STAGE_W } from '../constants/stage';
import { applyWorld, type View, WIDE_CAMERA } from '../view';
import { type Ctx, diamond, line, withAlpha } from './shapes';

/** The vignette darkens the edges towards this colour. */
const SHADE = '#000000';
const VIGNETTE_FROM = 0.45;
const VIGNETTE_TO = 0.75;

/** Faint concentric circles around (cx, cy), as behind an instrument. */
export function arcs(ctx: Ctx, cx: number, cy: number, alpha: number = GROUND_ALPHA): void {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = COLOR.text;
  ctx.lineWidth = 1;
  for (const r of ARC_RADII) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** The faint engraved ground: a dotted lattice and a thin border with corner traces. */
function engraving(ctx: Ctx): void {
  ctx.globalAlpha = GROUND_ALPHA;
  ctx.fillStyle = COLOR.text;
  ctx.strokeStyle = COLOR.text;
  ctx.lineWidth = 1;
  for (let x = LATTICE_PITCH / 2; x < STAGE_W; x += LATTICE_PITCH) {
    for (let y = LATTICE_PITCH / 2; y < STAGE_H; y += LATTICE_PITCH) ctx.fillRect(x - LATTICE_DOT / 2, y - LATTICE_DOT / 2, LATTICE_DOT, LATTICE_DOT);
  }
  const [l, r, t, b] = [BORDER_INSET, STAGE_W - BORDER_INSET, BORDER_INSET, STAGE_H - BORDER_INSET];
  ctx.strokeRect(l, t, r - l, b - t);
  const c = CORNER_OFFSET;
  for (const [x, sx] of [[l, 1], [r, -1]] as const) {
    for (const [y, sy] of [[t, 1], [b, -1]] as const) {
      line(ctx, [[x + sx * BORDER_TRACE, y + sy * c], [x + sx * c, y + sy * c], [x + sx * c, y + sy * BORDER_TRACE]]);
      diamond(ctx, x + sx * c, y + sy * c, DIAMOND - 1);
    }
  }
}

function vignette(ctx: Ctx, w: number, h: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * VIGNETTE_FROM, w / 2, h / 2, Math.max(w, h) * VIGNETTE_TO);
  g.addColorStop(0, withAlpha(SHADE, 0));
  g.addColorStop(1, withAlpha(SHADE, VIGNETTE_ALPHA));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/**
 * A painter for everything that never changes, painted once per canvas size and kept: the backdrop, the engraved
 * ground, whatever `extras` adds in stage coordinates, and the vignette. The ground ignores the camera.
 */
export function groundLayer(extras?: (ctx: Ctx) => void): (v: View, width: number, height: number) => HTMLCanvasElement {
  let cached: { key: string; canvas: HTMLCanvasElement } | null = null;
  return (v, width, height) => {
    const key = `${width}x${height}`;
    if (cached?.key === key) return cached.canvas;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    backdrop(ctx, width, height);
    applyWorld(ctx, { ...v, cam: WIDE_CAMERA });
    engraving(ctx);
    extras?.(ctx);
    vignette(ctx, width, height);
    cached = { key, canvas };
    return canvas;
  };
}
