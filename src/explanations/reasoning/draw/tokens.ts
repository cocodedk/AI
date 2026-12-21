import { COLOR } from '../../../shared/constants/colors';
import { CANDIDATE_COUNT, NETWORK_Y, SIDE_CENTER_X, STRIP_Y, TOKEN_TILE } from '../constants/layout';
import { decodePoint, embedPoint } from '../frame/paths';
import type { SideFrame } from '../frame/types';
import { glow, type Paint } from './context';
import { MOVE_TOKEN } from '../constants/sim';

const ARROWS = new Set<string>(Object.values(MOVE_TOKEN));
const GLYPH_SCALE = 0.62;
const ARROW_SCALE = 0.95;

const PLANE_HEIGHT = 250;
const PLANE_SKEW = 18;
const STRIP_MAX_WIDTH = 820;
const CANDIDATE_GAP = 46;
const BAR = 26;

/** A discrete token: a small flat amber tile with one symbol. Simple on purpose, next to the dense state. */
export function drawTile(p: Paint, x: number, y: number, size: number, label: string, alpha: number, color: string = COLOR.explicit): void {
  if (alpha <= 0) return;
  const { ctx } = p;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - size / 2, y - size / 2, size, size, size * 0.16);
  ctx.fill();
  ctx.fillStyle = COLOR.background;
  // Inter draws arrows at x-height, so they get a larger size than ✗ and ✓ to read the same.
  ctx.font = `600 ${size * (ARROWS.has(label) ? ARROW_SCALE : GLYPH_SCALE)}px Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + size * 0.04);
}

/** A boundary plane: thin, slightly skewed, lit by `glow`. Decode turns a state into a token, embed the reverse. */
export function drawPlane(p: Paint, x: number, color: string, light: number, alpha: number): void {
  const { ctx } = p;
  const h = PLANE_HEIGHT / 2;
  ctx.globalAlpha = alpha * (0.35 + 0.65 * light);
  ctx.strokeStyle = light > 0.05 ? color : COLOR.wall;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.2 * p.px;
  ctx.beginPath();
  ctx.moveTo(x - 4, NETWORK_Y - h + PLANE_SKEW);
  ctx.lineTo(x + 4, NETWORK_Y - h - PLANE_SKEW);
  ctx.lineTo(x + 4, NETWORK_Y + h - PLANE_SKEW);
  ctx.lineTo(x - 4, NETWORK_Y + h + PLANE_SKEW);
  ctx.closePath();
  ctx.stroke();
  ctx.globalAlpha = alpha * 0.18 * light;
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  glow(p, color, x, NETWORK_Y, h * 0.9, 0.35 * light * alpha);
  ctx.globalCompositeOperation = 'source-over';
}

/** Candidate tokens along the decode plane: brightness and bar length show probability; one is chosen. */
function drawCandidates(p: Paint, side: number, f: SideFrame): void {
  const d = f.decode;
  if (!d || d.candidates <= 0) return;
  const x = decodePoint(side).x + TOKEN_TILE * 0.55;
  for (let i = 0; i < CANDIDATE_COUNT; i++) {
    const y = NETWORK_Y + (i - (CANDIDATE_COUNT - 1) / 2) * CANDIDATE_GAP;
    const prob = d.probs[i];
    const top = prob === Math.max(...d.probs);
    const fade = top ? 1 : 1 - d.chosen;
    const alpha = d.candidates * f.dim * fade * (0.3 + 0.7 * prob / d.probs.reduce((a, b) => Math.max(a, b), 0));
    p.ctx.globalAlpha = alpha * 0.8;
    p.ctx.fillStyle = COLOR.explicit;
    p.ctx.fillRect(x + TOKEN_TILE * 0.55, y - 2, BAR * prob * 2, 4);
    drawTile(p, x, y, TOKEN_TILE * 0.8, d.labels[i], alpha, top && d.chosen > 0.5 ? COLOR.explicit : COLOR.candidate);
  }
}

export function drawBoundaries(p: Paint, side: number, f: SideFrame): void {
  if (f.network <= 0) return;
  const a = f.network * f.dim;
  drawPlane(p, decodePoint(side).x, side === 0 ? COLOR.explicit : COLOR.success, f.decode?.glow ?? 0, a);
  if (side === 0) drawPlane(p, embedPoint(side).x, COLOR.explicit, f.embed, a);
  drawCandidates(p, side, f);
}

/** The token in flight, and the growing context strip below the explicit network. */
export function drawTokens(p: Paint, side: number, f: SideFrame): void {
  if (f.token) drawTile(p, f.token.x, f.token.y, TOKEN_TILE, f.token.label, f.token.alpha * f.dim);
  if (f.stripAlpha <= 0 || f.strip.length === 0) return;
  const gap = Math.min(TOKEN_TILE * 1.25, STRIP_MAX_WIDTH / f.strip.length);
  const size = Math.min(TOKEN_TILE, gap * 0.82);
  const x0 = SIDE_CENTER_X[side] - ((f.strip.length - 1) * gap) / 2;
  f.strip.forEach((label, i) => drawTile(p, x0 + i * gap, STRIP_Y, size, label, f.stripAlpha * f.dim * 0.9));
}
