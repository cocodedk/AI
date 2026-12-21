import { afterEach, describe, expect, it } from 'vitest';
import { SCENES } from '../src/explanations/reasoning/constants/timing';
import { Player } from '../src/explanations/reasoning/player';
import { registerTools } from '../src/explanations/reasoning/webmcp';

type Tool = { name: string; execute: (input?: unknown) => Promise<Record<string, unknown>> };

async function withRegistry() {
  const tools: Tool[] = [];
  (globalThis as unknown as { document: unknown }).document = {
    modelContext: { registerTool: (t: Tool) => tools.push(t), getTools: () => tools },
  };
  const player = new Player();
  const names = await registerTools(player);
  const call = (name: string, input?: unknown) => tools.find((t) => t.name === name)!.execute(input);
  return { player, names, call };
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('player', () => {
  it('advances only while playing, scaled by speed, and wraps', () => {
    const p = new Player();
    p.setSpeed(2);
    p.advance(1);
    expect(p.t).toBe(2);
    p.setPlaying(false);
    p.advance(1);
    expect(p.t).toBe(2);
    p.seek(-1);
    expect(p.t).toBe(89);
  });

  it('adds the user camera to the scene camera and resets it', () => {
    const p = new Player();
    const base = p.frame().camera;
    p.panBy(10, -5);
    p.zoomBy(100);
    expect(p.frame().camera.x).toBe(base.x + 10);
    expect(p.state().cameraMoved).toBe(true);
    p.resetCamera();
    expect(p.frame().camera).toEqual(base);
  });

  it('steps, restarts and notifies listeners', () => {
    const p = new Player();
    let changes = 0;
    p.onChange(() => changes++);
    p.step(1);
    expect(p.t).toBe(SCENES[1].start);
    p.setPlaying(false);
    p.restart();
    expect([p.t, p.playing]).toEqual([0, true]);
    p.setLabels(false);
    expect(changes).toBeGreaterThan(3);
  });
});

describe('WebMCP tools', () => {
  it('registers every tool and stays silent without a registry', async () => {
    const { names } = await withRegistry();
    expect(names).toEqual(['describe', 'get_state', 'play', 'pause', 'seek_scene', 'set_speed', 'set_difficulty', 'set_labels']);
    (globalThis as unknown as { document: unknown }).document = {};
    expect(await registerTools(new Player())).toEqual([]);
  });

  it('drives the player and refuses bad input with an answer', async () => {
    const { player, call } = await withRegistry();
    expect((await call('describe')).ok).toBe(true);
    expect((await call('pause')).playing).toBe(false);
    expect((await call('play')).playing).toBe(true);
    expect((await call('seek_scene', { scene: 'answer' })).sceneId).toBe('answer');
    expect((await call('set_speed', { speed: 0.5 })).speed).toBe(0.5);
    expect((await call('set_difficulty', { difficulty: 'complex' })).difficulty).toBe('complex');
    expect((await call('set_labels', { visible: false })).labels).toBe(false);
    expect((await call('get_state')).labels).toBe(false);
    expect(player.run.difficulty).toBe('complex');
    for (const [name, input] of [['seek_scene', { scene: 'x' }], ['set_speed', { speed: 3 }], ['set_difficulty', null], ['set_labels', { visible: 'yes' }]] as const)
      expect((await call(name, input)).ok).toBe(false);
  });
});
