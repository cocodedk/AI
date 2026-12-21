import type { SceneSpec } from '../../../shared/timeline';

/** The loop and its seven scenes, in seconds (issues #17 and #19). */
export const LOOP_SECONDS = 45;

export const SCENES: readonly SceneSpec[] = [
  { id: 'parts', start: 0, end: 7 },
  { id: 'memory', start: 7, end: 12 },
  { id: 'reading', start: 12, end: 18 },
  { id: 'writing', start: 18, end: 24 },
  { id: 'checking', start: 24, end: 31 },
  { id: 'whole', start: 31, end: 38 },
  { id: 'use', start: 38, end: 45 },
];

/** How long anything takes to fade in or out. */
export const FADE_SECONDS = 0.25;
/** Scene 1: two tokens, one after the other; each lights its parts from start to end. */
export const PULSES = [[1, 3.4], [3.8, 6.4]] as const;
/** The part of a pulse in which the token travels to the parts. */
export const PULSE_TRAVEL_SECONDS = 0.8;
/** Key moments (seconds): when a bar, strip or timeline starts and stops moving, and when the loop fades out. */
export const T = {
  memoryGrow: [7.6, 10.2],
  read: [12.8, 17],
  write: [18.8, 23],
  job: [24.8, 29.5],
  ratioIn: 32,
  fadeOut: [44, 45],
} as const;
/** The job timeline appears this long before it starts to fill. */
export const JOB_LEAD_SECONDS = 0.8;
/** How often the working experts change while a model reads, writes or runs a job. */
export const PICKS_PER_SECOND = 4;
/** How long the light takes to sweep across the parts when a token arrives. */
export const SWEEP_SECONDS = 0.22;
/** How long the closing drawings take to draw themselves. */
export const FINALE_SECONDS = 0.9;
/** How brightly the machines stay lit in the closing scene. */
export const SOFT_LIT_ALPHA = 0.35;
/** One gentle pulse of the working parts. */
export const PULSE_SECONDS = 1.6;
/** Reduced motion shows each scene at this long before its end, when everything in it has settled. */
export const SETTLED_BEFORE_END_SECONDS = 1.2;
