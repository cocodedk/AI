import { beforeAll, describe, expect, it } from 'vitest';
import { STATE_POINTS_REDUCED } from '../src/explanations/reasoning/constants/sim';
import { LOOP_SECONDS } from '../src/explanations/reasoning/constants/timing';
import { buildFrame } from '../src/explanations/reasoning/frame/model';
import { createRun } from '../src/explanations/reasoning/sim/run';

/** Every second of the loop is painted: half-second steps timed out under coverage. */
const DRAW_STEP_SECONDS = 1;

/** A 2D context that accepts every call and counts them, so the draw code runs without a browser. */
function fakeContext(width: number, height: number) {
  let calls = 0;
  const canvas = { width, height };
  const target: Record<string | symbol, unknown> = { canvas };
  const ctx = new Proxy(target, {
    get(t, key) {
      if (key in t) return t[key];
      if (key === 'measureText') return (s: string) => ({ width: s.length * 10 });
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return () => ({ addColorStop: () => undefined });
      return () => {
        calls++;
      };
    },
    set(t, key, value) {
      t[key] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls: () => calls };
}

beforeAll(() => {
  (globalThis as unknown as { document: unknown }).document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => fakeContext(64, 64).ctx }),
  };
});

describe('drawFrame', () => {
  it('paints every second of the loop for each difficulty without throwing', async () => {
    const { drawFrame } = await import('../src/explanations/reasoning/draw/scene');
    const { fitView } = await import('../src/shared/view');
    for (const d of ['simple', 'medium', 'complex'] as const) {
      const run = createRun(d);
      const fake = fakeContext(1920, 1080);
      for (let t = 0; t < LOOP_SECONDS; t += DRAW_STEP_SECONDS) {
        const frame = buildFrame(run, t);
        const reduced = t % 2 === 0;
        drawFrame(fake.ctx, fitView(1920, 1080, frame.camera), frame, run, STATE_POINTS_REDUCED, { labels: !reduced, reduced });
      }
      expect(fake.calls()).toBeGreaterThan(1000);
    }
  });

  it('round-trips world and screen coordinates', async () => {
    const { fitView, screenToWorld, worldToScreen } = await import('../src/shared/view');
    const v = fitView(1280, 900, { x: 700, y: 500, zoom: 1.6 });
    const [sx, sy] = worldToScreen(v, 333, 444);
    const [x, y] = screenToWorld(v, sx, sy);
    expect(x).toBeCloseTo(333);
    expect(y).toBeCloseTo(444);
  });
});
