import { LOOP } from '../constants/look';
import { LATENT_CYCLES, STATE_CLUSTERS } from '../constants/sim';
import { PREVIEW_LATENT_CYCLES, SCENES, T } from '../constants/timing';
import { support } from '../sim/reasoning';
import type { Run } from '../sim/run';
import { latentCycle, stateAt } from './cycles';
import { decodePoint, mix, outputPoint } from './paths';
import { baseSide, introParts, runIntro, SCENE, withWeights, circulationIn } from './sides';
import { ease, ramp } from './timeline';
import type { SideFrame } from './types';

const SIDE = 1;

/** Cluster weights after a fractional number of cycles: cluster i follows branch i (the solution is branch 0). */
export function latentWeights(run: Run, cycle: number): number[] {
  return Array.from({ length: STATE_CLUSTERS }, (_, i) => {
    const b = run.branches[i % run.branches.length];
    return support(b, cycle, LATENT_CYCLES);
  });
}

function cyclesAt(run: Run, w: number, start: number, end: number, count: number): Partial<SideFrame> {
  const f = Math.min(Math.max((w - start) / (end - start), 0), 0.99999) * count;
  const k = Math.floor(f);
  const parts = latentCycle(SIDE, f - k, k);
  // Mid-pass there is no state: the pass is already heading for cycle k + 1, so progress must not snap back.
  const cycle = parts.state?.cycle ?? k + 1;
  return { ...parts, state: withWeights(parts.state, latentWeights(run, cycle)), mazeProgress: cycle };
}

export function latentSide(run: Run, w: number): SideFrame {
  const base = baseSide(SIDE, w);
  const scene = SCENES.findIndex((s) => w >= s.start && w < s.end);
  const atRest = (cycle: number) => withWeights(stateAt(SIDE, 'output', 1, cycle), latentWeights(run, cycle));
  let parts: Partial<SideFrame>;
  if (scene <= SCENE.inside) {
    parts = introParts(SIDE, w);
    parts.state = withWeights(parts.state ?? null, latentWeights(run, 0));
  } else if (scene === SCENE.bottleneck) {
    parts = { state: atRest(0) };
  } else if (scene === SCENE.continuous) {
    const s = SCENES[scene];
    parts = { ...cyclesAt(run, w, s.start, s.end, PREVIEW_LATENT_CYCLES), mazeProgress: null };
  } else if (scene <= SCENE.exploration) {
    const intro = runIntro(SIDE, w);
    parts = intro
      ? { ...intro, state: withWeights(intro.state ?? null, latentWeights(run, w < T.runWave[0] ? PREVIEW_LATENT_CYCLES : 0)), mazeProgress: 0 }
      : cyclesAt(run, w, T.cyclesStart, SCENES[SCENE.exploration].end, LATENT_CYCLES);
  } else if (scene === SCENE.answer) {
    const move = ease(ramp(w, T.finalDecode[0], T.finalDecode[1]));
    const state = { ...atRest(LATENT_CYCLES)!, ...mix(outputPoint(SIDE), decodePoint(SIDE), move), alpha: 1 - ramp(w, T.finalDecode[1] - 0.4, T.finalDecode[1]), flatten: move };
    parts = { state, mazeProgress: LATENT_CYCLES, decode: { glow: Math.sin(Math.PI * ramp(w, T.finalDecode[0], T.finalDecode[1] + 0.8)), candidates: 0, chosen: 0, probs: [], labels: [] } };
  } else {
    parts = { circulate: ramp(w, SCENES[SCENE.conclusion].start, SCENES[SCENE.conclusion].end), wave: (w * 0.5) % 1, mazeProgress: LATENT_CYCLES };
  }
  const inLoop = parts.loopPulse !== undefined && parts.loopPulse !== null ? 1 : 0;
  return {
    ...base,
    ...parts,
    loopAlpha: base.network * (LOOP.idle + (1 - LOOP.idle) * Math.max(inLoop, circulationIn(parts.circulate))),
    mazeProgress: parts.mazeProgress ?? null,
  } as SideFrame;
}
