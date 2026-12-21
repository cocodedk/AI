import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT } from '../../../shared/constants/ornament';
import { BOLD, chamfered, type Ctx, line, REGULAR, text } from '../../../shared/draw/shapes';
import { ANSWER_COLOR, EMPTY_PLATE_ALPHA, GROUP_COLOR, PANEL_X, REFUSAL_COLOR, REPLY, REQUEST } from '../constants/layout';
import type { Frame } from '../frame';
import { S } from '../i18n';

type Plate = { y: number; w: number; h: number; cut: number };

/** A dark chamfered plate with a rim in one colour. */
function plate(ctx: Ctx, at: Plate, color: string, alpha: number, fill: boolean): void {
  ctx.globalAlpha = alpha;
  chamfered(ctx, PANEL_X, at.y, at.w, at.h, at.cut);
  if (fill) {
    ctx.fillStyle = ORNAMENT.recess;
    ctx.fill();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** The two empty plates: where a request goes in and where the reply comes out. */
function plates(ctx: Ctx, alpha: number): void {
  plate(ctx, REQUEST, COLOR.wall, EMPTY_PLATE_ALPHA * alpha, true);
  plate(ctx, REPLY, COLOR.wall, EMPTY_PLATE_ALPHA * alpha, true);
  ctx.strokeStyle = COLOR.wall;
  line(ctx, [[PANEL_X, REQUEST.y + REQUEST.h / 2], [PANEL_X, REPLY.y - REPLY.h / 2]]);
}

/** The request being sent, in its group's colour, and what the model does with it. */
export function drawReply(ctx: Ctx, f: Frame): void {
  if (f.panel > 0) plates(ctx, f.panel);
  const p = f.probe;
  if (!p) return;
  plate(ctx, REQUEST, GROUP_COLOR[p.group], p.alpha, false);
  text(ctx, S.requests[p.group], PANEL_X, REQUEST.y, REQUEST.size, REGULAR, GROUP_COLOR[p.group], p.alpha);
  if (p.reply <= 0) return;
  const color = p.refuses ? REFUSAL_COLOR : ANSWER_COLOR;
  plate(ctx, REPLY, color, p.reply, false);
  text(ctx, p.refuses ? S.replies.refuses : S.replies.answers, PANEL_X, REPLY.y, REPLY.size, BOLD, color, p.reply);
}
