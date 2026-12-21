import type { Run } from '../sim/run';
import { explicitSide } from './explicitSide';
import { latentSide } from './latentSide';
import { answerAt, cameraAt, counterLabel, fadeAt, headingsAt, hintsAt, labelsAt, mazesAt, separatorAt, solvedAt } from './stage';
import { sceneIndexAt, wrap } from './timeline';
import type { Frame } from './types';

/** The whole picture at time t, as data: the same t always gives the same frame. */
export function buildFrame(run: Run, t: number): Frame {
  const w = wrap(t);
  const scene = sceneIndexAt(w);
  const sides = [explicitSide(run, w), latentSide(run, w)] as const;
  return {
    t: w,
    scene,
    fade: fadeAt(w),
    camera: cameraAt(w, scene),
    headings: headingsAt(w)[0].alpha,
    separator: separatorAt(w),
    mazes: mazesAt(w),
    solved: solvedAt(w),
    labels: [...headingsAt(w), ...labelsAt(w), ...hintsAt(w), ...sides.map((s, i) => counterLabel(i, s.counter, s.counterAlpha))],
    answer: answerAt(w),
    sides,
  };
}
