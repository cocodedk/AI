import { backdrop, fadeToBackground } from '../../shared/backdrop';
import { COLOR } from '../../shared/constants/colors';
import { HALF_W, HINT_Y, SIDE_CENTER_X } from '../../shared/constants/stage';
import { LATIN_FONT, RTL, TEXT_FONT } from '../../shared/i18n';
import { ease, lerp } from '../../shared/timeline';
import { applyWorld, type View } from '../../shared/view';
import { MOE, WHOLE_JOB_RATIO } from './constants/facts';
import {
  ADVICE_SIZE, CAPTION_SIZE, GRID_COLS, GRID_PITCH, GRID_SIZE, GRID_SQUARE, GRID_Y, HEADING_SIZE, HEADING_Y, IDLE_ALPHA, LANE_H, LANE_SLOTS, LANE_TILE, LANE_W, LANE_Y,
  NUMBER_SIZE, NUMBER_Y, SHARED_DX, SHARED_SQUARE, SIDE_COLOR, TOKEN_FROM_DX, TOKEN_SQUARE, TOKEN_TO_DX, UNIT_SIZE, UNIT_Y,
} from './constants/layout';
import { ALL_PARTS, type Frame, type Lane, type SideFrame } from './frame';
import { S } from './i18n';

const BOLD = 600;
const REGULAR = 400;
const TRACK_ALPHA = 0.3;
const DONE_MARK = '✓';
const DONE_GAP = 26;

type Ctx = CanvasRenderingContext2D;

/** Centred text. Numbers are always drawn left to right, words in the page's direction. */
function text(ctx: Ctx, s: string, x: number, y: number, size: number, weight: number, color: string, alpha: number, words = true): void {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${words ? TEXT_FONT : LATIN_FONT}`;
  ctx.direction = words && RTL ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/** A square centred on (x, y). */
function square(ctx: Ctx, x: number, y: number, size: number): void {
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
}

function drawParts(ctx: Ctx, side: number, s: SideFrame): void {
  const cx = SIDE_CENTER_X[side];
  const first = (GRID_PITCH - GRID_SIZE) / 2;
  const paint = (alpha: number, color: string, parts: readonly number[]): void => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (const i of parts) square(ctx, cx + first + (i % GRID_COLS) * GRID_PITCH, GRID_Y + first + Math.floor(i / GRID_COLS) * GRID_PITCH, GRID_SQUARE);
    if (side === MOE) square(ctx, cx + SHARED_DX, GRID_Y, SHARED_SQUARE);
  };
  paint(IDLE_ALPHA, COLOR.inactive, ALL_PARTS);
  if (s.litAlpha > 0) paint(s.litAlpha, COLOR.activation, s.lit);
  if (s.token !== null) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLOR.input;
    square(ctx, cx + lerp(TOKEN_FROM_DX, TOKEN_TO_DX, ease(s.token)), GRID_Y, TOKEN_SQUARE);
  }
}

function drawLane(ctx: Ctx, side: number, lane: Lane, alpha: number): void {
  const x0 = SIDE_CENTER_X[side] - LANE_W / 2;
  const top = LANE_Y - LANE_H / 2;
  if (lane.kind === 'tiles') {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLOR.input;
    const pitch = LANE_W / LANE_SLOTS;
    for (let i = lane.from; i < lane.to; i++) square(ctx, x0 + (i + 0.5) * pitch, LANE_Y, LANE_TILE);
    return;
  }
  ctx.globalAlpha = alpha * TRACK_ALPHA;
  ctx.fillStyle = COLOR.inactive;
  ctx.fillRect(x0, top, LANE_W, LANE_H);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = SIDE_COLOR[side];
  if (lane.kind === 'bar') {
    ctx.fillRect(x0, top, LANE_W * lane.fraction, LANE_H);
    return;
  }
  ctx.fillRect(x0, top, LANE_W * lane.model, LANE_H);
  ctx.fillStyle = COLOR.discarded;
  ctx.fillRect(x0 + LANE_W * lane.model, top, LANE_W * lane.check, LANE_H);
  if (lane.done) text(ctx, DONE_MARK, x0 + LANE_W * (lane.model + lane.check) + DONE_GAP, LANE_Y, UNIT_SIZE, BOLD, COLOR.activation, alpha, false);
}

/** Paints one frame. Everything it shows comes from the frame; nothing is remembered between calls. */
export function drawFrame(ctx: Ctx, v: View, frame: Frame, hintY?: number): void {
  const { width, height } = ctx.canvas;
  backdrop(ctx, width, height);
  applyWorld(ctx, v);
  frame.sides.forEach((s, side) => {
    text(ctx, S.headings[side], SIDE_CENTER_X[side], HEADING_Y, HEADING_SIZE, BOLD, SIDE_COLOR[side], 1);
    drawParts(ctx, side, s);
    if (s.lane) drawLane(ctx, side, s.lane, s.alpha);
    if (s.number) {
      text(ctx, s.number.text, SIDE_CENTER_X[side], NUMBER_Y, NUMBER_SIZE, BOLD, SIDE_COLOR[side], s.alpha, false);
      text(ctx, S.units[s.number.unit], SIDE_CENTER_X[side], UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, s.alpha);
    }
    text(ctx, S.advice[side][0], SIDE_CENTER_X[side], NUMBER_Y, ADVICE_SIZE, BOLD, SIDE_COLOR[side], frame.advice);
    text(ctx, S.advice[side][1], SIDE_CENTER_X[side], UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, frame.advice);
  });
  text(ctx, `${WHOLE_JOB_RATIO}×`, HALF_W, NUMBER_Y, NUMBER_SIZE, BOLD, COLOR.activation, frame.ratio, false);
  text(ctx, S.units.faster, HALF_W, UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, frame.ratio);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const caption = S.captions[frame.caption.id as keyof typeof S.captions];
  text(ctx, caption, v.ox + HALF_W * v.scale, hintY ?? v.oy + HINT_Y * v.scale, CAPTION_SIZE * v.scale, REGULAR, COLOR.text, frame.caption.alpha);
  fadeToBackground(ctx, frame.fade);
}
