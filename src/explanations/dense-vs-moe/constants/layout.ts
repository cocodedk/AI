import { COLOR } from '../../../shared/constants/colors';

/** Dense is always on the left and MoE on the right, in every language. */
export const SIDE_COLOR = [COLOR.explicit, COLOR.alternative] as const;

export const HEADING_Y = 70;
export const HEADING_SIZE = 40;

/** The parts of a model: a square grid of small rounded squares. */
export const GRID_COLS = 16;
export const GRID_PITCH = 24;
export const GRID_SQUARE = 17;
export const GRID_Y = 340;
export const GRID_SIZE = GRID_COLS * GRID_PITCH;

/** The housing around each grid. */
export const HOUSING_SIZE = 432;
export const HOUSING_CHAMFER = 24;

/** The MoE model's router sits left of its housing; its shared expert has a round socket on the right. */
export const ROUTER_DX = -HOUSING_SIZE / 2 - 54;
export const ROUTER_RADIUS = 27;
export const SHARED_DX = HOUSING_SIZE / 2 + 46;
export const SHARED_RADIUS = 29;
export const SHARED_LIGHT_RADIUS = 15;
/** The bypass line from the router to the shared expert runs under the housing at this y. */
export const BYPASS_Y = GRID_Y + HOUSING_SIZE / 2 + 18;

/** A token travels along twin rails into the machine (scene 1): dense takes it at its edge, MoE at its router. */
export const TOKEN_FROM_DX = -HOUSING_SIZE / 2 - 224;
export const TOKEN_TO_DX = [-HOUSING_SIZE / 2 - 20, ROUTER_DX] as const;
/** Where the rails end: at dense's housing, at MoE's router. */
export const RAIL_TO_DX = [-HOUSING_SIZE / 2, ROUTER_DX - ROUTER_RADIUS] as const;
export const TOKEN_SQUARE = 26;
export const TOKEN_TRAIL = 40;
export const RAIL_GAP = 9;

/** The lane under each grid holds the memory bar, the token strip or the job timeline. */
export const LANE_Y = 630;
export const LANE_W = 640;
export const LANE_H = 40;
export const LANE_SLOTS = 24;
export const LANE_TILE = 20;
/** How far a tile lifts on its way between its socket and the machine. */
export const LANE_LIFT = 34;
export const LANE_HOUSING_W = 660;
export const LANE_HOUSING_H = 60;
export const LANE_HOUSING_CHAMFER = 10;

export const NUMBER_Y = 760;
export const NUMBER_SIZE = 72;
export const PLATE_W = 300;
export const PLATE_H = 100;
export const UNIT_Y = 836;
export const UNIT_SIZE = 28;
export const CAPTION_SIZE = 40;
/** Where the caption sits in a recording, clear of the engraved border; on the page it sits above the control bar. */
export const CAPTION_Y = 990;
/** The last scene's line on what each model is for, where the number was. */
export const ADVICE_SIZE = 48;
/** The closing drawings (a book, a pen nib) fit inside the lane's housing. */
export const FINALE_W = 120;
export const FINALE_H = 48;
