import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/explanations/reasoning/constants/timing';
import { LANGS } from '../src/explanations/reasoning/i18n';

/** Every key path in a strings object, with array lengths, so a missing or extra text shows up by name. */
function shape(v: unknown, at = ''): string[] {
  if (Array.isArray(v)) return [`${at}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${at}[${i}]`))];
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => shape(x, `${at}.${k}`));
  return [at];
}

describe('languages', () => {
  it('gives Danish and Persian every text English has', () => {
    const en = shape(LANGS.en);
    expect(shape(LANGS.da)).toEqual(en);
    expect(shape(LANGS.fa)).toEqual(en);
  });

  it('has a hint and a name for every scene, and no empty text', () => {
    for (const s of Object.values(LANGS)) {
      expect(Object.keys(s.hints)).toEqual(SCENES.map((x) => x.id));
      expect(Object.keys(s.scenes)).toEqual(SCENES.map((x) => x.id));
      expect(JSON.stringify(s)).not.toMatch(/""/);
    }
  });
});
