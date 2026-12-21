import { COLOR } from '../../../shared/constants/colors';
import { SIDE_CENTER_X } from '../../../shared/constants/stage';
import { ease, lerp } from '../../../shared/timeline';
import { MOE } from '../constants/facts';
import {
  GRID_COLS, GRID_PITCH, GRID_SIZE, GRID_SQUARE, GRID_Y, HOUSING_SIZE, RAIL_GAP, ROUTER_DX, ROUTER_RADIUS, SHARED_DX, SHARED_LIGHT_RADIUS, TOKEN_FROM_DX, TOKEN_SQUARE,
  TOKEN_TO_DX, TOKEN_TRAIL,
} from '../constants/layout';
import {
  BYPASS_LIT_ALPHA, CIRCUIT_ENTRY_INSET, CIRCUIT_LIT_ALPHA, TRAIL_ALPHA, CIRCUIT_WIDTH, DENSE_GLOW_ALPHA, HALO_ALPHA, HALO_RADIUS, ORNAMENT, PART_CORE, PART_CORE_ALPHA, PART_RADIUS, PULSE_DEPTH,
} from '../constants/ornament';
import { PULSE_SECONDS } from '../constants/timing';
import type { SideFrame } from '../frame';
import { bypassPath, routerRings } from './machine';
import { type Ctx, line, partAt, rounded, tile, withAlpha } from './shapes';

let haloSprite: HTMLCanvasElement | null = null;

/** A soft lime glow, painted once and stamped under each working expert. */
function halo(): HTMLCanvasElement {
  if (haloSprite) return haloSprite;
  haloSprite = document.createElement('canvas');
  haloSprite.width = haloSprite.height = HALO_RADIUS * 2;
  const ctx = haloSprite.getContext('2d')!;
  const g = ctx.createRadialGradient(HALO_RADIUS, HALO_RADIUS, 0, HALO_RADIUS, HALO_RADIUS, HALO_RADIUS);
  g.addColorStop(0, COLOR.activation);
  g.addColorStop(1, withAlpha(COLOR.activation, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, HALO_RADIUS * 2, HALO_RADIUS * 2);
  return haloSprite;
}

/** The lit circuit paths: from the router along the gap above each picked expert's row, then down into it. */
function circuits(ctx: Ctx, cx: number, lit: readonly number[]): void {
  const from = cx + ROUTER_DX + ROUTER_RADIUS;
  const entry = cx - HOUSING_SIZE / 2 + CIRCUIT_ENTRY_INSET;
  for (const i of lit) {
    const [x, y] = partAt(cx, i);
    const gap = y - GRID_PITCH / 2;
    line(ctx, [[from, GRID_Y], [entry, gap], [x, gap], [x, y]]);
  }
}

/** The working parts of one machine: a lime face with a bright core, halos on MoE's few and a wide glow behind dense. */
function workingParts(ctx: Ctx, side: number, s: SideFrame, alpha: number): void {
  const cx = SIDE_CENTER_X[side];
  // The light sweeps across the columns as a token arrives.
  const parts = s.sweep >= 1 ? s.lit : s.lit.filter((i) => (i % GRID_COLS) / GRID_COLS < s.sweep);
  ctx.globalAlpha = alpha;
  if (side === MOE) {
    ctx.strokeStyle = COLOR.activation;
    ctx.lineWidth = CIRCUIT_WIDTH;
    ctx.globalAlpha = alpha * CIRCUIT_LIT_ALPHA;
    circuits(ctx, cx, parts);
    routerRings(ctx, cx);
    ctx.globalAlpha = alpha * BYPASS_LIT_ALPHA;
    line(ctx, bypassPath(cx));
    ctx.globalAlpha = alpha * HALO_ALPHA;
    for (const i of parts) {
      const [x, y] = partAt(cx, i);
      ctx.drawImage(halo(), x - HALO_RADIUS, y - HALO_RADIUS);
    }
    ctx.drawImage(halo(), cx + SHARED_DX - HALO_RADIUS, GRID_Y - HALO_RADIUS);
  } else {
    ctx.globalAlpha = alpha * DENSE_GLOW_ALPHA * s.sweep;
    ctx.fillStyle = COLOR.activation;
    ctx.fillRect(cx - GRID_SIZE / 2, GRID_Y - GRID_SIZE / 2, GRID_SIZE * s.sweep, GRID_SIZE);
  }
  const g = ctx.createLinearGradient(0, GRID_Y - GRID_SIZE / 2, 0, GRID_Y + GRID_SIZE / 2);
  g.addColorStop(0, ORNAMENT.workTop);
  g.addColorStop(1, ORNAMENT.workBottom);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  for (const i of parts) rounded(ctx, ...partAt(cx, i), GRID_SQUARE, PART_RADIUS);
  if (side === MOE) {
    ctx.beginPath();
    ctx.arc(cx + SHARED_DX, GRID_Y, SHARED_LIGHT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = alpha * PART_CORE_ALPHA[side];
  ctx.fillStyle = COLOR.input;
  for (const i of parts) rounded(ctx, ...partAt(cx, i), PART_CORE, 1);
}

/** A token riding the rails into the machine, with a fading trail of light behind it. */
function travellingToken(ctx: Ctx, side: number, progress: number): void {
  const x = SIDE_CENTER_X[side] + lerp(TOKEN_FROM_DX, TOKEN_TO_DX[side], ease(progress));
  const g = ctx.createLinearGradient(x - TOKEN_TRAIL - TOKEN_SQUARE / 2, 0, x, 0);
  g.addColorStop(0, withAlpha(COLOR.input, 0));
  g.addColorStop(1, withAlpha(COLOR.input, TRAIL_ALPHA));
  ctx.globalAlpha = 1;
  ctx.fillStyle = g;
  ctx.fillRect(x - TOKEN_TRAIL - TOKEN_SQUARE / 2, GRID_Y - RAIL_GAP, TOKEN_TRAIL + TOKEN_SQUARE / 2, RAIL_GAP * 2);
  tile(ctx, x, GRID_Y, TOKEN_SQUARE, 1);
}

/** Everything of one machine that changes: its working parts, pulsing gently, and a token on its way in. */
export function drawLight(ctx: Ctx, side: number, s: SideFrame, t: number): void {
  const pulse = 1 - PULSE_DEPTH * (1 + Math.sin((t / PULSE_SECONDS) * Math.PI * 2));
  if (s.litAlpha > 0) workingParts(ctx, side, s, s.litAlpha * pulse);
  if (s.token !== null) travellingToken(ctx, side, s.token);
}
