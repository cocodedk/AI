import { COLOR } from '../../../shared/constants/colors';
import { SIDE_CENTER_X } from '../../../shared/constants/stage';
import { LANE_H, LANE_HOUSING_W, LANE_LIFT, LANE_SLOTS, LANE_TILE, LANE_W, LANE_Y, NUMBER_SIZE, NUMBER_Y, PLATE_H, PLATE_W, SIDE_COLOR, UNIT_SIZE, UNIT_Y } from '../constants/layout';
import {
  DIVISION_ALPHA, HATCH_ALPHA, HATCH_PITCH, MEMORY_EDGE, MEMORY_FILL_ALPHA, ORNAMENT, PLATE_ALPHA, PLATE_BRACKET, SOCKET_ALPHA, TICK_GAP, TICK_RADIUS,
} from '../constants/ornament';
import type { Lane, SideFrame } from '../frame';
import { S } from '../i18n';
import { BOLD, type Ctx, line, REGULAR, text, tile } from './shapes';

/** The memory bar: a translucent fill with fine divisions and a bright leading edge. */
function memory(ctx: Ctx, x0: number, top: number, width: number, color: string, alpha: number): void {
  ctx.globalAlpha = alpha * MEMORY_FILL_ALPHA;
  ctx.fillStyle = color;
  ctx.fillRect(x0, top, width, LANE_H);
  ctx.globalAlpha = alpha * DIVISION_ALPHA;
  ctx.fillStyle = ORNAMENT.recess;
  for (let x = HATCH_PITCH * 2; x < width; x += HATCH_PITCH * 2) ctx.fillRect(x0 + x, top, 1, LANE_H);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x0 + Math.max(0, width - MEMORY_EDGE), top, Math.min(width, MEMORY_EDGE), LANE_H);
}

/** The token strip: a socket for each slot and the tiles in them. */
function strip(ctx: Ctx, x0: number, lane: Extract<Lane, { kind: 'tiles' }>, alpha: number): void {
  const pitch = LANE_W / LANE_SLOTS;
  const at = (i: number): number => x0 + (i + 0.5) * pitch;
  ctx.globalAlpha = alpha * SOCKET_ALPHA;
  ctx.strokeStyle = COLOR.wall;
  ctx.lineWidth = 1;
  for (let i = 0; i < LANE_SLOTS; i++) ctx.strokeRect(at(i) - LANE_TILE / 2 - 1, LANE_Y - LANE_TILE / 2 - 1, LANE_TILE + 2, LANE_TILE + 2);
  for (let i = 0; i < LANE_SLOTS; i++) {
    // 1 = resting in its socket, 0 = gone; in between the tile is lifting out (read) or settling in (written).
    const present = Math.max(0, Math.min(1, i + 1 - lane.from, lane.to - i));
    tile(ctx, at(i), LANE_Y - (1 - present) * LANE_LIFT, LANE_TILE, alpha * present);
  }
}

/** The job timeline: the model's own time in its colour, the checking time hatched in grey, and a tick when done. */
function job(ctx: Ctx, x0: number, top: number, lane: Extract<Lane, { kind: 'job' }>, color: string, alpha: number): void {
  const model = LANE_W * lane.model;
  const check = LANE_W * lane.check;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x0, top, model, LANE_H);
  ctx.fillStyle = COLOR.discarded;
  ctx.fillRect(x0 + model, top, check, LANE_H);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 + model, top, check, LANE_H);
  ctx.clip();
  ctx.globalAlpha = alpha * HATCH_ALPHA;
  ctx.strokeStyle = ORNAMENT.recess;
  ctx.lineWidth = 2;
  for (let x = -LANE_H; x < check; x += HATCH_PITCH) line(ctx, [[x0 + model + x, top + LANE_H], [x0 + model + x + LANE_H, top]]);
  ctx.restore();
  if (!lane.done) return;
  const x = x0 + LANE_W / 2 + LANE_HOUSING_W / 2 + TICK_GAP;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = COLOR.activation;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, LANE_Y, TICK_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, [[x - 7, LANE_Y], [x - 2, LANE_Y + 6], [x + 7, LANE_Y - 6]]);
}

/** The number on a dark inset plate with lit corner brackets, and its unit below. */
function plate(ctx: Ctx, cx: number, number: NonNullable<SideFrame['number']>, color: string, alpha: number): void {
  const [l, r, t, b] = [cx - PLATE_W / 2, cx + PLATE_W / 2, NUMBER_Y - PLATE_H / 2, NUMBER_Y + PLATE_H / 2];
  ctx.globalAlpha = alpha * PLATE_ALPHA;
  ctx.fillStyle = ORNAMENT.recess;
  ctx.fillRect(l, t, PLATE_W, PLATE_H);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (const [x, sx] of [[l, 1], [r, -1]] as const) {
    for (const [y, sy] of [[t, 1], [b, -1]] as const) line(ctx, [[x + sx * PLATE_BRACKET, y], [x, y], [x, y + sy * PLATE_BRACKET]]);
  }
  text(ctx, number.text, cx, NUMBER_Y, NUMBER_SIZE, BOLD, color, alpha, false);
  text(ctx, S.units[number.unit], cx, UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, alpha);
}

/** What the lane under one machine holds in this frame, and the number that goes with it. */
export function drawLane(ctx: Ctx, side: number, s: SideFrame): void {
  if (s.alpha <= 0) return;
  const cx = SIDE_CENTER_X[side];
  const x0 = cx - LANE_W / 2;
  const top = LANE_Y - LANE_H / 2;
  const color = SIDE_COLOR[side];
  if (s.lane?.kind === 'bar') memory(ctx, x0, top, LANE_W * s.lane.fraction, color, s.alpha);
  if (s.lane?.kind === 'tiles') strip(ctx, x0, s.lane, s.alpha);
  if (s.lane?.kind === 'job') job(ctx, x0, top, s.lane, color, s.alpha);
  if (s.number) plate(ctx, cx, s.number, color, s.alpha);
}
