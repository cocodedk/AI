import { COLOR } from '../../../shared/constants/colors';

/** How the first animation's surfaces are drawn (issue #25). Sizes are stage pixels, alphas run 0 to 1. */
export const SIDE_COLOR = [COLOR.explicit, COLOR.latent] as const;

/** Network planes: a filled slab with a bright leading edge, corner fasteners and recessed nodes. */
export const SLAB = { fill: 0.3, outline: 0.83, outlineWidth: 1.3, edge: 0.63, edgeWidth: 2, fastener: 4 } as const;
export const NODE = { size: 3.5, socket: 5.5, socketAlpha: 0.7, halo: 10, haloAlpha: 0.4 } as const;
export const NETWORK_ARC_ALPHA = 0.04;

/** Maze housing, given for a maze this wide and scaled with the maze. */
export const HOUSING = {
  at: 420, pad: 30, cut: 20, rim: 2, rimAlpha: 0.9, innerInset: 7, innerAlpha: 0.4, recessAlpha: 0.96, fastener: 3, fastenerFrom: 300,
} as const;

/** Return paths (`idle` is how bright one is while nothing travels it): a dark bed under a coloured stroke, with open arrowheads pointing back to the input. */
export const LOOP = { idle: 0.6, bed: 6, bedAlpha: 0.65, stroke: 2.5, alpha: 0.85, arrowLength: 17, arrowHalf: 6, arrowsAt: [0.25, 0.5, 0.75] } as const;

/** Headings: bold, in the side's colour, on a feathered backing. */
export const HEADING = { weight: 600, backing: 0.88, padX: 70, backingHeight: 64, solid: 0.55 } as const;

/** Token tiles: an ivory face, a coloured rim and a dark lower bevel. */
export const TILE = { radius: 6 / 34, rim: 2 / 34, bevel: 2 / 34 } as const;
export const TROUGH = { width: 880, height: 52, cut: 10, alpha: 0.9, tick: 20, tickHeight: 5, tickAlpha: 0.4, tiles: 0.85 } as const;
export const PLATE = { alpha: 0.6, padX: 22, height: 40, bracket: 10, stroke: 2 } as const;

/** The hidden-state cloud, calm enough for its clusters to stay readable. */
export const CLOUD = { halo: 0.12, particle: 0.08, particleGain: 0.4, link: 0.22 } as const;

/** The answer: an outer ring of ticks around the octagon. */
export const ANSWER = { outer: 40, outerAlpha: 0.45, outerWidth: 1.5, tick: 6, rim: 3 } as const;
