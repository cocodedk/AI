import { describe, expect, it } from 'vitest';
import { LOOP_SECONDS, RUN_END, SCENES } from '../src/explanations/reasoning/constants/timing';
import { LATENT_CYCLES } from '../src/explanations/reasoning/constants/sim';
import { buildFrame } from '../src/explanations/reasoning/frame/model';
import { timelineOf } from '../src/shared/timeline';
import { createRun } from '../src/explanations/reasoning/sim/run';

const run = createRun('medium');
const STEP = 1 / 30;
const times = Array.from({ length: Math.round(LOOP_SECONDS / STEP) }, (_, i) => i * STEP);
const MAX_UNIQUE_WORDS = 35;
const MAX_STATE_JUMP = 60;

describe('frame model', () => {
  it('is a pure function of time', () => {
    expect(JSON.stringify(buildFrame(run, 52.3))).toBe(JSON.stringify(buildFrame(createRun('medium'), 52.3)));
  });

  it('loops without a seam: dark at 0 and at 90, identical frames', () => {
    expect(buildFrame(run, 0).fade).toBe(0);
    expect(buildFrame(run, LOOP_SECONDS - 0.001).fade).toBeLessThan(0.01);
    expect(JSON.stringify(buildFrame(run, LOOP_SECONDS))).toBe(JSON.stringify(buildFrame(run, 0)));
  });

  it('counts every explicit token by the end of the run and none on the latent side', () => {
    const before = buildFrame(run, RUN_END - 0.01).sides;
    expect(before[0].counter).toBe(run.tokens.length);
    for (const t of times) expect(buildFrame(run, t).sides[1].counter).toBe(0);
  });

  it('never teleports a hidden state between frames', () => {
    for (const side of [0, 1]) {
      let prev: { x: number; y: number } | null = null;
      for (const t of times) {
        const s = buildFrame(run, t).sides[side].state;
        const visible = s && s.alpha > 0.5 ? s : null;
        if (prev && visible) expect(Math.hypot(visible.x - prev.x, visible.y - prev.y), `side ${side} at ${t.toFixed(2)}s`).toBeLessThan(MAX_STATE_JUMP);
        prev = visible;
      }
    }
  });

  it(`uses at most ${MAX_UNIQUE_WORDS} unique words on screen`, () => {
    const words = new Set<string>();
    for (const t of times) {
      const f = buildFrame(run, t);
      for (const { text } of f.labels.filter((l) => !l.caption)) for (const w of text.toLowerCase().match(/[a-z]+/g) ?? []) words.add(w);
    }
    expect(words.size).toBeLessThanOrEqual(MAX_UNIQUE_WORDS);
  });

  it('steps to neighbouring scene starts and wraps', () => {
    const { stepTarget } = timelineOf(SCENES, LOOP_SECONDS);
    expect(stepTarget(SCENES[2].start + 1, 1)).toBe(SCENES[3].start);
    expect(stepTarget(SCENES[2].start + 1, -1)).toBe(SCENES[1].start);
    expect(stepTarget(SCENES[7].start + 1, 1)).toBe(0);
  });

  it('writes more tokens for harder mazes', () => {
    expect(['simple', 'medium', 'complex'].map((d) => createRun(d as 'simple').tokens.length)).toEqual([5, 9, 15]);
  });

  it('runs every difficulty to the same answer on both sides', () => {
    for (const d of ['simple', 'medium', 'complex'] as const) {
      const r = createRun(d);
      expect(r.attempts.at(-1)!.success).toBe(true);
      const f = buildFrame(r, 78);
      expect(f.solved).toBeGreaterThan(0.99);
      expect(f.sides.map((s) => s.mazeProgress)).toEqual([r.tokens.length, LATENT_CYCLES]);
    }
  });

  it('hides the side the camera is not studying and keeps the token strip readable behind the mazes', () => {
    expect(buildFrame(run, 25).sides.map((s) => s.dim)).toEqual([1, 0]);
    expect(buildFrame(run, 40).sides.map((s) => s.dim)).toEqual([0, 1]);
    expect(buildFrame(run, 40).sides[0].stripAlpha).toBe(0);
    const behind = buildFrame(run, 70).sides[0];
    expect(behind.dim).toBeLessThan(1);
    expect(behind.stripAlpha).toBe(1);
  });
});
