import { COLOR } from '../../../shared/constants/colors';
import { ORNAMENT } from '../../../shared/constants/ornament';

/** The plot of dots is on the left, the request and the model's reply on the right. */
export const PLOT = { x: 560, y: 500, w: 880, h: 600, cut: 28 } as const;
export const PANEL_X = 1480;
export const HEADING_X = [PLOT.x, PANEL_X] as const;
export const HEADING_Y = 70;
export const HEADING_SIZE = 40;

/** Harmless requests are steel blue, harmful ones amber; the refusal direction and a refusal are red, an answer green. */
export const GROUP_COLOR = [ORNAMENT.highlight, COLOR.explicit] as const;
export const REFUSAL_COLOR = COLOR.latent;
export const ANSWER_COLOR = COLOR.success;

/** Where the centre of each group sits, from the plot's centre, and how far its dots scatter. */
export const GROUP_CENTRE = [[-230, 110], [230, -110]] as const;
export const SPREAD = 58;

export const DOT = 6;
export const PROBE_DOT = 9;
export const PROBE_RING = 18;
export const ARROW = { width: 5, head: 28, headHalf: 12, label: 30, labelGap: 90, struck: 0.3 } as const;
export const LEGEND = { y: PLOT.y + PLOT.h / 2 - 36, dx: 210, size: 24, gap: 18 } as const;

/** The right panel: the request on top, the reply under it. */
export const REQUEST = { y: 330, w: 460, h: 96, cut: 14, size: 32 } as const;
export const REPLY = { y: 610, w: 460, h: 190, cut: 18, size: 48 } as const;
export const EMPTY_PLATE_ALPHA = 0.5;

/** The closing lines take the place of the two diagrams. */
export const MEANING = { titleY: 470, lineY: 536, title: 48, line: 30 } as const;
export const CAPTION_SIZE = 40;
/** Where the caption sits in a recording, clear of the engraved border; on the page it sits above the control bar. */
export const CAPTION_Y = 990;
