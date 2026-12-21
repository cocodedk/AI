import type { InfoContent } from '../../shared/ui/info';
import { FOLLOW_UP_URL, PAPER_URL, WRITE_UP_URL } from './constants/facts';
import { LOOP_SECONDS, SCENES } from './constants/timing';
import { S } from './i18n';

const SOURCES = [PAPER_URL, WRITE_UP_URL, FOLLOW_UP_URL] as const;

/** What the WebMCP describe tool says about this page. */
export const DESCRIPTION =
  `A ${LOOP_SECONDS}-second looping animation that explains abliteration: removing one direction from a language model's inner activity so that it stops refusing requests. ` +
  `Dots stand for requests inside the model; harmful and harmless requests form two groups, and the step between them is the refusal direction. ` +
  `It shows the direction removed, added and made permanent, and what that means. It explains the idea and is not a guide to doing it. ` +
  `${SCENES.length} scenes: ${SCENES.map((s) => s.id).join(', ')}. Sources: ${SOURCES.join(', ')}`;

/** The info panel: the plain-language sections, the sources and the note on what the drawing is. */
export const INFO: InfoContent = { title: S.info.title, sections: S.info.sections, links: S.info.sources.map((name, i) => [name, SOURCES[i]] as const), note: S.info.note };
