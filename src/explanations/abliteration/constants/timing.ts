import type { SceneSpec } from '../../../shared/timeline';
import { HARMFUL, HARMLESS } from './facts';

/** The loop and its seven scenes, in seconds (issue #29). */
export const LOOP_SECONDS = 44;

export const SCENES: readonly SceneSpec[] = [
  { id: 'groups', start: 0, end: 6 },
  { id: 'direction', start: 6, end: 12 },
  { id: 'refuse', start: 12, end: 18 },
  { id: 'remove', start: 18, end: 25 },
  { id: 'add', start: 25, end: 31 },
  { id: 'permanent', start: 31, end: 37 },
  { id: 'meaning', start: 37, end: 44 },
];

/** How long anything takes to fade in or out. */
export const FADE_SECONDS = 0.25;
/** Key moments (seconds): when each thing starts and stops moving. */
export const T = {
  /** The two groups of dots arrive one after the other. */
  groupsIn: [[1, 2.6], [3.2, 4.8]],
  arrowGrow: [7, 9.5],
  remove: [19, 21.5],
  restore: [25, 25.8],
  add: [26.3, 28],
  takeBack: [30.6, 31],
  removeAgain: [31, 32.4],
  /** The diagrams leave, then the closing lines arrive. */
  diagramsOut: [37, 37.8],
  meaningIn: [37.8, 38.6],
  fadeOut: [43, 44],
} as const;
/** One request at a time is sent to the model: which group it is from, which dot it is, and when.
 * The harmful request of the refusal scene is asked again once the direction is removed; the dots stand clear of their neighbours where they can. */
export const PROBES = [
  { group: HARMFUL, index: 2, from: 12.5, to: 15 },
  { group: HARMLESS, index: 3, from: 15.3, to: 17.7 },
  { group: HARMFUL, index: 2, from: 22, to: 24.7 },
  { group: HARMLESS, index: 19, from: 28.3, to: 30.5 },
  { group: HARMFUL, index: 28, from: 32.6, to: 33.7 },
  { group: HARMFUL, index: 4, from: 33.8, to: 34.9 },
  { group: HARMFUL, index: 2, from: 35, to: 36.8 },
] as const;
/** The request and reply plates appear this long before the first request. */
export const PANEL_LEAD_SECONDS = 0.6;
/** The reply follows the request by this long. */
export const REPLY_DELAY_SECONDS = 0.5;
/** Reduced motion shows each scene at this long before its end, when everything in it has settled. */
export const SETTLED_BEFORE_END_SECONDS = 1.2;
