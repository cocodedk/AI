import { COLOR } from '../../../shared/constants/colors';
import { diamond, line, polygon } from '../../../shared/draw/shapes';
import { HALF_W, NETWORK_Y } from '../constants/layout';
import type { Frame } from '../frame/types';
import { ANSWER } from '../constants/look';
import { glow, type Paint } from './context';

const R = 30;
const SIDES = 8;

/** The corners of an octagon of radius r around (x, y). */
function ring(x: number, y: number, r: number): [number, number][] {
  return Array.from({ length: SIDES }, (_, i) => {
    const ang = (i / SIDES) * Math.PI * 2 + Math.PI / SIDES;
    return [x + Math.cos(ang) * r, y + Math.sin(ang) * r];
  });
}

/** The answer: a still green octagon with an inner diamond inside a ring of ticks; both models' copies meet and align. */
export function drawAnswer(p: Paint, a: Frame['answer']): void {
  if (!a) return;
  const { ctx } = p;
  for (const from of a.from) {
    const x = from.x + (HALF_W - from.x) * a.merge;
    const y = from.y + (NETWORK_Y - from.y) * a.merge;
    ctx.globalCompositeOperation = 'lighter';
    glow(p, COLOR.success, x, y, R * 2.6, 0.4 * a.alpha);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a.alpha;
    ctx.strokeStyle = COLOR.success;
    ctx.lineWidth = ANSWER.rim * p.px;
    polygon(ctx, ring(x, y, R));
    ctx.stroke();
    ctx.globalAlpha = a.alpha * ANSWER.outerAlpha;
    ctx.lineWidth = ANSWER.outerWidth * p.px;
    polygon(ctx, ring(x, y, ANSWER.outer));
    ctx.stroke();
    const tips = ring(x, y, ANSWER.outer + ANSWER.tick);
    ring(x, y, ANSWER.outer).forEach((q, i) => line(ctx, [q, tips[i]]));
    ctx.globalAlpha = a.alpha * 0.85;
    ctx.fillStyle = COLOR.success;
    diamond(ctx, x, y, R * 0.5);
  }
}
