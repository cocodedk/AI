import { SIDE_CENTER_X } from '../../../shared/constants/stage';
import { arcs, groundLayer } from '../../../shared/draw/ground';
import { underline } from '../../../shared/draw/shapes';
import { GRID_Y, HEADING_SIZE, HEADING_Y, SIDE_COLOR } from '../constants/layout';
import { UNDERLINE_GAP, UNDERLINE_PAD } from '../constants/ornament';
import { S } from '../i18n';
import { drawMachine } from './machine';
import { BOLD, type Ctx, text } from './shapes';

/** A heading with a tapered double underline that ends in two small diamonds, as wide as its own text. */
function heading(ctx: Ctx, side: number): void {
  const cx = SIDE_CENTER_X[side];
  text(ctx, S.headings[side], cx, HEADING_Y, HEADING_SIZE, BOLD, SIDE_COLOR[side], 1);
  const half = ctx.measureText(S.headings[side]).width / 2 + UNDERLINE_PAD;
  underline(ctx, cx, HEADING_Y + UNDERLINE_GAP, half, SIDE_COLOR[side]);
}

/** Everything that never changes, painted once per canvas size: the ground, both machines and the headings. */
export const ground = groundLayer((ctx) => {
  for (const cx of SIDE_CENTER_X) arcs(ctx, cx, GRID_Y);
  for (const side of [0, 1]) {
    drawMachine(ctx, side);
    heading(ctx, side);
  }
});
