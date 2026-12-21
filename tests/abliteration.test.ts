import { afterEach, describe, expect, it } from 'vitest';
import { explanation } from '../src/catalogue';
import { DESCRIPTION, INFO } from '../src/explanations/abliteration/about';
import { pointAt, refuses, STEP, STEP_LENGTH } from '../src/explanations/abliteration/cloud';
import { FOLLOW_UP_URL, HARMFUL, HARMLESS, PAPER_URL, POINTS_PER_GROUP, WRITE_UP_URL } from '../src/explanations/abliteration/constants/facts';
import { LOOP_SECONDS, PROBES, SCENES, SETTLED_BEFORE_END_SECONDS } from '../src/explanations/abliteration/constants/timing';
import { drawFrame } from '../src/explanations/abliteration/draw/scene';
import { buildFrame, settled } from '../src/explanations/abliteration/frame';
import { Playback } from '../src/shared/playback';
import { fitView, WIDE_CAMERA } from '../src/shared/view';
import { playbackTools, registerTools, type Tool } from '../src/shared/webmcp';
import { fakeContext } from './fakeContext';

const DRAW_STEP_SECONDS = 0.25;
const ALL = [...Array(POINTS_PER_GROUP).keys()];
const count = (group: number, removed: number, added: number): number => ALL.filter((i) => refuses(group, i, removed, added)).length;

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('abliteration dots', () => {
  it('refuses harmful requests and answers harmless ones while the direction is there', () => {
    expect(count(HARMFUL, 0, 0)).toBeGreaterThan(POINTS_PER_GROUP * 0.95);
    expect(count(HARMLESS, 0, 0)).toBeLessThan(POINTS_PER_GROUP * 0.05);
  });

  it('refuses nothing once the direction is removed, and puts both groups on one line', () => {
    expect(count(HARMFUL, 1, 0) + count(HARMLESS, 1, 0)).toBe(0);
    const [ax, ay] = pointAt(HARMLESS, 0, 1, 0);
    for (const group of [HARMLESS, HARMFUL]) {
      for (const i of ALL) {
        const [x, y] = pointAt(group, i, 1, 0);
        // On the line: no part of the step between the two groups is left.
        expect(Math.abs((x - ax) * STEP[0] + (y - ay) * STEP[1])).toBeLessThan(1e-6);
      }
    }
  });

  it('refuses harmless requests when the direction is added, moving them by the whole step', () => {
    expect(count(HARMLESS, 0, 1)).toBeGreaterThan(POINTS_PER_GROUP * 0.95);
    const [x0, y0] = pointAt(HARMLESS, 4, 0, 0);
    const [x1, y1] = pointAt(HARMLESS, 4, 0, 1);
    expect(Math.hypot(x1 - x0, y1 - y0)).toBeCloseTo(STEP_LENGTH);
    expect(pointAt(HARMFUL, 4, 0, 1)).toEqual(pointAt(HARMFUL, 4, 0, 0));
  });
});

describe('abliteration frame', () => {
  it('gives the reply the story needs for each request', () => {
    const replies = PROBES.map((p) => buildFrame((p.from + p.to) / 2).probe!.refuses);
    expect(replies).toEqual([true, false, false, true, false, false, false]);
    expect(buildFrame(2).probe).toBeNull();
  });

  it('removes, restores, adds and removes again', () => {
    expect(buildFrame(10)).toMatchObject({ removed: 0, added: 0, arrow: 1, shown: [1, 1], panel: 0 });
    expect(buildFrame(23)).toMatchObject({ removed: 1, added: 0 });
    expect(buildFrame(29)).toMatchObject({ removed: 0, added: 1 });
    expect(buildFrame(36)).toMatchObject({ removed: 1, added: 0, meaning: 0, dim: 1, panel: 1 });
    expect(buildFrame(41)).toMatchObject({ meaning: 1, dim: 0, panel: 0 });
  });

  it('fades in and out, loops, and holds each scene still for reduced motion', () => {
    expect(buildFrame(0).fade).toBe(0);
    expect(buildFrame(5).fade).toBe(1);
    expect(buildFrame(LOOP_SECONDS)).toEqual(buildFrame(0));
    for (const s of SCENES) expect(settled(s.start)).toBe(s.end - SETTLED_BEFORE_END_SECONDS);
    expect(buildFrame(settled(40)).fade).toBe(1);
    // Every scene that sends a request shows its reply when it is held still.
    for (const id of ['refuse', 'remove', 'add', 'permanent']) expect(buildFrame(settled(SCENES.find((x) => x.id === id)!.start)).probe?.reply).toBe(1);
  });
});

describe('abliteration page', () => {
  it('paints the whole loop without throwing, with the caption above the bar or on the stage', () => {
    (globalThis as unknown as { document: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => fakeContext(64, 64).ctx }) };
    const fake = fakeContext(1920, 1080);
    const view = fitView(1920, 1080, WIDE_CAMERA);
    for (let t = 0; t < LOOP_SECONDS; t += DRAW_STEP_SECONDS) drawFrame(fake.ctx, view, buildFrame(t), t > 10 ? 900 : undefined);
    expect(fake.calls()).toBeGreaterThan(1000);
  });

  it('offers the playback tools and names its sources', async () => {
    const tools: Tool[] = [];
    (globalThis as unknown as { document: unknown }).document = { modelContext: { registerTool: (t: Tool) => tools.push(t), getTools: () => tools } };
    const playback = new Playback(SCENES, LOOP_SECONDS);
    const names = await registerTools(playbackTools(playback, DESCRIPTION));
    expect(names).toEqual(['describe', 'get_state', 'play', 'pause', 'seek_scene', 'set_speed']);
    const call = (name: string, input?: unknown) => tools.find((t) => t.name === name)!.execute(input);
    for (const url of [PAPER_URL, WRITE_UP_URL, FOLLOW_UP_URL]) expect((await call('describe')).description).toContain(url);
    expect(await call('seek_scene', { scene: 'meaning' })).toMatchObject({ ok: true, sceneId: 'meaning', scene: SCENES.length, loopSeconds: LOOP_SECONDS });
    expect(INFO.links.map((l) => l[1])).toEqual([PAPER_URL, WRITE_UP_URL, FOLLOW_UP_URL]);
    expect(explanation('abliteration')).toMatchObject({ slug: 'abliteration/', seconds: LOOP_SECONDS });
  });
});
