import { COLOR } from '../../../shared/constants/colors';
import { HALF_W, NETWORK_Y } from '../constants/layout';
import type { Frame } from '../frame/types';
import { glow, type Paint } from './context';

const R = 30;
const SIDES = 8;

/** The answer: a clean, still green octagon with an inner square; both models' copies meet and align. */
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
    ctx.lineWidth = 2 * p.px;
    ctx.beginPath();
    for (let i = 0; i <= SIDES; i++) {
      const ang = (i / SIDES) * Math.PI * 2 + Math.PI / SIDES;
      if (i) ctx.lineTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R);
      else ctx.moveTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R);
    }
    ctx.stroke();
    ctx.globalAlpha = a.alpha * 0.85;
    ctx.fillStyle = COLOR.success;
    ctx.beginPath();
    ctx.moveTo(x, y - R * 0.5);
    ctx.lineTo(x + R * 0.5, y);
    ctx.lineTo(x, y + R * 0.5);
    ctx.lineTo(x - R * 0.5, y);
    ctx.closePath();
    ctx.fill();
  }
}
