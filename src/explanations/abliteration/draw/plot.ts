import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT } from '../../../shared/constants/ornament';
import { chamfered, type Ctx, line, REGULAR, text } from '../../../shared/draw/shapes';
import { pointAt, STEP, STEP_LENGTH } from '../cloud';
import { POINTS_PER_GROUP } from '../constants/facts';
import { ARROW, DOT, GROUP_CENTRE, GROUP_COLOR, LEGEND, PLOT, PROBE_DOT, PROBE_RING, REFUSAL_COLOR } from '../constants/layout';
import type { Frame } from '../frame';
import { S } from '../i18n';

function disc(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

/** Each group's dots: they arrive one by one, and move as the refusal direction is removed or added. */
function dots(ctx: Ctx, f: Frame): void {
  GROUP_COLOR.forEach((color, group) => {
    ctx.fillStyle = color;
    for (let i = 0; i < POINTS_PER_GROUP; i++) {
      const arrived = Math.min(1, Math.max(0, f.shown[group] * POINTS_PER_GROUP - i));
      if (arrived <= 0) break;
      const [x, y] = pointAt(group, i, f.removed, f.added);
      ctx.globalAlpha = arrived * f.dim;
      disc(ctx, PLOT.x + x, PLOT.y + y, DOT);
      ctx.fill();
    }
  });
}

/** The plot's housing and, inside it, what the two colours of dot stand for. */
function housing(ctx: Ctx, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = ORNAMENT.recess;
  ctx.strokeStyle = COLOR.wall;
  ctx.lineWidth = 2;
  chamfered(ctx, PLOT.x, PLOT.y, PLOT.w, PLOT.h, PLOT.cut);
  ctx.fill();
  ctx.stroke();
  GROUP_COLOR.forEach((color, group) => {
    const x = PLOT.x + (group ? LEGEND.dx : -LEGEND.dx);
    const label = S.labels.groups[group];
    text(ctx, label, x, LEGEND.y, LEGEND.size, REGULAR, COLOR.text, alpha);
    ctx.fillStyle = color;
    disc(ctx, x - ctx.measureText(label).width / 2 - LEGEND.gap, LEGEND.y, DOT);
    ctx.fill();
  });
}

/** The refusal direction: an arrow from the harmless centre towards the harmful one; it pales once it is removed. */
function arrow(ctx: Ctx, f: Frame): void {
  if (f.arrow <= 0) return;
  const alpha = f.dim * (1 - (1 - ARROW.struck) * f.removed);
  const [ux, uy] = [STEP[0] / STEP_LENGTH, STEP[1] / STEP_LENGTH];
  const [x0, y0] = [PLOT.x + GROUP_CENTRE[0][0], PLOT.y + GROUP_CENTRE[0][1]];
  const [x1, y1] = [x0 + STEP[0] * f.arrow, y0 + STEP[1] * f.arrow];
  const [bx, by] = [x1 - ux * ARROW.head, y1 - uy * ARROW.head];
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = REFUSAL_COLOR;
  ctx.lineWidth = ARROW.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  line(ctx, [[x0, y0], [x1, y1]]);
  line(ctx, [[bx - uy * ARROW.headHalf, by + ux * ARROW.headHalf], [x1, y1], [bx + uy * ARROW.headHalf, by - ux * ARROW.headHalf]]);
  const shown = f.arrow >= 1 ? alpha : 0;
  text(ctx, S.labels.direction, x0 + STEP[0] / 2 - uy * ARROW.labelGap, y0 + STEP[1] / 2 + ux * ARROW.labelGap, ARROW.label, REGULAR, REFUSAL_COLOR, shown);
}

/** The dot whose request is being sent to the model: drawn larger, on top of its neighbours, inside a white ring. */
function probe(ctx: Ctx, f: Frame): void {
  if (!f.probe) return;
  const [x, y] = pointAt(f.probe.group, f.probe.index, f.removed, f.added);
  ctx.globalAlpha = f.probe.alpha * f.dim;
  ctx.fillStyle = GROUP_COLOR[f.probe.group];
  disc(ctx, PLOT.x + x, PLOT.y + y, PROBE_DOT);
  ctx.fill();
  ctx.strokeStyle = COLOR.input;
  ctx.lineWidth = 3;
  disc(ctx, PLOT.x + x, PLOT.y + y, PROBE_RING);
  ctx.stroke();
}

export function drawPlot(ctx: Ctx, f: Frame): void {
  if (f.dim <= 0) return;
  housing(ctx, f.dim);
  dots(ctx, f);
  arrow(ctx, f);
  probe(ctx, f);
}
