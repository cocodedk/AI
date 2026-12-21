import { afterEach, describe, expect, it } from 'vitest';
import { EXPLANATIONS } from '../src/catalogue';
import { homeTools } from '../src/home/tools';
import { COMMON, LANG_ROOTS } from '../src/shared/i18n';

/** The limits the github-setup rules set for what a search result shows. */
const TITLE_CHARS = [50, 60];
const DESCRIPTION_CHARS = [140, 160];
const SITE = 'https://ai.cocode.dk';

/** Every page's source, by its path from this folder. */
const FILES = import.meta.glob<string>(['../index.html', '../*/index.html', '../*/*/index.html', '!../dist/**', '!../node_modules/**'], { query: '?raw', import: 'default', eager: true });
const read = (path: string): string => FILES[`..${path}index.html`];
const homes = LANG_ROOTS.map((l) => ({ ...l, html: read(l.path) }));
const pages = LANG_ROOTS.flatMap((l) => ['', ...EXPLANATIONS.map((e) => e.slug)].map((slug) => ({ url: l.path + slug, home: l.path, html: read(l.path + slug) })));
const one = (html: string, pattern: RegExp): string => html.match(pattern)?.[1] ?? '';

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('every page', () => {
  it('has a title and a description of the right length, one h1 and its own address', () => {
    expect(pages).toHaveLength(LANG_ROOTS.length * (EXPLANATIONS.length + 1));
    for (const p of pages) {
      const title = one(p.html, /<title>(.*?)<\/title>/);
      const description = one(p.html, /name="description" content="([^"]*)"/);
      expect([p.url, title.length >= TITLE_CHARS[0] && title.length <= TITLE_CHARS[1]]).toEqual([p.url, true]);
      expect([p.url, description.length >= DESCRIPTION_CHARS[0] && description.length <= DESCRIPTION_CHARS[1]]).toEqual([p.url, true]);
      expect([p.url, p.html.match(/<h1/g)?.length]).toEqual([p.url, 1]);
      expect(p.html).toContain(`<link rel="canonical" href="${SITE}${p.url}" />`);
      expect(p.html).toContain(`property="og:url" content="${SITE}${p.url}"`);
      expect(p.html).not.toMatch(/—|–/);
    }
  });

  it('has a header with navigation; an explanation links back to its introduction', () => {
    for (const p of pages) {
      expect([p.url, /<header[\s>]/.test(p.html), /<nav[\s>]/.test(p.html), /<main>/.test(p.html), /<footer>/.test(p.html)]).toEqual([p.url, true, true, true, true]);
      expect(p.html).toContain(`<a${p.url === p.home ? ' class="brand"' : ''} href="${p.home}">`);
    }
  });
});

describe('introduction', () => {
  it('links to every explanation by its title, in each language', () => {
    for (const h of homes) {
      for (const e of EXPLANATIONS) {
        expect(h.html).toContain(`href="${h.path}${e.slug}"`);
        expect(h.html).toContain(`<h2>${COMMON[h.lang].titles[e.id]}</h2>`);
        expect(h.html).toContain(`src="/${e.slug}og.png"`);
      }
      for (const other of LANG_ROOTS) expect(h.html).toContain(`href="${other.path}" lang="${other.lang}"`);
    }
  });

  it('offers tools that describe the site and list the explanations', async () => {
    const [describeTool, list] = homeTools();
    expect(homeTools().map((t) => t.name)).toEqual(['describe', 'list_explanations']);
    expect(await describeTool.execute(undefined)).toMatchObject({ ok: true, languages: LANG_ROOTS.map((l) => ({ lang: l.lang, url: l.path })) });
    expect((await list.execute(undefined)).explanations).toEqual(EXPLANATIONS.map((e) => ({ id: e.id, title: COMMON.en.titles[e.id], url: `/${e.slug}`, seconds: e.seconds })));
  });
});
