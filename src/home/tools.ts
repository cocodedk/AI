import { EXPLANATIONS } from '../catalogue';
import { C, LANG, LANG_ROOTS } from '../shared/i18n';
import type { Tool } from '../shared/webmcp';

const READ_ONLY = { readOnlyHint: true };
const NO_INPUT = { type: 'object', properties: {} };

/** Every explanation as the introduction page lists it, in the page's language. */
function explanations() {
  const root = LANG_ROOTS.find((l) => l.lang === LANG)!.path;
  return EXPLANATIONS.map((e) => ({ id: e.id, title: C.titles[e.id], url: root + e.slug, seconds: e.seconds }));
}

/** The introduction page's tools: what the site is, and the explanations it leads to. */
export function homeTools(): Tool[] {
  return [
    {
      name: 'describe',
      title: 'Describe the page',
      description: 'What this site is and what this page holds.',
      inputSchema: NO_INPUT,
      annotations: READ_ONLY,
      execute: async () => ({
        ok: true,
        description: `The introduction to a site of short looping animations that explain how AI language models work. It lists ${EXPLANATIONS.length} explanations; each has its own page with playback tools. Use list_explanations for their addresses.`,
        languages: LANG_ROOTS.map((l) => ({ lang: l.lang, url: l.path })),
      }),
    },
    {
      name: 'list_explanations',
      title: 'List the explanations',
      description: 'Every explanation on the site: its id, title, address and length in seconds.',
      inputSchema: NO_INPUT,
      annotations: READ_ONLY,
      execute: async () => ({ ok: true, explanations: explanations() }),
    },
  ];
}
