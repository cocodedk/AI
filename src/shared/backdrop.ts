import { COLOR } from './constants/colors';

const GLOW_Y = 0.45;
const GLOW_RADIUS = 0.7;
/** The glow's strength at its centre, as a hex alpha. */
const GLOW_ALPHA = '59';

/** Clears the canvas to the site's navy with a soft glow behind the stage. */
export function backdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLOR.background;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * GLOW_Y, 0, w / 2, h * GLOW_Y, Math.max(w, h) * GLOW_RADIUS);
  g.addColorStop(0, `${COLOR.inactive}${GLOW_ALPHA}`);
  g.addColorStop(1, `${COLOR.background}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Covers the canvas with the background as `fade` goes from 1 (fully shown) to 0, and leaves the alpha at 1. */
export function fadeToBackground(ctx: CanvasRenderingContext2D, fade: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (fade < 1) {
    ctx.globalAlpha = 1 - fade;
    ctx.fillStyle = COLOR.background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  ctx.globalAlpha = 1;
}
