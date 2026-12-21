import { COLOR } from '../../../shared/constants/colors';
import { LAYER_COLS, LAYER_COUNT, LAYER_DEPTH, LAYER_HEIGHT, LAYER_ROWS, LAYER_SKEW, NETWORK_Y } from '../constants/layout';
import { layerX } from '../frame/paths';
import type { SideFrame } from '../frame/types';
import { glow, hash, type Paint } from './context';

const WAVE_WIDTH = 0.075;
const ATTENTION_SPAN = 3;
const LINKS_PER_LAYER = 10;

/** Oblique projection of node (row, col) of a layer: each layer reads as a slab seen slightly from the side. */
export function nodePos(side: number, layer: number, row: number, col: number): [number, number] {
  const u = col / (LAYER_COLS - 1) - 0.5;
  const v = row / (LAYER_ROWS - 1) - 0.5;
  return [layerX(side, layer) + u * LAYER_DEPTH, NETWORK_Y + v * LAYER_HEIGHT - u * LAYER_SKEW];
}

export function activation(wave: number | null, layer: number): number {
  if (wave === null) return 0;
  const d = layer / (LAYER_COUNT - 1) - wave;
  return Math.exp(-(d * d) / (2 * WAVE_WIDTH * WAVE_WIDTH));
}

function slab(p: Paint, side: number, layer: number, alpha: number): void {
  const { ctx } = p;
  const corners = [nodePos(side, layer, -0.6, -0.6), nodePos(side, layer, -0.6, LAYER_COLS - 0.4), nodePos(side, layer, LAYER_ROWS - 0.4, LAYER_COLS - 0.4), nodePos(side, layer, LAYER_ROWS - 0.4, -0.6)];
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  corners.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = `${COLOR.activation}08`;
  ctx.fill();
  ctx.stroke();
}

function links(p: Paint, side: number, layer: number, a: number, color: string): void {
  const { ctx } = p;
  ctx.strokeStyle = color;
  ctx.lineWidth = p.px;
  ctx.globalAlpha = 0.5 * a;
  ctx.beginPath();
  for (let k = 0; k < LINKS_PER_LAYER; k++) {
    const r1 = Math.floor(hash(layer, k, 1) * LAYER_ROWS);
    const r2 = Math.floor(hash(layer, k, 2) * LAYER_ROWS);
    const c1 = Math.floor(hash(layer, k, 3) * LAYER_COLS);
    const c2 = Math.floor(hash(layer, k, 4) * LAYER_COLS);
    const [x1, y1] = nodePos(side, layer, r1, c1);
    const [x2, y2] = nodePos(side, layer + 1, r2, c2);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  if (layer + ATTENTION_SPAN < LAYER_COUNT && a > 0.5) {
    const [x1, y1] = nodePos(side, layer, Math.floor(hash(layer, 9) * LAYER_ROWS), 1);
    const [x2, y2] = nodePos(side, layer + ATTENTION_SPAN, Math.floor(hash(layer, 8) * LAYER_ROWS), 1);
    ctx.globalAlpha = 0.6 * (a - 0.5);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 70, x2, y2);
    ctx.stroke();
  }
}

/** One network: quiet steel-blue slabs, a coordinated activation wave, links revealed only where the wave passes. */
export function drawNetwork(p: Paint, side: number, f: SideFrame): void {
  if (f.network <= 0) return;
  const { ctx } = p;
  const base = f.network * f.dim;
  ctx.lineWidth = p.px;
  ctx.strokeStyle = COLOR.inactive;
  for (let layer = 0; layer < LAYER_COUNT; layer++) slab(p, side, layer, 0.8 * base);
  ctx.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < LAYER_COUNT - 1; layer++) {
    const a = Math.max(activation(f.wave, layer), activation(f.wave, layer + 1)) * base;
    if (a > 0.04) links(p, side, layer, a, COLOR.activation);
  }
  const dot = 2.4 * p.px;
  for (let layer = 0; layer < LAYER_COUNT; layer++) {
    const a = activation(f.wave, layer);
    for (let row = 0; row < LAYER_ROWS; row++) {
      for (let col = 0; col < LAYER_COLS; col++) {
        const [x, y] = nodePos(side, layer, row, col);
        const h = hash(layer, row, col);
        const depth = 0.55 + 0.45 * (col / (LAYER_COLS - 1));
        ctx.globalAlpha = base * depth * (0.35 + 0.65 * a * h);
        ctx.fillStyle = a * h > 0.25 ? COLOR.activation : COLOR.wall;
        ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
        if (a * h > 0.45) glow(p, COLOR.activation, x, y, 9, 0.5 * a * h * base);
        if (f.context > 0 && h < f.context * 0.45) glow(p, COLOR.explicit, x, y, 6, 0.22 * base);
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}
