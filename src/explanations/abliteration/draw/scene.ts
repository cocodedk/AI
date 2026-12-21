import { fadeToBackground } from '../../../shared/backdrop';
import { COLOR } from '../../../shared/constants/colors';
import { UNDERLINE_GAP, UNDERLINE_PAD } from '../../../shared/constants/ornament';
import { HALF_W } from '../../../shared/constants/stage';
import { groundLayer } from '../../../shared/draw/ground';
import { BOLD, type Ctx, REGULAR, text, underline } from '../../../shared/draw/shapes';
import { applyWorld, type View } from '../../../shared/view';
import { CAPTION_SIZE, CAPTION_Y, HEADING_SIZE, HEADING_X, HEADING_Y, MEANING } from '../constants/layout';
import type { Frame } from '../frame';
import { S } from '../i18n';
import { drawPlot } from './plot';
import { drawReply } from './reply';

const ground = groundLayer();

/** Paints one frame: the cached ground, then the two diagrams under their headings, or the closing lines in their place. */
export function drawFrame(ctx: Ctx, v: View, frame: Frame, hintY?: number): void {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(ground(v, width, height), 0, 0);
  applyWorld(ctx, v);
  HEADING_X.forEach((x, i) => {
    text(ctx, S.headings[i], x, HEADING_Y, HEADING_SIZE, BOLD, COLOR.text, frame.dim);
    if (frame.dim > 0) underline(ctx, x, HEADING_Y + UNDERLINE_GAP, ctx.measureText(S.headings[i]).width / 2 + UNDERLINE_PAD, COLOR.wall);
    text(ctx, S.meaning[i][0], x, MEANING.titleY, MEANING.title, BOLD, COLOR.activation, frame.meaning);
    text(ctx, S.meaning[i][1], x, MEANING.lineY, MEANING.line, REGULAR, COLOR.text, frame.meaning);
  });
  drawPlot(ctx, frame);
  drawReply(ctx, frame);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const caption = S.captions[frame.caption.id as keyof typeof S.captions];
  text(ctx, caption, v.ox + HALF_W * v.scale, hintY ?? v.oy + CAPTION_Y * v.scale, CAPTION_SIZE * v.scale, REGULAR, COLOR.text, frame.caption.alpha);
  fadeToBackground(ctx, frame.fade);
}
