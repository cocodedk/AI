/** The ornament every explanation shares (issues #23 and #25): an engraved ground and instrument-like surfaces. */
export const ORNAMENT = {
  highlight: '#8FA6C8',
  ivory: '#FFF4DC',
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

/** Background: everything stays under this alpha so it never competes with the content. */
export const GROUND_ALPHA = 0.07;
export const LATTICE_PITCH = 48;
export const LATTICE_DOT = 1.2;
export const ARC_RADII = [270, 310, 350] as const;
export const BORDER_INSET = 18;
export const BORDER_TRACE = 46;
/** How far the corner traces sit inside the border. */
export const CORNER_OFFSET = 8;
export const VIGNETTE_ALPHA = 0.4;

/** Headings: a tapered double rule that ends in two small diamonds. */
export const UNDERLINE_GAP = 30;
export const UNDERLINE_PAD = 36;
export const UNDERLINE_SPACING = 5;
export const UNDERLINE_END_ALPHA = 0.15;
/** The second rule is this much of the first one's width. */
export const UNDERLINE_INNER = 0.7;
export const DIAMOND = 5;
