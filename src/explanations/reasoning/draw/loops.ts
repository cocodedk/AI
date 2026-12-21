import { COLOR } from '../../../shared/constants/colors';
import { TOKEN_TILE } from '../constants/layout';
import { explicitLoop, latentLoop, pointOnCubic, pointOnPolyline } from '../frame/paths';
import { circulationIn } from '../frame/sides';
import type { SideFrame } from '../frame/types';
import { glow, type Paint } from './context';
import { drawTile } from './tokens';

const DASH = [14, 9];
const TRAIL = 48;
const TRAIL_SPAN = 0.32;
const STREAM = 90;
const CIRCULATING_TILES = 5;
const CURVE_STEPS = 48;

/** The explicit loop: angular and segmented, with marked corners, travelled by amber pulses. */
function explicitPath(p: Paint, f: SideFrame, tokens: readonly string[]): void {
  const { ctx } = p;
  const pts = explicitLoop(0);
  ctx.globalAlpha = f.loopAlpha * f.dim;
  ctx.strokeStyle = COLOR.explicit;
  ctx.lineWidth = 1.4 * p.px;
  ctx.setLineDash(DASH.map((d) => d * p.px * 1.6));
  ctx.beginPath();
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = COLOR.explicit;
  for (const q of pts.slice(1, -1)) ctx.fillRect(q.x - 4, q.y - 4, 8, 8);
  ctx.globalCompositeOperation = 'lighter';
  if (f.loopPulse !== null) {
    const q = pointOnPolyline(pts, f.loopPulse);
    glow(p, COLOR.explicit, q.x, q.y, 34, 0.6 * f.dim);
  }
  ctx.globalCompositeOperation = 'source-over';
  if (f.circulate !== null) {
    for (let i = 0; i < CIRCULATING_TILES; i++) {
      const u = (f.circulate * 3 + i / CIRCULATING_TILES) % 1;
      const q = pointOnPolyline(pts, u);
      drawTile(p, q.x, q.y, TOKEN_TILE * 0.8, tokens[i % tokens.length], f.dim * Math.min(1, f.network) * circulationIn(f.circulate));
    }
  }
}

/** The latent loop: one continuous curve; the whole state travels it, leaving a turquoise particle trail. */
function latentPath(p: Paint, f: SideFrame): void {
  const { ctx } = p;
  const c = latentLoop(1);
  ctx.globalAlpha = f.loopAlpha * f.dim;
  ctx.strokeStyle = COLOR.latent;
  ctx.lineWidth = 1.6 * p.px;
  ctx.beginPath();
  for (let i = 0; i <= CURVE_STEPS; i++) {
    const q = pointOnCubic(c, i / CURVE_STEPS);
    if (i) ctx.lineTo(q.x, q.y);
    else ctx.moveTo(q.x, q.y);
  }
  ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = COLOR.latent;
  if (f.loopPulse !== null) {
    for (let i = 0; i < TRAIL; i++) {
      const u = f.loopPulse - (i / TRAIL) * TRAIL_SPAN;
      if (u < 0) break;
      const q = pointOnCubic(c, u);
      const off = Math.sin(i * 1.7 + p.t * 3) * 6;
      ctx.globalAlpha = f.dim * 0.7 * (1 - i / TRAIL);
      ctx.fillRect(q.x - 1.5, q.y + off - 1.5, 3, 3);
    }
  }
  if (f.circulate !== null) {
    const enter = circulationIn(f.circulate);
    for (let i = 0; i < STREAM; i++) {
      const u = (f.circulate * 3 + i / STREAM) % 1;
      const q = pointOnCubic(c, u);
      const off = Math.sin(i * 2.3) * 7;
      ctx.globalAlpha = f.dim * f.network * 0.85 * enter;
      ctx.fillRect(q.x - 1.6, q.y + off - 1.6, 3.2, 3.2);
      if (i % 15 === 0) glow(p, COLOR.latent, q.x, q.y, 22, 0.3 * f.dim * enter);
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function drawLoop(p: Paint, side: number, f: SideFrame, tokens: readonly string[]): void {
  if (f.network <= 0) return;
  if (side === 0) explicitPath(p, f, tokens);
  else latentPath(p, f);
}
