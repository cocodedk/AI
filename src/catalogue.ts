import { LOOP_SECONDS as ABLITERATION_SECONDS } from './explanations/abliteration/constants/timing';
import { LOOP_SECONDS as MOE_SECONDS } from './explanations/dense-vs-moe/constants/timing';
import { LOOP_SECONDS as REASONING_SECONDS } from './explanations/reasoning/constants/timing';
import type { Common } from './shared/i18n/en';

export type ExplanationId = keyof Common['titles'];

/** Every explanation on the site: its address under a language root, and its length. */
export const EXPLANATIONS: readonly { id: ExplanationId; slug: string; seconds: number }[] = [
  { id: 'reasoning', slug: 'reasoning/', seconds: REASONING_SECONDS },
  { id: 'dense-vs-moe', slug: 'dense-vs-moe/', seconds: MOE_SECONDS },
  { id: 'abliteration', slug: 'abliteration/', seconds: ABLITERATION_SECONDS },
];

export function explanation(id: ExplanationId) {
  return EXPLANATIONS.find((e) => e.id === id)!;
}
