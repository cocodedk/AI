/** World coordinates: the scene is laid out on a fixed 16:9 stage and scaled to the window. */
export const STAGE_W = 1920;
export const STAGE_H = 1080;
export const HALF_W = STAGE_W / 2;

/** Horizontal centre of each side: index 0 is explicit (left), 1 is latent (right). */
export const SIDE_CENTER_X = [HALF_W / 2, HALF_W + HALF_W / 2] as const;
export const SIDE_EXPLICIT = 0;
export const SIDE_LATENT = 1;

export const HEADING_Y = 64;

/** Network: layers run left to right, the input enters at the left, the hidden state leaves at the right. */
export const LAYER_COUNT = 14;
export const LAYER_ROWS = 9;
export const LAYER_COLS = 4;
export const NETWORK_Y = 500;
export const NETWORK_SPAN = 520;
export const LAYER_HEIGHT = 230;
export const LAYER_DEPTH = 46;
export const LAYER_SKEW = 26;

/** Where the hidden state forms (right of the last layer) and where the input enters (left of the first). */
export const OUTPUT_DX = 330;
export const INPUT_DX = -335;
export const DECODE_DX = 418;
export const EMBED_DX = -412;
export const LOOP_Y = 735;
export const STRIP_Y = 845;
export const COUNTER_Y = 905;
/** Scene hints sit at the bottom of the stage in a video export, and just above the control bar on the page. */
export const HINT_Y = 1040;
export const HINT_ABOVE_BAR_PX = 96;
export const HINT_SIZE = 28;
export const TOKEN_TILE = 34;

/** Maze, small above each network; larger in the centre at the start and in the foreground in scene 6. */
export const MAZE_SMALL = 150;
export const MAZE_Y = 215;
export const MAZE_INTRO = 420;
export const MAZE_FOREGROUND = 460;
export const MAZE_FOREGROUND_Y = 470;

export const HIDDEN_STATE_RADIUS = 62;
export const CANDIDATE_COUNT = 4;
