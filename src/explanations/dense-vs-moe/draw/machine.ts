import { COLOR } from '../../../shared/constants/colors';
import { SIDE_CENTER_X } from '../../../shared/constants/stage';
import { EXPERTS, MOE } from '../constants/facts';
import {
  BYPASS_Y, GRID_SQUARE, GRID_Y, HOUSING_CHAMFER, HOUSING_SIZE, LANE_HOUSING_CHAMFER, LANE_HOUSING_H, LANE_HOUSING_W, LANE_W, LANE_Y, RAIL_GAP, ROUTER_DX, ROUTER_RADIUS,
  RAIL_TO_DX, SHARED_DX, SHARED_RADIUS, SIDE_COLOR, TOKEN_FROM_DX,
} from '../constants/layout';
import {
  CALIBRATION_ALPHA, CALIBRATION_EVERY, CALIBRATION_LONG, CALIBRATION_PITCH, CALIBRATION_SHORT, CIRCUIT_IDLE_ALPHA, CIRCUIT_WIDTH, FASTENER_INSET, FASTENER_RADIUS,
  HOUSING_GLOW, HOUSING_GLOW_ALPHA, INNER_RIM_ALPHA, INNER_RIM_INSET, ORNAMENT, PART_RADIUS, RIM_WIDTH, ROUTER_RINGS, VENT_COUNT, VENT_INSET, VENT_LENGTH, VENT_PITCH,
} from '../constants/ornament';
import { chamfered, type Ctx, hexagon, line, partAt, type Points, rounded } from './shapes';

/** The bypass line from the MoE router, under the housing, up into the shared expert's socket. */
export function bypassPath(cx: number): Points {
  return [[cx + ROUTER_DX, GRID_Y + ROUTER_RADIUS], [cx + ROUTER_DX, BYPASS_Y], [cx + SHARED_DX, BYPASS_Y], [cx + SHARED_DX, GRID_Y + SHARED_RADIUS]];
}

/** The router's three concentric hexagons, stroked in the current style. */
export function routerRings(ctx: Ctx, cx: number): void {
  for (const k of ROUTER_RINGS) {
    hexagon(ctx, cx + ROUTER_DX, GRID_Y, ROUTER_RADIUS * k);
    ctx.stroke();
  }
}

function housing(ctx: Ctx, cx: number, color: string): void {
  const half = HOUSING_SIZE / 2;
  ctx.globalAlpha = HOUSING_GLOW_ALPHA;
  ctx.shadowColor = color;
  ctx.shadowBlur = HOUSING_GLOW;
  ctx.fillStyle = color;
  chamfered(ctx, cx, GRID_Y, HOUSING_SIZE, HOUSING_SIZE, HOUSING_CHAMFER);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  const g = ctx.createLinearGradient(0, GRID_Y - half, 0, GRID_Y + half);
  g.addColorStop(0, ORNAMENT.housingTop);
  g.addColorStop(1, ORNAMENT.housingBottom);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = RIM_WIDTH;
  ctx.stroke();
  ctx.globalAlpha = INNER_RIM_ALPHA;
  ctx.lineWidth = 1;
  chamfered(ctx, cx, GRID_Y, HOUSING_SIZE - 2 * INNER_RIM_INSET, HOUSING_SIZE - 2 * INNER_RIM_INSET, HOUSING_CHAMFER - INNER_RIM_INSET / 2);
  ctx.stroke();
  // Fasteners in the four corners and ventilation slots along the top and bottom edges.
  ctx.fillStyle = ORNAMENT.recess;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + sx * (half - FASTENER_INSET), GRID_Y + sy * (half - FASTENER_INSET - HOUSING_CHAMFER / 2), FASTENER_RADIUS, 0, Math.PI * 2);
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.globalAlpha = INNER_RIM_ALPHA;
      ctx.stroke();
    }
  }
  for (let i = 0; i < VENT_COUNT; i++) {
    const x = cx + (i - (VENT_COUNT - 1) / 2) * VENT_PITCH;
    for (const sy of [-1, 1]) line(ctx, [[x, GRID_Y + sy * (half - VENT_INSET)], [x, GRID_Y + sy * (half - VENT_INSET - VENT_LENGTH)]]);
  }
}

function idleParts(ctx: Ctx, cx: number): void {
  ctx.globalAlpha = 1;
  for (let i = 0; i < EXPERTS; i++) {
    const [x, y] = partAt(cx, i);
    ctx.fillStyle = ORNAMENT.partShadow;
    rounded(ctx, x, y + 1, GRID_SQUARE + 2, PART_RADIUS);
    ctx.fillStyle = ORNAMENT.partFace;
    rounded(ctx, x, y, GRID_SQUARE, PART_RADIUS);
    ctx.fillStyle = COLOR.wall;
    ctx.fillRect(x - GRID_SQUARE / 2 + PART_RADIUS, y - GRID_SQUARE / 2, GRID_SQUARE - 2 * PART_RADIUS, 1);
  }
}

function laneHousing(ctx: Ctx, cx: number): void {
  ctx.globalAlpha = 1;
  ctx.fillStyle = ORNAMENT.recess;
  chamfered(ctx, cx, LANE_Y, LANE_HOUSING_W, LANE_HOUSING_H, LANE_HOUSING_CHAMFER);
  ctx.fill();
  ctx.globalAlpha = CALIBRATION_ALPHA;
  ctx.strokeStyle = COLOR.wall;
  ctx.lineWidth = 1;
  ctx.stroke();
  const top = LANE_Y - LANE_HOUSING_H / 2;
  for (let i = 0; i <= LANE_W / CALIBRATION_PITCH; i++) {
    const x = cx - LANE_W / 2 + i * CALIBRATION_PITCH;
    line(ctx, [[x, top - 3], [x, top - 3 - (i % CALIBRATION_EVERY ? CALIBRATION_SHORT : CALIBRATION_LONG)]]);
  }
}

/** Everything of one machine that never changes: rails, housing, idle parts, lane housing, and MoE's router and socket. */
export function drawMachine(ctx: Ctx, side: number): void {
  const cx = SIDE_CENTER_X[side];
  const color = SIDE_COLOR[side];
  ctx.globalAlpha = CIRCUIT_IDLE_ALPHA;
  ctx.strokeStyle = color;
  ctx.lineWidth = CIRCUIT_WIDTH;
  for (const dy of [-RAIL_GAP, RAIL_GAP]) line(ctx, [[cx + TOKEN_FROM_DX, GRID_Y + dy], [cx + RAIL_TO_DX[side], GRID_Y + dy]]);
  if (side === MOE) line(ctx, bypassPath(cx));
  housing(ctx, cx, color);
  idleParts(ctx, cx);
  laneHousing(ctx, cx);
  if (side !== MOE) return;
  ctx.globalAlpha = 1;
  ctx.fillStyle = ORNAMENT.housingBottom;
  ctx.strokeStyle = color;
  ctx.lineWidth = CIRCUIT_WIDTH;
  hexagon(ctx, cx + ROUTER_DX, GRID_Y, ROUTER_RADIUS);
  ctx.fill();
  routerRings(ctx, cx);
  // The shared expert's socket: a double rim around a recessed face.
  for (const [r, fill] of [[SHARED_RADIUS, ORNAMENT.housingBottom], [SHARED_RADIUS - 6, ORNAMENT.partFace]] as const) {
    ctx.beginPath();
    ctx.arc(cx + SHARED_DX, GRID_Y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
  }
}
