import { given, playbackTools, refuse, registerTools as register, type Tool } from '../../shared/webmcp';
import { DIFFICULTIES, type Difficulty } from './constants/sim';
import { LOOP_SECONDS, SCENES } from './constants/timing';
import type { Player } from './player';

const DESCRIPTION =
  `A ${LOOP_SECONDS}-second looping animation. Two identical networks solve the same maze: the left writes its reasoning as tokens (chain of thought), ` +
  `the right feeds its hidden state straight back in (latent reasoning, Coconut style). ${SCENES.length} scenes: ${SCENES.map((s) => s.id).join(', ')}. The run is simulated.`;

function ownTools(player: Player): Tool[] {
  const ok = () => ({ ok: true, ...player.state() });
  return [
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

/** Registers this animation's tools and resolves to the names the browser holds. */
export function registerTools(player: Player): Promise<string[]> {
  const shared = playbackTools(player, DESCRIPTION);
  return register([...shared, ...ownTools(player)]);
}
