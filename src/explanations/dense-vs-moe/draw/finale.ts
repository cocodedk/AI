import { COLOR } from '../../../shared/constants/colors';
import { HALF_W, SIDE_CENTER_X } from '../../../shared/constants/stage';
import { WHOLE_JOB_RATIO } from '../constants/facts';
import { ADVICE_SIZE, LANE_Y, NUMBER_SIZE, NUMBER_Y, SIDE_COLOR, UNIT_SIZE, UNIT_Y } from '../constants/layout';
import { BRACKET_DX, BRACKET_H, BRACKET_SERIF, DIAMOND, FINALE_STROKE } from '../constants/ornament';
import type { Frame } from '../frame';
import { S } from '../i18n';
import { BOLD, type Ctx, diamond, line, type Points, REGULAR, text } from './shapes';

/** Half of an open book, as offsets from the lane's centre; the other half is its mirror image. */
const BOOK_HALF: Points[] = [
  [[0, 20], [0, -18], [-14, -23], [-36, -23], [-56, -18], [-56, 18], [-36, 14], [-14, 14], [0, 20]],
  [[-46, -8], [-12, -10]],
  [[-46, 2], [-12, 0]],
];
const BOOK: Points[] = [...BOOK_HALF, ...BOOK_HALF.map((l) => l.map(([x, y]) => [-x, y] as const))];
/** A pen nib with its slit and breather hole, and the line it has just written. */
const NIB: Points[] = [
  [[8, -24], [32, -24], [36, -6], [20, 22], [4, -6], [8, -24]],
  [[20, 22], [20, -4]],
  [[20, -10], [23, -7], [20, -4], [17, -7], [20, -10]],
  [[20, 22], [4, 18], [-8, 22], [-20, 16], [-32, 22], [-44, 16], [-56, 20]],
];
const DRAWINGS = [BOOK, NIB] as const;

const length = (l: Points): number => l.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - l[i][0], y - l[i][1]), 0);

/** Draws the lines one after another up to `progress` (0..1) of their whole length, as if a pen were drawing them. */
function trace(ctx: Ctx, lines: readonly Points[], cx: number, cy: number, progress: number): void {
  let left = lines.reduce((sum, l) => sum + length(l), 0) * progress;
  for (const l of lines) {
    if (left <= 0) return;
    const drawn: [number, number][] = [[cx + l[0][0], cy + l[0][1]]];
    for (let i = 1; i < l.length && left > 0; i++) {
      const seg = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
      const k = Math.min(1, left / seg);
      drawn.push([cx + l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, cy + l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]);
      left -= seg;
    }
    line(ctx, drawn);
  }
}

/** The "1.19× faster" in the middle, between two ornamental brackets. */
function ratio(ctx: Ctx, alpha: number): void {
  if (alpha <= 0) return;
  const y = (NUMBER_Y + UNIT_Y) / 2;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = COLOR.activation;
  ctx.fillStyle = COLOR.activation;
  ctx.lineWidth = 2;
  for (const sx of [-1, 1]) {
    const x = HALF_W + sx * BRACKET_DX;
    line(ctx, [[x - sx * BRACKET_SERIF, y - BRACKET_H / 2], [x, y - BRACKET_H / 2], [x, y + BRACKET_H / 2], [x - sx * BRACKET_SERIF, y + BRACKET_H / 2]]);
    diamond(ctx, x + sx * DIAMOND * 2, y, DIAMOND);
  }
  text(ctx, `${WHOLE_JOB_RATIO}×`, HALF_W, NUMBER_Y, NUMBER_SIZE, BOLD, COLOR.activation, alpha, false);
  text(ctx, S.units.faster, HALF_W, UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, alpha);
}

/** The ratio of the whole-job scene, and the closing scene: a book and a pen nib drawn over what each model is for. */
export function drawFinale(ctx: Ctx, frame: Frame): void {
  ratio(ctx, frame.ratio);
  if (frame.advice <= 0) return;
  SIDE_CENTER_X.forEach((cx, side) => {
    ctx.globalAlpha = frame.advice;
    ctx.strokeStyle = SIDE_COLOR[side];
    ctx.lineWidth = FINALE_STROKE;
    ctx.lineJoin = 'round';
    trace(ctx, DRAWINGS[side], cx, LANE_Y, frame.finale);
    text(ctx, S.advice[side][0], cx, NUMBER_Y, ADVICE_SIZE, BOLD, SIDE_COLOR[side], frame.advice);
    text(ctx, S.advice[side][1], cx, UNIT_Y, UNIT_SIZE, REGULAR, COLOR.text, frame.advice);
  });
}
