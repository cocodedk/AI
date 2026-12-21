import { COLOR } from '../../../shared/constants/colors';
import { RTL, TEXT_FONT } from '../../../shared/i18n';
import type { Label } from '../frame/types';
import type { Paint } from './context';
import { type View, worldToScreen } from '../../../shared/view';

const ZOOM_DAMPING = 0.6;

/** World labels shrink against the camera zoom a little, so a close-up does not shout. */
export function drawLabel(p: Paint, l: Label): void {
  if (l.alpha <= 0.01 || l.pinTop || l.caption) return;
  const { ctx } = p;
  ctx.globalAlpha = l.alpha;
  ctx.fillStyle = COLOR.text;
  ctx.font = `400 ${l.size * p.zoom ** -ZOOM_DAMPING}px ${TEXT_FONT}`;
  ctx.direction = RTL ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.text, l.x, l.y);
}

/** Pinned labels are drawn in screen space after the world: they follow the camera sideways only; captions do not follow it. */
export function drawPinned(ctx: CanvasRenderingContext2D, v: View, labels: readonly Label[], hintY?: number): void {
  for (const l of labels) {
    if (!(l.pinTop || l.caption) || l.alpha <= 0.01) continue;
    const x = l.caption ? v.ox + l.x * v.scale : worldToScreen(v, l.x, 0)[0];
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = COLOR.text;
    ctx.font = `400 ${l.size * v.scale}px ${TEXT_FONT}`;
    ctx.direction = RTL ? 'rtl' : 'ltr';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(l.text, x, (l.caption ? hintY : undefined) ?? v.oy + l.y * v.scale);
  }
}
