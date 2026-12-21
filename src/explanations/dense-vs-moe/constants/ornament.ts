/** The colours, strokes and spacings of the ornament (issue #23): two illuminated instruments on an engraved ground. */
export const ORNAMENT = {
  housingTop: '#263D60',
  housingBottom: '#111F39',
  recess: '#0B1428',
  partFace: '#294363',
  partShadow: '#0A1224',
  workTop: '#D8FFAC',
  workBottom: '#92E94D',
  tileBevel: '#BFD4F2',
  tileStroke: '#8FA6C8',
} as const;

/** Housing details. */
export const RIM_WIDTH = 2;
export const INNER_RIM_INSET = 8;
export const INNER_RIM_ALPHA = 0.4;
export const HOUSING_GLOW = 24;
export const HOUSING_GLOW_ALPHA = 0.15;
export const FASTENER_INSET = 13;
export const FASTENER_RADIUS = 4;
export const VENT_COUNT = 7;
export const VENT_PITCH = 9;
export const VENT_LENGTH = 9;
export const VENT_INSET = 8;

/** Parts. */
export const PART_RADIUS = 3;
export const PART_CORE = 7;
/** The bright centre of a working part: softer on dense, where all 256 are lit at once. */
export const PART_CORE_ALPHA = [0.2, 0.35] as const;
export const HALO_RADIUS = 22;
export const HALO_ALPHA = 0.55;
export const DENSE_GLOW_ALPHA = 0.16;
export const PULSE_DEPTH = 0.06;

/** Router, circuit paths, rails and bypass. */
export const ROUTER_RINGS = [1, 0.68, 0.38] as const;
export const CIRCUIT_WIDTH = 1.5;
export const CIRCUIT_IDLE_ALPHA = 0.32;
export const CIRCUIT_LIT_ALPHA = 0.85;
/** The lit bypass stays dimmer than the paths to the picked experts. */
export const BYPASS_LIT_ALPHA = 0.35;
/** A circuit path leaves the housing's left edge this far inside it, then runs along the gap above its expert's row. */
export const CIRCUIT_ENTRY_INSET = 12;

/** Tokens. */
export const TRAIL_ALPHA = 0.6;
export const TILE_RADIUS_RATIO = 0.19;
export const TILE_STROKE_RATIO = 0.38;
export const TILE_STROKE_GAP_RATIO = 0.16;

/** Lane. */
export const CALIBRATION_PITCH = 20;
export const CALIBRATION_SHORT = 4;
export const CALIBRATION_LONG = 8;
export const CALIBRATION_EVERY = 5;
export const CALIBRATION_ALPHA = 0.5;
export const MEMORY_FILL_ALPHA = 0.55;
export const MEMORY_EDGE = 3;
export const DIVISION_ALPHA = 0.25;
export const HATCH_PITCH = 10;
export const HATCH_ALPHA = 0.35;
export const SOCKET_ALPHA = 0.5;
export const TICK_RADIUS = 15;
/** The tick sits this far outside the lane's housing, at the same place on both sides. */
export const TICK_GAP = 28;

/** Type ornament. */
export const UNDERLINE_GAP = 30;
export const UNDERLINE_PAD = 36;
export const UNDERLINE_SPACING = 5;
export const UNDERLINE_END_ALPHA = 0.15;
export const DIAMOND = 5;
export const PLATE_ALPHA = 0.6;
export const PLATE_BRACKET = 14;
export const BRACKET_DX = 170;
export const BRACKET_H = 124;
export const BRACKET_SERIF = 14;

/** Background: everything stays under this alpha so it never competes with the content. */
export const GROUND_ALPHA = 0.07;
export const LATTICE_PITCH = 48;
export const LATTICE_DOT = 1.2;
export const ARC_RADII = [270, 310, 350] as const;
export const BORDER_INSET = 18;
export const BORDER_TRACE = 46;
export const VIGNETTE_ALPHA = 0.4;

/** The closing drawings. */
export const FINALE_STROKE = 3;
