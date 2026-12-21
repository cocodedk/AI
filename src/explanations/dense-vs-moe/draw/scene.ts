import { fadeToBackground } from '../../../shared/backdrop';
import { COLOR } from '../../../shared/constants/colors';
import { HALF_W } from '../../../shared/constants/stage';
import { applyWorld, type View } from '../../../shared/view';
import { CAPTION_SIZE, CAPTION_Y } from '../constants/layout';
import type { Frame } from '../frame';
import { S } from '../i18n';
import { drawFinale } from './finale';
import { ground } from './ground';
import { drawLane } from './lane';
import { drawLight } from './light';
import { type Ctx, REGULAR, text } from './shapes';

/** Paints one frame: the cached ground and machines, then the light, tokens, lanes and words that change. */
export function drawFrame(ctx: Ctx, v: View, frame: Frame, hintY?: number): void {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(ground(v, width, height), 0, 0);
  applyWorld(ctx, v);
  frame.sides.forEach((s, side) => {
    drawLight(ctx, side, s, frame.t);
    drawLane(ctx, side, s);
  });
  drawFinale(ctx, frame);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const caption = S.captions[frame.caption.id as keyof typeof S.captions];
  text(ctx, caption, v.ox + HALF_W * v.scale, hintY ?? v.oy + CAPTION_Y * v.scale, CAPTION_SIZE * v.scale, REGULAR, COLOR.text, frame.caption.alpha);
  fadeToBackground(ctx, frame.fade);
}
