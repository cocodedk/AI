import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT, UNDERLINE_GAP, UNDERLINE_PAD } from '../../../shared/constants/ornament';
import { type Ctx, line, underline, withAlpha } from '../../../shared/draw/shapes';
import { RTL, TEXT_FONT } from '../../../shared/i18n';
import { type View, worldToScreen } from '../../../shared/view';
import { HEADING, PLATE } from '../constants/look';
import type { Label } from '../frame/types';
import type { Paint } from './context';

const ZOOM_DAMPING = 0.6;
const REGULAR = 400;

function write(ctx: Ctx, l: Label, x: number, y: number, size: number, weight: number, color: string): void {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${TEXT_FONT}`;
  ctx.direction = RTL ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(l.text, x, y);
}

/** A dark plate as wide as its text, with a bracket in each corner in the side's colour. */
function plate(p: Paint, l: Label, accent: string, k: number): void {
  const { ctx } = p;
  ctx.font = `${REGULAR} ${l.size * k}px ${TEXT_FONT}`;
  const [w, h] = [ctx.measureText(l.text).width / 2 + PLATE.padX * k, (PLATE.height * k) / 2];
  ctx.globalAlpha = l.alpha * PLATE.alpha;
  ctx.fillStyle = ORNAMENT.recess;
  ctx.fillRect(l.x - w, l.y - h, w * 2, h * 2);
  ctx.globalAlpha = l.alpha;
  ctx.strokeStyle = accent;
  ctx.lineWidth = PLATE.stroke * k;
  const b = PLATE.bracket * k;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) line(ctx, [[l.x + sx * (w - b), l.y + sy * h], [l.x + sx * w, l.y + sy * h], [l.x + sx * w, l.y + sy * (h - b)]]);
  }
}

/** World labels shrink against the camera zoom a little, so a close-up does not shout. */
export function drawLabel(p: Paint, l: Label): void {
  if (l.alpha <= 0.01 || l.pinTop || l.caption) return;
  const k = p.zoom ** -ZOOM_DAMPING;
  if (l.accent) plate(p, l, l.accent, k);
  p.ctx.globalAlpha = l.alpha;
  write(p.ctx, l, l.x, l.y, l.size * k, REGULAR, COLOR.text);
}

/** A heading in its side's colour on a feathered backing, over a tapered double rule; drawn in stage pixels around (0, 0). */
function heading(ctx: Ctx, l: Label, accent: string): void {
  ctx.font = `${HEADING.weight} ${l.size}px ${TEXT_FONT}`;
  const half = ctx.measureText(l.text).width / 2 + UNDERLINE_PAD;
  const rx = half + HEADING.padX;
  ctx.save();
  ctx.translate(0, UNDERLINE_GAP / 2);
  ctx.scale(1, HEADING.backingHeight / rx);
  const g = ctx.createRadialGradient(0, 0, rx * HEADING.solid, 0, 0, rx);
  g.addColorStop(0, withAlpha(COLOR.background, HEADING.backing));
  g.addColorStop(1, withAlpha(COLOR.background, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx);
  ctx.restore();
  write(ctx, l, 0, 0, l.size, HEADING.weight, accent);
  underline(ctx, 0, UNDERLINE_GAP, half, accent);
}

/** Pinned labels are drawn in screen space after the world: they follow the camera sideways only; captions do not follow it. */
export function drawPinned(ctx: Ctx, v: View, labels: readonly Label[], hintY?: number): void {
  for (const l of labels) {
    if (!(l.pinTop || l.caption) || l.alpha <= 0.01) continue;
    const x = l.caption ? v.ox + l.x * v.scale : worldToScreen(v, l.x, 0)[0];
    const y = (l.caption ? hintY : undefined) ?? v.oy + l.y * v.scale;
    ctx.globalAlpha = l.alpha;
    if (!l.accent) {
      write(ctx, l, x, y, l.size * v.scale, REGULAR, COLOR.text);
      continue;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(v.scale, v.scale);
    heading(ctx, l, l.accent);
    ctx.restore();
  }
}
