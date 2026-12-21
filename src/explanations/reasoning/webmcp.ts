// WebMCP: typed tools for an AI agent in the visitor's browser. Silent when the browser has no registry.
import { DIFFICULTIES, type Difficulty } from './constants/sim';
import { SCENES, SPEEDS } from './constants/timing';
import type { Player } from './player';

type Input = Record<string, unknown>;
const given = (input: unknown): Input => (input && typeof input === 'object' && !Array.isArray(input) ? (input as Input) : {});
const refuse = (error: string, extra: Input = {}) => ({ ok: false, error, ...extra });
const READ_ONLY = { readOnlyHint: true };
const SCENE_IDS = SCENES.map((s) => s.id);

const DESCRIPTION =
  'A 90-second looping animation. Two identical networks solve the same maze: the left writes its reasoning as tokens (chain of thought), ' +
  'the right feeds its hidden state straight back in (latent reasoning, Coconut style). Eight scenes: ' + SCENE_IDS.join(', ') + '. The run is simulated.';

function tools(player: Player) {
  const ok = () => ({ ok: true, ...player.state() });
  return [
    {
      name: 'describe',
      title: 'Describe the page',
      description: 'What this page shows, its scenes in order, and the current playback state.',
      inputSchema: { type: 'object', properties: {} },
      annotations: READ_ONLY,
      execute: async () => ({ ok: true, description: DESCRIPTION, scenes: SCENES.map((s) => ({ ...s })), state: player.state() }),
    },
    {
      name: 'get_state',
      title: 'Get playback state',
      description: 'The current time, scene, play state, speed, labels and maze difficulty.',
      inputSchema: { type: 'object', properties: {} },
      annotations: READ_ONLY,
      execute: async () => ok(),
    },
    {
      name: 'play',
      title: 'Play',
      description: 'Start or resume the animation and return the new state.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => (player.setPlaying(true), ok()),
    },
    {
      name: 'pause',
      title: 'Pause',
      description: 'Pause the animation and return the new state.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => (player.setPlaying(false), ok()),
    },
    {
      name: 'seek_scene',
      title: 'Jump to a scene',
      description: 'Jump to the start of a scene by its id; an unknown id returns the list of ids.',
      inputSchema: { type: 'object', properties: { scene: { type: 'string', enum: SCENE_IDS } }, required: ['scene'] },
      execute: async (input: unknown) => {
        const scene = SCENES.find((s) => s.id === given(input).scene);
        if (!scene) return refuse('Unknown scene.', { scenes: SCENE_IDS });
        player.seek(scene.start);
        return ok();
      },
    },
    {
      name: 'set_speed',
      title: 'Set speed',
      description: 'Set the playback speed to one of 0.25, 0.5, 1 or 2.',
      inputSchema: { type: 'object', properties: { speed: { type: 'number', enum: [...SPEEDS] } }, required: ['speed'] },
      execute: async (input: unknown) => {
        const speed = SPEEDS.find((s) => s === given(input).speed);
        if (speed === undefined) return refuse('Unknown speed.', { speeds: [...SPEEDS] });
        player.setSpeed(speed);
        return ok();
      },
    },
    {
      name: 'set_difficulty',
      title: 'Set maze difficulty',
      description: 'Run both networks on a simple, medium or complex maze and return the new token count.',
      inputSchema: { type: 'object', properties: { difficulty: { type: 'string', enum: [...DIFFICULTIES] } }, required: ['difficulty'] },
      execute: async (input: unknown) => {
        const d = DIFFICULTIES.find((x) => x === given(input).difficulty) as Difficulty | undefined;
        if (!d) return refuse('Unknown difficulty.', { difficulties: [...DIFFICULTIES] });
        player.setDifficulty(d);
        return ok();
      },
    },
    {
      name: 'set_labels',
      title: 'Show or hide labels',
      description: 'Show (true) or hide (false) the text labels on the animation.',
      inputSchema: { type: 'object', properties: { visible: { type: 'boolean' } }, required: ['visible'] },
      execute: async (input: unknown) => {
        const visible = given(input).visible;
        if (typeof visible !== 'boolean') return refuse('visible must be true or false.');
        player.setLabels(visible);
        return ok();
      },
    },
  ];
}

interface Registry {
  registerTool: (tool: unknown) => unknown;
  getTools?: () => unknown;
}

/** Registers the tools and resolves to the names the browser holds; never rejects. */
export async function registerTools(player: Player): Promise<string[]> {
  const registry = (document as unknown as { modelContext?: Registry }).modelContext;
  if (!registry || typeof registry.registerTool !== 'function') return [];
  const wanted = tools(player);
  await Promise.all(wanted.map((tool) => Promise.resolve().then(() => registry.registerTool(tool)).catch(() => undefined)));
  const held = await Promise.resolve().then(() => registry.getTools?.()).catch(() => []);
  const names = wanted.map((t) => t.name);
  return (Array.isArray(held) ? held : []).map((t) => t?.name).filter((n) => names.includes(n));
}
