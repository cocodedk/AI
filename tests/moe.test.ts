import { afterEach, describe, expect, it } from 'vitest';
import { explanation } from '../src/catalogue';
import { DESCRIPTION, INFO } from '../src/explanations/dense-vs-moe/about';
import { ACTIVE_EXPERTS, EXPERTS, JOB_SECONDS, MEMORY_GB, SOURCE_URL } from '../src/explanations/dense-vs-moe/constants/facts';
import { LANE_SLOTS } from '../src/explanations/dense-vs-moe/constants/layout';
import { LOOP_SECONDS, SCENES, SETTLED_BEFORE_END_SECONDS, SOFT_LIT_ALPHA } from '../src/explanations/dense-vs-moe/constants/timing';
import { drawFrame } from '../src/explanations/dense-vs-moe/draw/scene';
import { ALL_PARTS, buildFrame, expertsFor, settled } from '../src/explanations/dense-vs-moe/frame';
import { Playback } from '../src/shared/playback';
import { fitView, WIDE_CAMERA } from '../src/shared/view';
import { playbackTools, registerTools, type Tool } from '../src/shared/webmcp';
import { fakeContext } from './fakeContext';

const DRAW_STEP_SECONDS = 0.25;

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('dense vs MoE frame', () => {
  it('picks the same 8 distinct experts for the same token', () => {
    const picked = expertsFor(3);
    expect(new Set(picked).size).toBe(ACTIVE_EXPERTS);
    expect(picked.every((i) => i >= 0 && i < EXPERTS)).toBe(true);
    expect(expertsFor(3)).toEqual(picked);
    expect(expertsFor(4)).not.toEqual(picked);
  });

  it('lights every dense part and a few experts when a token arrives', () => {
    expect(buildFrame(1.4).sides[0].token).toBeGreaterThan(0);
    const [dense, moe] = buildFrame(2.2).sides;
    expect([dense.lit, dense.litAlpha, dense.token]).toEqual([ALL_PARTS, 1, null]);
    expect(moe.lit).toHaveLength(ACTIVE_EXPERTS);
    expect(buildFrame(0.5).sides[1].litAlpha).toBe(0);
    expect(buildFrame(1.6).sides[0].sweep).toBeLessThan(1);
    expect(dense.sweep).toBe(1);
  });

  it('grows the memory bars to the measured sizes', () => {
    const [dense, moe] = buildFrame(10.8).sides;
    expect(dense.lane).toMatchObject({ kind: 'bar', fraction: MEMORY_GB[0] / MEMORY_GB[1] });
    expect(moe.lane).toMatchObject({ kind: 'bar', fraction: 1 });
    expect([dense.number?.text, moe.number?.text, dense.alpha]).toEqual(['16.94', '35.5', 1]);
  });

  it('lets dense finish reading first and MoE write more', () => {
    const [denseRead, moeRead] = buildFrame(15.5).sides;
    expect(denseRead.lane).toMatchObject({ kind: 'tiles', from: LANE_SLOTS });
    expect(denseRead.litAlpha).toBe(0);
    expect(Math.floor((moeRead.lane as { from: number }).from)).toBe(15);
    expect(moeRead.litAlpha).toBe(1);
    const [denseWrite, moeWrite] = buildFrame(23.5).sides;
    expect(denseWrite.lane).toMatchObject({ kind: 'tiles', from: 0, to: (LANE_SLOTS * 50) / 110 });
    expect(moeWrite.lane).toMatchObject({ to: LANE_SLOTS });
    expect(buildFrame(21).sides[0].litAlpha).toBe(1);
  });

  it('fills the job timelines and shows the ratio only at the end', () => {
    const running = buildFrame(26);
    expect(running.ratio).toBe(0);
    expect(running.sides[0].lane).toMatchObject({ kind: 'job', done: false });
    const end = buildFrame(35);
    expect(end.ratio).toBe(1);
    const lanes = end.sides.map((s) => s.lane as { model: number; check: number; done: boolean });
    expect(lanes.map((l) => l.done)).toEqual([true, true]);
    expect(lanes[0].model + lanes[0].check).toBeCloseTo(1);
    expect(lanes[1].model + lanes[1].check).toBeCloseTo(JOB_SECONDS[1] / JOB_SECONDS[0]);
    expect(lanes.every((l) => l.check > l.model)).toBe(true);
    expect(end.sides.map((s) => s.number?.text)).toEqual(['289.7', '243.0']);
  });

  it('ends on what each model is for, with the job cleared away', () => {
    expect(buildFrame(35).advice).toBe(0);
    const last = buildFrame(42);
    expect([last.advice, last.ratio]).toEqual([1, 0]);
    expect(last.sides.map((s) => [s.lane, s.number, s.litAlpha])).toEqual([[null, null, SOFT_LIT_ALPHA], [null, null, SOFT_LIT_ALPHA]]);
    expect([buildFrame(38.3).finale, last.finale]).toEqual([expect.closeTo(0.0556, 3), 1]);
    expect(buildFrame(37.9).sides[0].alpha).toBeLessThan(0.5);
  });

  it('fades in and out, loops, and holds each scene still for reduced motion', () => {
    expect(buildFrame(0).fade).toBe(0);
    expect(buildFrame(5).fade).toBe(1);
    expect(buildFrame(LOOP_SECONDS - 0.01).fade).toBeLessThan(0.05);
    expect(buildFrame(LOOP_SECONDS + 5)).toEqual(buildFrame(5));
    for (const s of SCENES) {
      expect(settled(s.start)).toBe(s.end - SETTLED_BEFORE_END_SECONDS);
      const frame = buildFrame(settled(s.start));
      expect([frame.caption.id, frame.caption.alpha, frame.fade]).toEqual([s.id, 1, 1]);
    }
  });
});

describe('dense vs MoE page', () => {
  it('paints the whole loop without throwing, with the caption above the bar or on the stage', () => {
    (globalThis as unknown as { document: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => fakeContext(64, 64).ctx }) };
    const fake = fakeContext(1920, 1080);
    const view = fitView(1920, 1080, WIDE_CAMERA);
    for (let t = 0; t < LOOP_SECONDS; t += DRAW_STEP_SECONDS) drawFrame(fake.ctx, view, buildFrame(t), t > 10 ? 900 : undefined);
    expect(fake.calls()).toBeGreaterThan(1000);
  });

  it('offers the playback tools and names its source', async () => {
    const tools: Tool[] = [];
    (globalThis as unknown as { document: unknown }).document = { modelContext: { registerTool: (t: Tool) => tools.push(t), getTools: () => tools } };
    const playback = new Playback(SCENES, LOOP_SECONDS);
    const names = await registerTools(playbackTools(playback, DESCRIPTION));
    expect(names).toEqual(['describe', 'get_state', 'play', 'pause', 'seek_scene', 'set_speed']);
    const call = (name: string, input?: unknown) => tools.find((t) => t.name === name)!.execute(input);
    expect((await call('describe')).description).toContain(SOURCE_URL);
    expect(await call('seek_scene', { scene: 'use' })).toMatchObject({ ok: true, sceneId: 'use', scene: SCENES.length, loopSeconds: LOOP_SECONDS });
    expect((await call('seek_scene', { scene: 'maze' })).ok).toBe(false);
    expect(INFO.links).toEqual([[expect.any(String), SOURCE_URL]]);
    expect(explanation('dense-vs-moe')).toMatchObject({ slug: 'dense-vs-moe/', seconds: LOOP_SECONDS });
  });
});
