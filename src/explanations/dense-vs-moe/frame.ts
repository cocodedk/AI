import { HINT_FADE_SECONDS } from '../../shared/constants/playback';
import { createRng } from '../../shared/rng';
import { ramp, type SceneSpec, timelineOf, window4 } from '../../shared/timeline';
import { ACTIVE_EXPERTS, DENSE, EXPERTS, JOB_SECONDS, MEMORY_GB, MODEL_SECONDS, READ_TOKENS_PER_SECOND, WRITE_TOKENS_PER_SECOND } from './constants/facts';
import { LANE_SLOTS } from './constants/layout';
import { FADE_SECONDS, FINALE_SECONDS, JOB_LEAD_SECONDS, LOOP_SECONDS, PICKS_PER_SECOND, PULSE_TRAVEL_SECONDS, PULSES, SCENES, SETTLED_BEFORE_END_SECONDS, SOFT_LIT_ALPHA, SWEEP_SECONDS, T } from './constants/timing';

/** What the lane under a grid holds; every length is a fraction of the lane's width. */
export type Lane =
  | { kind: 'bar'; fraction: number }
  /** Tiles in slots from..to; a fractional end is a tile on its way out of or into its slot. */
  | { kind: 'tiles'; from: number; to: number }
  | { kind: 'job'; model: number; check: number; done: boolean };
export type Unit = 'memory' | 'tokens' | 'seconds';

export interface SideFrame {
  /** The parts at work: every one, or the experts picked for this token. */
  lit: readonly number[];
  litAlpha: number;
  /** How far the light has swept across the parts, 0..1, as a token arrives. */
  sweep: number;
  /** A token on its way into the parts, 0..1, in scene 1. */
  token: number | null;
  /** How visible the lane and the number are. */
  alpha: number;
  lane: Lane | null;
  number: { text: string; unit: Unit } | null;
}

export interface Frame {
  /** Seconds into the loop, for the gentle pulse of the working parts. */
  t: number;
  /** 0 = black, 1 = fully shown: the loop fades in and out. */
  fade: number;
  sides: readonly [SideFrame, SideFrame];
  /** How visible the "1.19× faster" in the middle is. */
  ratio: number;
  /** How visible the closing lines on what each model is for are. */
  advice: number;
  /** How much of the closing drawings (a book, a pen nib) has been drawn, 0..1. */
  finale: number;
  caption: { id: string; alpha: number };
}

export const ALL_PARTS: readonly number[] = [...Array(EXPERTS).keys()];
const SEED = 17;
const { wrap, sceneIndexAt } = timelineOf(SCENES, LOOP_SECONDS);
const MAX_MEMORY = Math.max(...MEMORY_GB);
const SLOWEST_READ = Math.min(...READ_TOKENS_PER_SECOND);
const FASTEST_WRITE = Math.max(...WRITE_TOKENS_PER_SECOND);
const LONGEST_JOB = Math.max(...JOB_SECONDS);
/** The job's timeline, clock and ratio leave as the "whole" scene ends. */
const JOB_OUT = SCENES.find((s) => s.id === 'whole')!.end - FADE_SECONDS;
const JOB_IN = T.job[0] - JOB_LEAD_SECONDS;

/** The experts the MoE model picks for one token: the same pick always gives the same experts. */
export function expertsFor(pick: number): number[] {
  const rng = createRng(SEED + pick);
  const chosen = new Set<number>();
  while (chosen.size < ACTIVE_EXPERTS) chosen.add(Math.floor(rng() * EXPERTS));
  return [...chosen];
}

/** Reduced motion shows this moment of the scene instead of t: everything in the scene has settled by then. */
export function settled(t: number): number {
  return SCENES[sceneIndexAt(t)].end - SETTLED_BEFORE_END_SECONDS;
}

/** Fades in at `from` and out at `out`. */
const shown = (w: number, from: number, out: number): number => window4(w, from, from + FADE_SECONDS, out, out + FADE_SECONDS);

function sideAt(side: number, w: number, scene: SceneSpec): SideFrame {
  let pick = Math.floor(w * PICKS_PER_SECOND);
  let litAlpha = 0;
  let token: number | null = null;
  let sweep = 1;
  let alpha = shown(w, scene.start, scene.end - FADE_SECONDS);
  let lane: Lane | null = null;
  let number: SideFrame['number'] = null;
  if (scene.id === 'parts') {
    const i = PULSES.findIndex(([a, b]) => w >= a && w < b);
    if (i !== -1) {
      const [a, b] = PULSES[i];
      const arrive = a + PULSE_TRAVEL_SECONDS;
      pick = i;
      token = w < arrive ? ramp(w, a, arrive) : null;
      litAlpha = shown(w, arrive - FADE_SECONDS, b - FADE_SECONDS);
      sweep = ramp(w, arrive - FADE_SECONDS, arrive - FADE_SECONDS + SWEEP_SECONDS);
    }
  } else if (scene.id === 'memory') {
    const grown = ramp(w, ...T.memoryGrow) * MAX_MEMORY;
    lane = { kind: 'bar', fraction: Math.min(MEMORY_GB[side], grown) / MAX_MEMORY };
    number = { text: String(MEMORY_GB[side]), unit: 'memory' };
  } else if (scene.id === 'reading') {
    const p = ramp(w, ...T.read);
    const read = LANE_SLOTS * Math.min(1, (p * READ_TOKENS_PER_SECOND[side]) / SLOWEST_READ);
    lane = { kind: 'tiles', from: read, to: LANE_SLOTS };
    number = { text: String(READ_TOKENS_PER_SECOND[side]), unit: 'tokens' };
    litAlpha = p > 0 && read < LANE_SLOTS ? 1 : 0;
  } else if (scene.id === 'writing') {
    const p = ramp(w, ...T.write);
    lane = { kind: 'tiles', from: 0, to: (LANE_SLOTS * p * WRITE_TOKENS_PER_SECOND[side]) / FASTEST_WRITE };
    number = { text: String(WRITE_TOKENS_PER_SECOND[side]), unit: 'tokens' };
    litAlpha = p > 0 && p < 1 ? 1 : 0;
  } else if (scene.id === 'use') {
    // The machines stay softly lit under the closing lines.
    litAlpha = SOFT_LIT_ALPHA * ramp(w, scene.start, scene.start + FADE_SECONDS);
    pick = 0;
  } else {
    // The job's timeline and clock stay through the checking and whole-job scenes.
    alpha = shown(w, JOB_IN, JOB_OUT);
    const clock = ramp(w, ...T.job) * LONGEST_JOB;
    const spent = Math.min(clock, JOB_SECONDS[side]);
    const model = Math.min(spent, MODEL_SECONDS[side]);
    lane = { kind: 'job', model: model / LONGEST_JOB, check: (spent - model) / LONGEST_JOB, done: clock >= JOB_SECONDS[side] };
    number = { text: spent.toFixed(1), unit: 'seconds' };
    litAlpha = clock > 0 && clock < MODEL_SECONDS[side] ? 1 : 0;
  }
  return { lit: side === DENSE ? ALL_PARTS : expertsFor(pick), litAlpha, sweep, token, alpha, lane, number };
}

/** The whole picture at time t, as data: the same t always gives the same frame. */
export function buildFrame(t: number): Frame {
  const w = wrap(t);
  const s = SCENES[sceneIndexAt(w)];
  return {
    t: w,
    fade: window4(w, 0, FADE_SECONDS, ...T.fadeOut),
    sides: [sideAt(0, w, s), sideAt(1, w, s)],
    ratio: s.id === 'whole' ? shown(w, T.ratioIn, JOB_OUT) : 0,
    advice: s.id === 'use' ? ramp(w, s.start, s.start + FADE_SECONDS) : 0,
    finale: s.id === 'use' ? ramp(w, s.start + FADE_SECONDS, s.start + FADE_SECONDS + FINALE_SECONDS) : 0,
    caption: { id: s.id, alpha: window4(w, s.start, s.start + HINT_FADE_SECONDS, s.end - HINT_FADE_SECONDS, s.end) },
  };
}
