/** The colour language of the animation: each colour means one thing (issue #1, section 4). */
export const COLOR = {
  background: '#050810',
  inactive: '#23344D',
  activation: '#82CFFF',
  explicit: '#FFB547',
  latent: '#27E5C3',
  alternative: '#A78BFA',
  success: '#8CF5A5',
  discarded: '#465369',
  text: '#E8EDF5',
  input: '#FFFFFF',
} as const;

export type ColorName = keyof typeof COLOR;
