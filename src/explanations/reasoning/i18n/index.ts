import { pick } from '../../../shared/i18n';
import { da } from './da';
import { en, type Strings } from './en';
import { fa } from './fa';

export const LANGS = { en, da, fa } as const;
export const S: Strings = pick(LANGS);
