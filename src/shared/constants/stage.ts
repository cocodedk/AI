/** World coordinates: every explanation is laid out on a fixed 16:9 stage and scaled to the window. */
export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const HALF_W = STAGE_W / 2;
/** Horizontal centre of each half of the stage: index 0 is the left side, 1 the right. */
export const SIDE_CENTER_X = [HALF_W / 2, HALF_W + HALF_W / 2] as const;

/** Scene hints sit at the bottom of the stage in a video export, and just above the control bar on the page. */
export const HINT_Y = 1040;
export const HINT_ABOVE_BAR_PX = 96;
