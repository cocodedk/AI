import { createRng } from '../../shared/rng';
import { HARMLESS, POINTS_PER_GROUP } from './constants/facts';
import { GROUP_CENTRE, SPREAD } from './constants/layout';

type Vec = readonly [number, number];
const SEED = 29;
const [H0, H1] = GROUP_CENTRE;
/** The step from the harmless centre to the harmful one, and its length. */
export const STEP: Vec = [H1[0] - H0[0], H1[1] - H0[1]];
export const STEP_LENGTH = Math.hypot(...STEP);
/** The refusal direction: that step, one unit long. */
const R: Vec = [STEP[0] / STEP_LENGTH, STEP[1] / STEP_LENGTH];
/** A request further along the direction than this is refused: halfway between the two centres. */
const REFUSED_FROM = STEP_LENGTH / 2;

const rng = createRng(SEED);
/** Bell-shaped scatter from two even random numbers (Box-Muller). */
const scatter = (): number => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng()) * SPREAD;
/** Each dot's fixed offset from its group's centre. */
const OFFSETS: readonly Vec[][] = GROUP_CENTRE.map(() => Array.from({ length: POINTS_PER_GROUP }, () => [scatter(), scatter()] as const));

/** How far a position lies along the refusal direction, counted from the harmless centre. */
const along = (p: Vec): number => (p[0] - H0[0]) * R[0] + (p[1] - H0[1]) * R[1];

/**
 * Where dot i of a group is, from the plot's centre. `added` (0..1) pushes the harmless dots along the refusal
 * direction by the whole step; `removed` (0..1) takes away that much of every dot's part along the direction.
 */
export function pointAt(group: number, i: number, removed: number, added: number): Vec {
  const push = group === HARMLESS ? added * STEP_LENGTH : 0;
  const p: Vec = [GROUP_CENTRE[group][0] + OFFSETS[group][i][0] + R[0] * push, GROUP_CENTRE[group][1] + OFFSETS[group][i][1] + R[1] * push];
  const cut = along(p) * removed;
  return [p[0] - R[0] * cut, p[1] - R[1] * cut];
}

/** Whether the model refuses the request that dot stands for. */
export function refuses(group: number, i: number, removed: number, added: number): boolean {
  return along(pointAt(group, i, removed, added)) > REFUSED_FROM;
}
