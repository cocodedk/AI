import { timelineOf } from '../../../shared/timeline';
import { LOOP_SECONDS, SCENES } from '../constants/timing';

export { ease, lerp, phaseOf, ramp, window4 } from '../../../shared/timeline';
export const { wrap, sceneIndexAt } = timelineOf(SCENES, LOOP_SECONDS);
