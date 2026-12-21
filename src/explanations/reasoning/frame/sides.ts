import { MAZE_SMALL, MAZE_Y, SIDE_CENTER_X } from '../constants/layout';
import { STATE_CLUSTERS } from '../constants/sim';
import { CIRCULATE_FADE_SECONDS, SCENES, T } from '../constants/timing';
import { forward, stateAt } from './cycles';
import { inputPoint, mix } from './paths';
import { ease, ramp, window4 } from './timeline';
import type { HiddenStateFrame, SideFrame } from './types';

export const SCENE = Object.fromEntries(SCENES.map((s, i) => [s.id, i])) as Record<string, number>;
/** The side the camera is not studying is hidden, so nothing of it shows at the edge of a close-up. */
const DIM = 0;
const BACKGROUND_DIM = 0.38;

/** How brightly a side is drawn while the camera studies the other one. */
export function unstudied(side: number, w: number): number {
  const focusLeft = window4(w, 18, 19.5, 31, 32.5);
  const focusRight = window4(w, 32, 33.5, 45, 46.5);
  return 1 - (1 - DIM) * (side === 0 ? focusRight : focusLeft);
}

/** How brightly a side is drawn: the other side is hidden while the camera studies one, both are dimmed behind the mazes. */
export function dimFor(side: number, w: number): number {
  const behind = window4(w, T.foreground[0], T.foreground[1], T.background[0], T.background[1]);
  return Math.min(unstudied(side, w), 1 - (1 - BACKGROUND_DIM) * behind);
}

export function baseSide(side: number, w: number): SideFrame {
  return {
    dim: dimFor(side, w),
    network: ease(ramp(w, T.networksIn[0], T.networksIn[1])),
    input: null,
    wave: null,
    context: 0,
    state: null,
    decode: null,
    token: null,
    embed: 0,
    loopAlpha: 0,
    loopPulse: null,
    strip: [],
    stripAlpha: 0,
    counter: 0,
    counterAlpha: window4(w, T.runInput[0] + 0.5, T.runInput[1], T.background[0] + 1, T.background[1]),
    mazeProgress: null,
    circulate: null,
  };
}

/** Scenes 1 and 2, identical on both sides: the input arrives from the maze, splits, a wave forms the first state. */
export function introParts(side: number, w: number): Partial<SideFrame> {
  const from = { x: SIDE_CENTER_X[side], y: MAZE_Y + MAZE_SMALL / 2 + 24 };
  const split = ease(ramp(w, T.inputSplit[0], T.inputSplit[1]));
  const alpha = ramp(w, T.inputIn[0], T.inputIn[1]) * (1 - ramp(w, T.inputSplit[0] + 0.6, T.inputSplit[1] + 0.3));
  const state = ease(ramp(w, T.stateForm[0], T.stateForm[1]));
  const travel = ease(ramp(w, T.inputTravel[0], T.inputTravel[1]));
  return {
    input: alpha > 0 ? { ...mix(from, inputPoint(side), travel), alpha, split } : null,
    wave: w >= T.firstWave[0] && w < T.firstWave[1] + 1 ? ramp(w, T.firstWave[0], T.firstWave[1]) : null,
    state: state > 0 ? stateAt(side, 'output', state, 0, 0.6 + 0.4 * state) : null,
  };
}

/** Scenes 5 and 6 begin with the same input entering both networks again: returns parts until the cycles start. */
export function runIntro(side: number, w: number): Partial<SideFrame> | null {
  if (w >= T.cyclesStart || w < T.runInput[0]) return null;
  const from = { x: SIDE_CENTER_X[side], y: MAZE_Y + MAZE_SMALL / 2 + 24 };
  const travel = ease(ramp(w, T.runInput[0], T.runInput[1]));
  const wave = ramp(w, T.runWave[0], T.runWave[1]);
  const parts = forward(side, wave, 0);
  const leaving = 1 - ramp(w, T.runInput[0], T.runInput[0] + 0.8);
  return {
    ...parts,
    state: parts.state ?? (leaving > 0 ? stateAt(side, 'output', leaving, 0) : null),
    input: w < T.runWave[0] + 0.6 ? { ...mix(from, inputPoint(side), travel), alpha: 1 - ramp(w, T.runWave[0], T.runWave[0] + 0.6), split: ramp(w, T.runInput[1] - 0.3, T.runWave[0] + 0.5) } : null,
    wave: w >= T.runWave[0] ? wave : null,
  };
}


export function withWeights(state: HiddenStateFrame | null, weights: readonly number[]): HiddenStateFrame | null {
  return state ? { ...state, weights } : null;
}

export function uniformWeights(level: number, bright: number): number[] {
  return Array.from({ length: STATE_CLUSTERS }, (_, i) => (i === bright ? 1 : level));
}

/** Fade-in of the conclusion's circulation, from its phase (0 at the scene's start): 0 when not circulating. */
export function circulationIn(circulate: number | null | undefined): number {
  if (circulate === null || circulate === undefined) return 0;
  const c = SCENES[SCENE.conclusion];
  return ease(Math.min(1, (circulate * (c.end - c.start)) / CIRCULATE_FADE_SECONDS));
}
