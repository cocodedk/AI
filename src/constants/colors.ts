/** The colour language of the animation: each colour means one thing (issue #1 section 4, brightened in #4). */
export const COLOR = {
  background: '#0E1830',
  inactive: '#3D5A82',
  /** Inference: activity moving through the networks, in light neon green. */
  activation: '#B4FF6B',
  explicit: '#FFB547',
  /** Latent reasoning (thinking in vectors), in neon red. */
  latent: '#FF2E3E',
  alternative: '#A78BFA',
  success: '#8CF5A5',
  discarded: '#64738D',
  text: '#E8EDF5',
  input: '#FFFFFF',
  wall: '#5A7AA3',
  candidate: '#9A8762',
} as const;

export type ColorName = keyof typeof COLOR;
