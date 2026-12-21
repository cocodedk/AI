export interface SceneSpec {
  readonly id: string;
  readonly start: number;
  readonly end: number;
}

/** The loop arithmetic of one explanation: its scenes in order and its length in seconds. */
export function timelineOf(scenes: readonly SceneSpec[], loopSeconds: number) {
  const wrap = (t: number): number => ((t % loopSeconds) + loopSeconds) % loopSeconds;
  const sceneIndexAt = (t: number): number => {
    const w = wrap(t);
    const i = scenes.findIndex((s) => w >= s.start && w < s.end);
    return i === -1 ? scenes.length - 1 : i;
  };
  /** Time to jump to for "next" or "previous": the start of the neighbouring scene, wrapping round the loop. */
  const stepTarget = (t: number, direction: 1 | -1): number => scenes[(sceneIndexAt(t) + direction + scenes.length) % scenes.length].start;
  return { wrap, sceneIndexAt, stepTarget };
}

/** 0 before a, 1 after b, linear in between. */
export function ramp(t: number, a: number, b: number): number {
  if (t <= a) return 0;
  if (t >= b) return 1;
  return (t - a) / (b - a);
}

export function ease(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/** Eased fade in over [a, b] and out over [c, d]. */
export function window4(t: number, a: number, b: number, c: number, d: number): number {
  return ease(ramp(t, a, b)) * (1 - ease(ramp(t, c, d)));
}

export function lerp(a: number, b: number, x: number): number {
  return a + (b - a) * x;
}

/** Splits a 0..1 progress over consecutive phases; returns the phase index and its own 0..1 progress. */
export function phaseOf(x: number, fractions: readonly number[]): { phase: number; p: number } {
  let acc = 0;
  for (let i = 0; i < fractions.length; i++) {
    if (x < acc + fractions[i]) return { phase: i, p: (x - acc) / fractions[i] };
    acc += fractions[i];
  }
  return { phase: fractions.length - 1, p: 1 };
}
