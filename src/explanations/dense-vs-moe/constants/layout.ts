import { COLOR } from '../../../shared/constants/colors';

/** Dense is always on the left and MoE on the right, in every language. */
export const SIDE_COLOR = [COLOR.explicit, COLOR.alternative] as const;

export const HEADING_Y = 84;
export const HEADING_SIZE = 40;

/** The parts of a model: a square grid of small squares. */
export const GRID_COLS = 16;
export const GRID_PITCH = 24;
export const GRID_SQUARE = 17;
export const GRID_Y = 340;
export const GRID_SIZE = GRID_COLS * GRID_PITCH;
/** The MoE model's shared expert sits apart, to the right of its grid. */
export const SHARED_DX = GRID_SIZE / 2 + 44;
export const SHARED_SQUARE = 30;
export const IDLE_ALPHA = 0.55;

/** A token on its way into the parts (scene 1). */
export const TOKEN_FROM_DX = -GRID_SIZE / 2 - 190;
export const TOKEN_TO_DX = -GRID_SIZE / 2 - 30;
export const TOKEN_SQUARE = 26;

/** The lane under each grid holds the memory bar, the token strip or the job timeline. */
export const LANE_Y = 630;
export const LANE_W = 640;
export const LANE_H = 40;
export const LANE_SLOTS = 24;
export const LANE_TILE = 20;

export const NUMBER_Y = 760;
export const NUMBER_SIZE = 72;
export const UNIT_Y = 822;
export const UNIT_SIZE = 28;
export const CAPTION_SIZE = 40;
/** The last scene's line on what each model is for, where the number was. */
export const ADVICE_SIZE = 48;
