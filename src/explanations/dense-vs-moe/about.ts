import type { InfoContent } from '../../shared/ui/info';
import { ACTIVE_EXPERTS, EXPERTS, SOURCE_URL } from './constants/facts';
import { LOOP_SECONDS, SCENES } from './constants/timing';
import { S } from './i18n';

/** What the WebMCP describe tool says about this page. */
export const DESCRIPTION =
  `A ${LOOP_SECONDS}-second looping animation that compares two kinds of language model on the same job: a dense model, which uses all of its parts for every token, ` +
  `and a mixture-of-experts (MoE) model, which picks ${ACTIVE_EXPERTS} of ${EXPERTS} experts. It shows memory, reading speed, writing speed, the time for the whole job and what each model is for. ` +
  `${SCENES.length} scenes: ${SCENES.map((s) => s.id).join(', ')}. The numbers are from one published test: ${SOURCE_URL}`;

/** The info panel: the plain-language sections, the source and the note on where the numbers come from. */
export const INFO: InfoContent = { ...S.info, links: [[S.info.source, SOURCE_URL]] };
