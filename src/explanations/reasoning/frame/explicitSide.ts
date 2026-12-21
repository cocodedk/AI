import { LOOP } from '../constants/look';
import { PHASE_DECODE, PHASE_EMBED, PHASE_TRAVEL, PREVIEW_TOKEN_CYCLES, SCENES, T, EXPLICIT_PHASES } from '../constants/timing';
import type { Run } from '../sim/run';
import { explicitCycle, stateAt } from './cycles';
import { decodePoint, mix, outputPoint } from './paths';
import { baseSide, circulationIn, introParts, runIntro, SCENE, uniformWeights, unstudied, withWeights } from './sides';
import { ease, phaseOf, ramp } from './timeline';
import type { SideFrame } from './types';

const SIDE = 0;
const CONTEXT_MAX = 0.8;

/** Tokens emitted by cycle k at phase progress: a token counts once it has been chosen at the decode plane. */
function emitted(k: number, x: number): number {
  const { phase, p } = phaseOf(x, EXPLICIT_PHASES);
  return k + (phase > PHASE_DECODE || p > 0.75 ? 1 : 0);
}

/** Route progress on the maze: the route grows while the token travels round the loop. */
function routeProgress(k: number, x: number): number {
  const { phase, p } = phaseOf(x, EXPLICIT_PHASES);
  if (phase < PHASE_TRAVEL) return k;
  return k + (phase === PHASE_TRAVEL ? p : 1);
}

function attemptOf(run: Run, token: number): number {
  const i = run.attemptStart.findIndex((s, j) => j > 0 && token < s);
  return i === -1 ? run.attempts.length - 1 : i - 1;
}

/** Runs `count` explicit cycles over [start, end): returns the cycle parts and the bookkeeping for strip and maze. */
function cyclesAt(run: Run, w: number, start: number, end: number, count: number): Partial<SideFrame> {
  const f = Math.min(Math.max((w - start) / (end - start), 0), 0.99999) * count;
  const k = Math.floor(f);
  const x = f - k;
  const parts = explicitCycle(SIDE, x, run.tokens[k], k);
  const done = emitted(k, x);
  // The forward pass forms the next cycle's state from nothing, so it takes that cycle's attempt: no pop at the boundary.
  const forming = phaseOf(x, EXPLICIT_PHASES).phase > PHASE_EMBED;
  return {
    ...parts,
    state: withWeights(parts.state, uniformWeights(0.55, attemptOf(run, forming ? k + 1 : k))),
    strip: run.tokens.slice(0, done),
    counter: done,
    context: (CONTEXT_MAX * done) / run.tokens.length,
    mazeProgress: routeProgress(k, x),
  };
}

export function explicitSide(run: Run, w: number): SideFrame {
  const base = baseSide(SIDE, w);
  const scene = SCENES.findIndex((s) => w >= s.start && w < s.end);
  const all = run.tokens.length;
  const resting = { state: withWeights(stateAt(SIDE, 'output', 1, 0), uniformWeights(0.55, 0)) };
  let parts: Partial<SideFrame>;
  if (scene <= SCENE.inside) {
    parts = introParts(SIDE, w);
    parts.state = withWeights(parts.state ?? null, uniformWeights(0.55, 0));
  } else if (scene === SCENE.bottleneck) {
    const s = SCENES[scene];
    parts = { ...cyclesAt(run, w, s.start, s.end, PREVIEW_TOKEN_CYCLES), mazeProgress: null };
  } else if (scene === SCENE.continuous) {
    parts = { ...resting, strip: run.tokens.slice(0, PREVIEW_TOKEN_CYCLES), context: (CONTEXT_MAX * PREVIEW_TOKEN_CYCLES) / all };
  } else if (scene <= SCENE.exploration) {
    const intro = runIntro(SIDE, w);
    parts = intro ? { ...intro, state: withWeights(intro.state ?? null, uniformWeights(0.55, 0)), mazeProgress: 0 } : cyclesAt(run, w, T.cyclesStart, SCENES[SCENE.exploration].end, all);
  } else if (scene === SCENE.answer) {
    const move = ease(ramp(w, T.finalDecode[0], T.finalDecode[1]));
    const last = withWeights(resting.state, uniformWeights(0.55, attemptOf(run, all - 1)));
    const state = { ...last!, ...mix(outputPoint(SIDE), decodePoint(SIDE), move), alpha: 1 - ramp(w, T.finalDecode[1] - 0.4, T.finalDecode[1]), flatten: move };
    parts = { state, strip: run.tokens, counter: all, context: CONTEXT_MAX, mazeProgress: all, decode: { glow: Math.sin(Math.PI * ramp(w, T.finalDecode[0], T.finalDecode[1] + 0.8)), candidates: 0, chosen: 0, probs: [], labels: [] } };
  } else {
    parts = { circulate: ramp(w, SCENES[SCENE.conclusion].start, SCENES[SCENE.conclusion].end), wave: (w * 0.5) % 1 };
  }
  const inLoop = parts.token || parts.loopPulse !== undefined && parts.loopPulse !== null ? 1 : 0;
  return {
    ...base,
    ...parts,
    stripAlpha: scene >= SCENE.bottleneck && scene < SCENE.conclusion ? (1 - ramp(w, T.background[0] + 1, T.background[1])) * unstudied(SIDE, w) : 0,
    loopAlpha: base.network * (LOOP.idle + (1 - LOOP.idle) * Math.max(inLoop, circulationIn(parts.circulate))),
    mazeProgress: parts.mazeProgress ?? (scene === SCENE.conclusion ? all : null),
  } as SideFrame;
}

