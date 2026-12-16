/** The cinematic loop and its eight scenes, in seconds (issue #1, section 9). */
export const LOOP_SECONDS = 90;
/** How long a scene hint takes to fade in or out. */
export const HINT_FADE_SECONDS = 0.6;
/** How long the conclusion's circulating streams take to fade in. */
export const CIRCULATE_FADE_SECONDS = 1;

export interface SceneSpec {
  readonly id: string;
  readonly start: number;
  readonly end: number;
  /** A short caption that says what the scene shows. */
  readonly hint: string;
}

export const SCENES: readonly SceneSpec[] = [
  { id: 'problem', start: 0, end: 8, hint: 'One maze, two identical networks' },
  { id: 'inside', start: 8, end: 18, hint: 'Both networks read the maze the same way' },
  { id: 'bottleneck', start: 18, end: 32, hint: 'With words: each step is squeezed into one token' },
  { id: 'continuous', start: 32, end: 46, hint: 'Without words: the whole hidden state loops back in' },
  { id: 'comparison', start: 46, end: 61, hint: 'Left writes every step down, right thinks silently' },
  { id: 'exploration', start: 61, end: 76, hint: 'Left tries one path at a time, right weighs several at once' },
  { id: 'answer', start: 76, end: 84, hint: 'Different routes, same answer' },
  { id: 'conclusion', start: 84, end: 90, hint: 'Words can be read; vectors keep more' },
];

/** The shared run that drives counters, token strip and maze overlays spans scenes 5 and 6. */
export const RUN_START = 46;
export const RUN_END = 76;

/** Scene 3 shows two explicit token cycles; scene 4 three latent cycles. */
export const PREVIEW_TOKEN_CYCLES = 2;
export const PREVIEW_LATENT_CYCLES = 3;

/** Fractions of one explicit cycle, which starts with a hidden state at the output: decode, travel, embed, forward pass. */
export const EXPLICIT_PHASES = [0.24, 0.24, 0.12, 0.4] as const;
export const PHASE_DECODE = 0;
export const PHASE_TRAVEL = 1;
export const PHASE_EMBED = 2;
export const PHASE_FORWARD = 3;
/** Fractions of one latent cycle, which also starts at the output: travel round the continuous loop, forward pass. */
export const LATENT_PHASES = [0.45, 0.55] as const;
export const PHASE_LOOP = 0;

/** Key moments outside the cycles (seconds). */
export const T = {
  mazeIn: [0.5, 2.5],
  findPath: [1, 1.8, 4.6, 5.4],
  split: [5, 7],
  networksIn: [5, 8],
  headingsIn: [6, 8],
  inputIn: [6.5, 7],
  inputTravel: [6.5, 8.6],
  inputSplit: [8.6, 9.6],
  firstWave: [9.5, 15],
  stateForm: [13.8, 15.5],
  hiddenLabel: [15.4, 15.9, 17.2, 17.7],
  runInput: [46, 47.6],
  runWave: [47.4, 50],
  cyclesStart: 50,
  foreground: [61, 63],
  finalDecode: [76, 77.6],
  solved: [76, 77.6],
  answerMerge: [81, 83],
  sameAnswer: [82.6, 83, 84.2, 84.6],
  background: [79, 81],
  closing: [84.6, 85.4, 88.4, 89],
  closeUps: [18, 19.5, 44.5, 46],
  fadeIn: [0, 0.5],
  fadeOut: [88.5, 90],
} as const;
export const CAMERA_EASE_SECONDS = 2;

export const SPEEDS = [0.25, 0.5, 1, 2] as const;
export const DEFAULT_SPEED = 1;
export const UI_IDLE_MS = 2500;
