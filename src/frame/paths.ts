import {
  DECODE_DX,
  EMBED_DX,
  INPUT_DX,
  LAYER_COUNT,
  LOOP_Y,
  NETWORK_SPAN,
  NETWORK_Y,
  OUTPUT_DX,
  SIDE_CENTER_X,
} from '../constants/layout';
import type { Point } from './types';

export function layerX(side: number, layer: number): number {
  return SIDE_CENTER_X[side] - NETWORK_SPAN / 2 + (layer * NETWORK_SPAN) / (LAYER_COUNT - 1);
}

export function outputPoint(side: number): Point {
  return { x: SIDE_CENTER_X[side] + OUTPUT_DX, y: NETWORK_Y };
}

export function inputPoint(side: number): Point {
  return { x: SIDE_CENTER_X[side] + INPUT_DX, y: NETWORK_Y };
}

export function decodePoint(side: number): Point {
  return { x: SIDE_CENTER_X[side] + DECODE_DX, y: NETWORK_Y };
}

export function embedPoint(side: number): Point {
  return { x: SIDE_CENTER_X[side] + EMBED_DX, y: NETWORK_Y };
}

/** The explicit feedback path: angular, from the decode plane down, along the bottom, up through the embed plane. */
export function explicitLoop(side: number): Point[] {
  const d = decodePoint(side);
  const e = embedPoint(side);
  return [d, { x: d.x, y: LOOP_Y }, { x: e.x, y: LOOP_Y }, e];
}

/** The latent feedback path: one smooth cubic curve from the output back to the input. */
export function latentLoop(side: number): [Point, Point, Point, Point] {
  const o = outputPoint(side);
  const i = inputPoint(side);
  return [o, { x: o.x + 150, y: LOOP_Y + 70 }, { x: i.x - 150, y: LOOP_Y + 70 }, i];
}

export function pointOnPolyline(points: readonly Point[], p: number): Point {
  const lengths = points.slice(1).map((q, i) => Math.hypot(q.x - points[i].x, q.y - points[i].y));
  const total = lengths.reduce((a, b) => a + b, 0);
  let d = Math.min(Math.max(p, 0), 1) * total;
  for (let i = 0; i < lengths.length; i++) {
    if (d <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] === 0 ? 0 : Math.min(d / lengths[i], 1);
      return { x: points[i].x + (points[i + 1].x - points[i].x) * f, y: points[i].y + (points[i + 1].y - points[i].y) * f };
    }
    d -= lengths[i];
  }
  return points[points.length - 1];
}

export function pointOnCubic(c: readonly [Point, Point, Point, Point], p: number): Point {
  const u = 1 - p;
  const a = u * u * u;
  const b = 3 * u * u * p;
  const d = 3 * u * p * p;
  const e = p * p * p;
  return { x: a * c[0].x + b * c[1].x + d * c[2].x + e * c[3].x, y: a * c[0].y + b * c[1].y + d * c[2].y + e * c[3].y };
}

export function mix(a: Point, b: Point, f: number): Point {
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
