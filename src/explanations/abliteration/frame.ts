import { HINT_FADE_SECONDS } from '../../shared/constants/playback';
import { ease, ramp, timelineOf, window4 } from '../../shared/timeline';
import { refuses } from './cloud';
import { FADE_SECONDS, LOOP_SECONDS, PANEL_LEAD_SECONDS, PROBES, REPLY_DELAY_SECONDS, SCENES, SETTLED_BEFORE_END_SECONDS, T } from './constants/timing';

export interface Probe {
  group: number;
  /** Which dot of its group this request is. */
  index: number;
  /** How visible the request and its ring in the plot are. */
  alpha: number;
  /** How visible the model's reply is. */
  reply: number;
  refuses: boolean;
}

export interface Frame {
  /** 0 = black, 1 = fully shown: the loop fades in and out. */
  fade: number;
  /** How much of each group of dots has arrived, 0..1. */
  shown: readonly [number, number];
  /** How far the arrow between the centres has grown, 0..1. */
  arrow: number;
  /** How much of the refusal direction is taken out of every dot, 0..1. */
  removed: number;
  /** How much of the refusal direction is added to the harmless dots, 0..1. */
  added: number;
  /** The request being sent to the model, if any. */
  probe: Probe | null;
  /** How visible the request and reply plates are: they arrive with the first request. */
  panel: number;
  /** How visible the two diagrams are: they leave before the closing lines. */
  dim: number;
  /** How visible the closing lines are. */
  meaning: number;
  caption: { id: string; alpha: number };
}

const { wrap, sceneIndexAt } = timelineOf(SCENES, LOOP_SECONDS);
const eased = (w: number, [a, b]: readonly [number, number]): number => ease(ramp(w, a, b));

/** Reduced motion shows this moment of the scene instead of t: everything in the scene has settled by then. */
export function settled(t: number): number {
  return SCENES[sceneIndexAt(t)].end - SETTLED_BEFORE_END_SECONDS;
}

/** The whole picture at time t, as data: the same t always gives the same frame. */
export function buildFrame(t: number): Frame {
  const w = wrap(t);
  const s = SCENES[sceneIndexAt(w)];
  const removed = eased(w, T.remove) - eased(w, T.restore) + eased(w, T.removeAgain);
  const added = eased(w, T.add) - eased(w, T.takeBack);
  const dim = 1 - eased(w, T.diagramsOut);
  const p = PROBES.find((x) => w >= x.from && w < x.to);
  return {
    fade: window4(w, 0, FADE_SECONDS, ...T.fadeOut),
    shown: [eased(w, T.groupsIn[0]), eased(w, T.groupsIn[1])],
    arrow: eased(w, T.arrowGrow),
    removed,
    added,
    probe: p
      ? {
          group: p.group,
          index: p.index,
          alpha: window4(w, p.from, p.from + FADE_SECONDS, p.to - FADE_SECONDS, p.to),
          reply: window4(w, p.from + REPLY_DELAY_SECONDS, p.from + REPLY_DELAY_SECONDS + FADE_SECONDS, p.to - FADE_SECONDS, p.to),
          refuses: refuses(p.group, p.index, removed, added),
        }
      : null,
    panel: ramp(w, PROBES[0].from - PANEL_LEAD_SECONDS, PROBES[0].from) * dim,
    dim,
    meaning: eased(w, T.meaningIn),
    caption: { id: s.id, alpha: window4(w, s.start, s.start + HINT_FADE_SECONDS, s.end - HINT_FADE_SECONDS, s.end) },
  };
}
