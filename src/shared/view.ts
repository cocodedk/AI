import { HALF_W, STAGE_H, STAGE_W } from './constants/stage';

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

/** The whole stage, centred. */
export const WIDE_CAMERA: Camera = { x: HALF_W, y: STAGE_H / 2, zoom: 1 };

/** Maps the 16:9 stage into the canvas (letterboxed) and applies the camera. */
export interface View {
  scale: number;
  ox: number;
  oy: number;
  cam: Camera;
}

export function fitView(width: number, height: number, cam: Camera): View {
  const scale = Math.min(width / STAGE_W, height / STAGE_H);
  return { scale, ox: (width - STAGE_W * scale) / 2, oy: (height - STAGE_H * scale) / 2, cam };
}

export function worldToScreen(v: View, x: number, y: number): [number, number] {
  const k = v.scale * v.cam.zoom;
  return [v.ox + (STAGE_W / 2) * v.scale + (x - v.cam.x) * k, v.oy + (STAGE_H / 2) * v.scale + (y - v.cam.y) * k];
}

export function screenToWorld(v: View, sx: number, sy: number): [number, number] {
  const k = v.scale * v.cam.zoom;
  return [(sx - v.ox - (STAGE_W / 2) * v.scale) / k + v.cam.x, (sy - v.oy - (STAGE_H / 2) * v.scale) / k + v.cam.y];
}

export function applyWorld(ctx: CanvasRenderingContext2D, v: View): void {
  const k = v.scale * v.cam.zoom;
  const [tx, ty] = worldToScreen(v, 0, 0);
  ctx.setTransform(k, 0, 0, k, tx, ty);
}
