import { COLOR } from '../constants/colors';
import type { Label } from '../frame/types';
import type { Paint } from './context';
import { type View, worldToScreen } from './view';

const ZOOM_DAMPING = 0.6;

/** World labels shrink against the camera zoom a little, so a close-up does not shout. */
export function drawLabel(p: Paint, l: Label): void {
  if (l.alpha <= 0.01 || l.pinTop) return;
  const { ctx } = p;
  ctx.globalAlpha = l.alpha;
  ctx.fillStyle = COLOR.text;
  ctx.font = `400 ${l.size * p.zoom ** -ZOOM_DAMPING}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.text, l.x, l.y);
}

/** Pinned labels are drawn in screen space after the world: they follow the camera sideways only. */
export function drawPinned(ctx: CanvasRenderingContext2D, v: View, labels: readonly Label[]): void {
  for (const l of labels) {
    if (!l.pinTop || l.alpha <= 0.01) continue;
    const [x] = worldToScreen(v, l.x, 0);
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = COLOR.text;
    ctx.font = `400 ${l.size * v.scale}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.text, x, v.oy + l.y * v.scale);
  }
}
