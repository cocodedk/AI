import { CANDIDATE_COUNT } from '../constants/layout';
import { DEAD_END_TOKEN, GOAL_TOKEN, MOVE_TOKEN } from '../constants/sim';
import {
  EXPLICIT_PHASES,
  LATENT_PHASES,
  PHASE_DECODE,
  PHASE_EMBED,
  PHASE_LOOP,
  PHASE_TRAVEL,
} from '../constants/timing';
import { decodePoint, embedPoint, explicitLoop, inputPoint, latentLoop, mix, outputPoint, pointOnCubic, pointOnPolyline } from './paths';
import { ease, phaseOf, ramp } from './timeline';
import type { DecodeFrame, HiddenStateFrame, SideFrame } from './types';

type CycleParts = Pick<SideFrame, 'state' | 'decode' | 'token' | 'embed' | 'wave' | 'input' | 'loopPulse'>;

const ALPHABET = [MOVE_TOKEN.up, MOVE_TOKEN.right, MOVE_TOKEN.down, MOVE_TOKEN.left, DEAD_END_TOKEN, GOAL_TOKEN];
const CANDIDATE_PROBS = [0.56, 0.22, 0.14, 0.08];

/** The candidates shown at the decode plane: the chosen token at a varying slot, the others from the alphabet. */
export function candidates(token: string, index: number): Pick<DecodeFrame, 'labels' | 'probs'> {
  const others = ALPHABET.filter((a) => a !== token);
  const slot = index % CANDIDATE_COUNT;
  const labels: string[] = [];
  const probs: number[] = [];
  let other = index;
  for (let i = 0; i < CANDIDATE_COUNT; i++) {
    labels.push(i === slot ? token : others[other++ % others.length]);
    probs.push(i === slot ? CANDIDATE_PROBS[0] : CANDIDATE_PROBS[1 + ((i + CANDIDATE_COUNT - slot - 1) % (CANDIDATE_COUNT - 1))]);
  }
  return { labels, probs };
}

export function stateAt(side: number, at: 'output' | 'input', alpha: number, cycle: number, scale = 1): HiddenStateFrame {
  const p = at === 'output' ? outputPoint(side) : inputPoint(side);
  return { ...p, alpha, scale, cycle, flatten: 0, weights: [] };
}

/** A forward pass: the arriving representation dissolves into the first layer, a wave crosses, a new state forms. */
export function forward(side: number, p: number, cycleAfter: number): CycleParts {
  const forming = ease(ramp(p, 0.72, 1));
  return {
    state: forming > 0 ? stateAt(side, 'output', forming, cycleAfter, 0.6 + 0.4 * forming) : null,
    decode: null,
    token: null,
    embed: 0,
    wave: p,
    input: p < 0.3 ? { ...inputPoint(side), alpha: 1 - ramp(p, 0.12, 0.3), split: ease(ramp(p, 0, 0.25)) } : null,
    loopPulse: null,
  };
}

/** One explicit cycle at progress x: decode to a token, carry it round the loop, embed it, run a forward pass. */
export function explicitCycle(side: number, x: number, token: string, index: number): CycleParts {
  const { phase, p } = phaseOf(x, EXPLICIT_PHASES);
  if (phase === PHASE_DECODE) {
    const move = ease(ramp(p, 0, 0.5));
    const chosen = ease(ramp(p, 0.6, 0.85));
    return {
      state: { ...mix(outputPoint(side), decodePoint(side), move), alpha: 1 - ramp(p, 0.5, 0.8), scale: 1, cycle: 0, flatten: ease(ramp(p, 0.3, 0.65)), weights: [] },
      decode: { glow: ease(ramp(p, 0.25, 0.5)), candidates: ease(ramp(p, 0.4, 0.6)) * (1 - ramp(p, 0.9, 1)), chosen, ...candidates(token, index) },
      token: chosen > 0.8 ? { ...decodePoint(side), alpha: ramp(chosen, 0.8, 1), label: token } : null,
      embed: 0,
      wave: null,
      input: null,
      loopPulse: null,
    };
  }
  if (phase === PHASE_TRAVEL) {
    return {
      state: null,
      decode: { glow: 1 - ramp(p, 0, 0.4), candidates: 0, chosen: 1, ...candidates(token, index) },
      token: { ...pointOnPolyline(explicitLoop(side), ease(p)), alpha: 1, label: token },
      embed: ramp(p, 0.85, 1),
      wave: null,
      input: null,
      loopPulse: ease(p),
    };
  }
  if (phase === PHASE_EMBED) {
    const e = embedPoint(side);
    return {
      state: null,
      decode: null,
      token: { ...e, alpha: 1 - ramp(p, 0.15, 0.55), label: token },
      embed: Math.sin(Math.PI * p),
      wave: null,
      input: { ...mix(e, inputPoint(side), ease(ramp(p, 0.3, 1))), alpha: ramp(p, 0.2, 0.5), split: 0 },
      loopPulse: null,
    };
  }
  return forward(side, p, 0);
}

/** One latent cycle at progress x: the whole state travels the continuous loop, then a forward pass. */
export function latentCycle(side: number, x: number, cycle: number): CycleParts {
  const { phase, p } = phaseOf(x, LATENT_PHASES);
  if (phase === PHASE_LOOP) {
    const q = ease(p);
    return {
      state: { ...pointOnCubic(latentLoop(side), q), alpha: 1, scale: 1 - 0.12 * Math.sin(Math.PI * q), cycle: cycle + q, flatten: 0, weights: [] },
      decode: null,
      token: null,
      embed: 0,
      wave: null,
      input: null,
      loopPulse: q,
    };
  }
  const parts = forward(side, p, cycle + 1);
  const entering = 1 - ramp(p, 0, 0.22);
  return { ...parts, input: null, state: parts.state ?? (entering > 0 ? stateAt(side, 'input', entering, cycle + 1, 0.6 + 0.4 * entering) : null) };
}
