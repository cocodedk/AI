import { COLOR } from '../../../shared/constants/colors';
import { LAYER_ROWS } from '../constants/layout';
import type { SideFrame } from '../frame/types';
import { glow, type Paint } from './context';
import { nodePos } from './network';

const SIZE = 13;
const STREAMS = LAYER_ROWS;

/** The input: a compact white diamond with a few points inside; on arrival it splits into streams across layer 0. */
export function drawInput(p: Paint, side: number, f: SideFrame): void {
  const i = f.input;
  if (!i || i.alpha <= 0) return;
  const { ctx } = p;
  const a = i.alpha * f.dim;
  ctx.globalCompositeOperation = 'lighter';
  glow(p, COLOR.input, i.x, i.y, 30, 0.35 * a * (1 - i.split));
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = a * (1 - i.split);
  ctx.strokeStyle = COLOR.input;
  ctx.lineWidth = 1.5 * p.px;
  ctx.beginPath();
  ctx.moveTo(i.x, i.y - SIZE);
  ctx.lineTo(i.x + SIZE, i.y);
  ctx.lineTo(i.x, i.y + SIZE);
  ctx.lineTo(i.x - SIZE, i.y);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = COLOR.input;
  for (let k = 0; k < 5; k++) ctx.fillRect(i.x + Math.cos(k * 1.3 + p.t) * 5 - 1, i.y + Math.sin(k * 2.1 + p.t) * 5 - 1, 2, 2);
  if (i.split <= 0) return;
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = p.px * 1.2;
  ctx.strokeStyle = COLOR.input;
  for (let r = 0; r < STREAMS; r++) {
    const [tx, ty] = nodePos(side, 0, r, 1);
    const x = i.x + (tx - i.x) * i.split;
    const y = i.y + (ty - i.y) * i.split;
    ctx.globalAlpha = a * 0.7;
    ctx.beginPath();
    ctx.moveTo(i.x + (tx - i.x) * Math.max(0, i.split - 0.35), i.y + (ty - i.y) * Math.max(0, i.split - 0.35));
    ctx.lineTo(x, y);
    ctx.stroke();
    glow(p, COLOR.input, x, y, 8, 0.6 * a);
  }
  ctx.globalCompositeOperation = 'source-over';
}
