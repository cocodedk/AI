import { describe, expect, it } from 'vitest';
import { EXPLANATIONS } from '../src/catalogue';
import { SCENES as ABL_SCENES } from '../src/explanations/abliteration/constants/timing';
import { LANGS as ABL } from '../src/explanations/abliteration/i18n';
import { SCENES as MOE_SCENES } from '../src/explanations/dense-vs-moe/constants/timing';
import { LANGS as MOE } from '../src/explanations/dense-vs-moe/i18n';
import { SCENES } from '../src/explanations/reasoning/constants/timing';
import { LANGS } from '../src/explanations/reasoning/i18n';
import { COMMON } from '../src/shared/i18n';

/** Every key path in a strings object, with array lengths, so a missing or extra text shows up by name. */
function shape(v: unknown, at = ''): string[] {
  if (Array.isArray(v)) return [`${at}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${at}[${i}]`))];
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => shape(x, `${at}.${k}`));
  return [at];
}

describe('languages', () => {
  it('gives Danish and Persian every text English has, with no empty text', () => {
    for (const texts of [LANGS, MOE, ABL, COMMON]) {
      const en = shape(texts.en);
      expect(shape(texts.da)).toEqual(en);
      expect(shape(texts.fa)).toEqual(en);
      expect(JSON.stringify(texts)).not.toMatch(/""/);
    }
  });

  it('has a hint and a name for every scene', () => {
    for (const s of Object.values(LANGS)) {
      expect(Object.keys(s.hints)).toEqual(SCENES.map((x) => x.id));
      expect(Object.keys(s.scenes)).toEqual(SCENES.map((x) => x.id));
    }
    for (const [texts, scenes] of [[MOE, MOE_SCENES], [ABL, ABL_SCENES]] as const) {
      for (const s of Object.values(texts)) {
        expect(Object.keys(s.captions)).toEqual(scenes.map((x) => x.id));
        expect(Object.keys(s.scenes)).toEqual(scenes.map((x) => x.id));
      }
    }
  });

  it('has a title for every explanation in the catalogue', () => {
    for (const s of Object.values(COMMON)) expect(Object.keys(s.titles)).toEqual(EXPLANATIONS.map((e) => e.id));
  });
});
