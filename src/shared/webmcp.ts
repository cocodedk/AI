// WebMCP: typed tools for an AI agent in the visitor's browser. Silent when the browser has no registry.
import { SPEEDS } from './constants/playback';
import type { Playback } from './playback';

type Input = Record<string, unknown>;
export interface Tool {
  name: string;
  title: string;
  description: string;
  inputSchema: Input;
  annotations?: Input;
  execute: (input: unknown) => Promise<Input>;
}

export const given = (input: unknown): Input => (input && typeof input === 'object' && !Array.isArray(input) ? (input as Input) : {});
export const refuse = (error: string, extra: Input = {}) => ({ ok: false, error, ...extra });
const READ_ONLY = { readOnlyHint: true };
const NO_INPUT = { type: 'object', properties: {} };

/** The tools every explanation has: describe, read the state, play, pause, jump to a scene, set the speed. */
export function playbackTools(playback: Playback, description: string): Tool[] {
  const ok = () => ({ ok: true, ...playback.state() });
  const sceneIds = playback.scenes.map((s) => s.id);
  return [
    {
      name: 'describe',
      title: 'Describe the page',
      description: 'What this page shows, its scenes in order, and the current playback state.',
      inputSchema: NO_INPUT,
      annotations: READ_ONLY,
      execute: async () => ({ ok: true, description, scenes: playback.scenes.map((s) => ({ ...s })), state: playback.state() }),
    },
    {
      name: 'get_state',
      title: 'Get playback state',
      description: `The current playback state: ${Object.keys(playback.state()).join(', ')}.`,
      inputSchema: NO_INPUT,
      annotations: READ_ONLY,
      execute: async () => ok(),
    },
    {
      name: 'play',
      title: 'Play',
      description: 'Start or resume the animation and return the new state.',
      inputSchema: NO_INPUT,
      execute: async () => (playback.setPlaying(true), ok()),
    },
    {
      name: 'pause',
      title: 'Pause',
      description: 'Pause the animation and return the new state.',
      inputSchema: NO_INPUT,
      execute: async () => (playback.setPlaying(false), ok()),
    },
    {
      name: 'seek_scene',
      title: 'Jump to a scene',
      description: 'Jump to the start of a scene by its id; an unknown id returns the list of ids.',
      inputSchema: { type: 'object', properties: { scene: { type: 'string', enum: sceneIds } }, required: ['scene'] },
      execute: async (input: unknown) => {
        const scene = playback.scenes.find((s) => s.id === given(input).scene);
        if (!scene) return refuse('Unknown scene.', { scenes: sceneIds });
        playback.seek(scene.start);
        return ok();
      },
    },
    {
      name: 'set_speed',
      title: 'Set speed',
      description: `Set the playback speed to one of ${SPEEDS.join(', ')}.`,
      inputSchema: { type: 'object', properties: { speed: { type: 'number', enum: [...SPEEDS] } }, required: ['speed'] },
      execute: async (input: unknown) => {
        const speed = SPEEDS.find((s) => s === given(input).speed);
        if (speed === undefined) return refuse('Unknown speed.', { speeds: [...SPEEDS] });
        playback.setSpeed(speed);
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
export async function registerTools(wanted: Tool[]): Promise<string[]> {
  const registry = (document as unknown as { modelContext?: Registry }).modelContext;
  if (!registry || typeof registry.registerTool !== 'function') return [];
  await Promise.all(wanted.map((tool) => Promise.resolve().then(() => registry.registerTool(tool)).catch(() => undefined)));
  const held = await Promise.resolve().then(() => registry.getTools?.()).catch(() => []);
  const names = wanted.map((t) => t.name);
  return (Array.isArray(held) ? held : []).map((t) => t?.name).filter((n) => names.includes(n));
}
