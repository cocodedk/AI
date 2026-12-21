/** A frame is plain data computed from time alone; the draw layer only paints it. */
export interface Point {
  x: number;
  y: number;
}

import type { Camera } from '../../../shared/view';

export type { Camera };

export interface Label extends Point {
  text: string;
  alpha: number;
  size: number;
  /** Pinned to the top of the screen, following the camera only sideways. */
  pinTop?: boolean;
  /** A scene hint: drawn in screen space at the bottom centre, ignoring the camera. */
  caption?: boolean;
  /** A side's colour: a pinned label becomes an ornamented heading in it, a world label gets a dark plate with brackets in it. */
  accent?: string;
}

export interface HiddenStateFrame extends Point {
  alpha: number;
  scale: number;
  /** Fractional latent cycle reached; the side builder turns it into cluster weights. */
  cycle: number;
  /** Brightness and coherence of each cluster, 0..1. */
  weights: readonly number[];
  /** 0 = a round cloud, 1 = flattened into the decode plane. */
  flatten: number;
}

export interface DecodeFrame {
  glow: number;
  candidates: number;
  chosen: number;
  probs: readonly number[];
  labels: readonly string[];
}

export interface TokenFrame extends Point {
  alpha: number;
  label: string;
}

export interface SideFrame {
  dim: number;
  network: number;
  input: (Point & { alpha: number; split: number }) | null;
  wave: number | null;
  context: number;
  state: HiddenStateFrame | null;
  decode: DecodeFrame | null;
  token: TokenFrame | null;
  embed: number;
  loopAlpha: number;
  loopPulse: number | null;
  strip: readonly string[];
  /** The strip's own brightness: it stays readable behind the mazes, so the side's `dim` does not apply to it. */
  stripAlpha: number;
  counter: number;
  counterAlpha: number;
  /** Explicit: fractional tokens emitted so far. Latent: fractional cycles done. Null: no overlay on the maze. */
  mazeProgress: number | null;
  circulate: number | null;
}

export interface MazePlacement extends Point {
  size: number;
  alpha: number;
}

export interface Frame {
  t: number;
  scene: number;
  fade: number;
  camera: Camera;
  headings: number;
  separator: number;
  mazes: readonly MazePlacement[];
  solved: number;
  labels: readonly Label[];
  answer: { alpha: number; merge: number; from: readonly Point[] } | null;
  sides: readonly [SideFrame, SideFrame];
}
