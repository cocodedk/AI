/** Simulation settings: difficulty picks the maze size; the demo seed gives two dead ends before the exit. */
export const DIFFICULTIES = ['simple', 'medium', 'complex'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const MAZE_SIZE: Record<Difficulty, number> = { simple: 5, medium: 6, complex: 8 };
export const DEFAULT_DIFFICULTY: Difficulty = 'medium';
export const DEMO_SEED = 61;
/** One seed per difficulty, picked so the written tokens grow with the maze (5, 9, 15) while the latent side keeps its fixed cycles. */
export const DIFFICULTY_SEED: Record<Difficulty, number> = { simple: 10, medium: DEMO_SEED, complex: 7 };

/** Latent run: how many cycles before decoding, and the clusters the hidden state shows. */
export const LATENT_CYCLES = 4;
export const STATE_CLUSTERS = 6;
export const STATE_POINTS = 6000;
export const STATE_POINTS_REDUCED = 2500;

/** Illustrative tokens of the explicit run. */
export const MOVE_TOKEN = { up: '↑', down: '↓', left: '←', right: '→' } as const;
export const DEAD_END_TOKEN = '✗';
export const GOAL_TOKEN = '✓';
