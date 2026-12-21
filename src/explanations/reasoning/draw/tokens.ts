import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT } from '../../../shared/constants/ornament';
import { chamfered, line } from '../../../shared/draw/shapes';
import { TILE, TROUGH } from '../constants/look';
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

/** A discrete token: an ivory tile with an amber rim and one symbol; a candidate not chosen keeps its dull face. */
export function drawTile(p: Paint, x: number, y: number, size: number, label: string, alpha: number, chosen = true): void {
  if (alpha <= 0) return;
  const { ctx } = p;
  const face = (dy: number): void => {
    ctx.beginPath();
    ctx.roundRect(x - size / 2, y - size / 2 + dy, size, size, size * TILE.radius);
  };
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ORNAMENT.partShadow;
  face(size * TILE.bevel);
  ctx.fill();
  ctx.fillStyle = chosen ? ORNAMENT.ivory : COLOR.candidate;
  face(0);
  ctx.fill();
  ctx.strokeStyle = chosen ? COLOR.explicit : COLOR.candidate;
  ctx.lineWidth = size * TILE.rim;
  ctx.stroke();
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
    drawTile(p, x, y, TOKEN_TILE * 0.8, d.labels[i], alpha, top && d.chosen > 0.5);
  }
}

export function drawBoundaries(p: Paint, side: number, f: SideFrame): void {
  if (f.network <= 0) return;
  const a = f.network * f.dim;
  drawPlane(p, decodePoint(side).x, side === 0 ? COLOR.explicit : COLOR.success, f.decode?.glow ?? 0, a);
  if (side === 0) drawPlane(p, embedPoint(side).x, COLOR.explicit, f.embed, a);
  drawCandidates(p, side, f);
}

/** The strip's seat: a dark chamfered trough with calibration ticks along its lower edge. */
function trough(p: Paint, cx: number, alpha: number): void {
  const { ctx } = p;
  ctx.globalAlpha = alpha * TROUGH.alpha;
  ctx.fillStyle = ORNAMENT.recess;
  chamfered(ctx, cx, STRIP_Y, TROUGH.width, TROUGH.height, TROUGH.cut);
  ctx.fill();
  ctx.globalAlpha = alpha * TROUGH.tickAlpha;
  ctx.strokeStyle = COLOR.wall;
  ctx.lineWidth = p.px;
  ctx.stroke();
  const bottom = STRIP_Y + TROUGH.height / 2;
  for (let x = TROUGH.cut + TROUGH.tick; x < TROUGH.width - TROUGH.cut; x += TROUGH.tick) {
    const tx = cx - TROUGH.width / 2 + x;
    line(ctx, [[tx, bottom], [tx, bottom - TROUGH.tickHeight]]);
  }
}

/** The token in flight, and the growing context strip below the explicit network. */
export function drawTokens(p: Paint, side: number, f: SideFrame): void {
  if (f.token) drawTile(p, f.token.x, f.token.y, TOKEN_TILE, f.token.label, f.token.alpha * f.dim);
  if (f.stripAlpha <= 0 || f.strip.length === 0) return;
  trough(p, SIDE_CENTER_X[side], f.stripAlpha);
  const gap = Math.min(TOKEN_TILE * 1.25, STRIP_MAX_WIDTH / f.strip.length);
  const size = Math.min(TOKEN_TILE, gap * 0.82);
  const x0 = SIDE_CENTER_X[side] - ((f.strip.length - 1) * gap) / 2;
  f.strip.forEach((label, i) => drawTile(p, x0 + i * gap, STRIP_Y, size, label, f.stripAlpha * TROUGH.tiles));
}
