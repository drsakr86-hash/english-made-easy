import * as en from '../data/legacy-content/index.js';
import * as de from '../data/languages/de/index.js';
import { getMeta, isLang, DEFAULT_LANG } from './registry.js';

export { META, LANG_CODES, DEFAULT_LANG, isLang, getMeta } from './registry.js';

// حقل en داخل عناصر أي حزمة يعني "نص اللغة الهدف" (اسم قديم من V1 حُفظ كي لا تتغير المعرّفات ومنطق الاختبارات).
const PACKS = { en, de };
export const getContent = (code) => PACKS[isLang(code) ? code : DEFAULT_LANG];
export const getLanguage = (code) => ({ ...getMeta(code), content: getContent(code) });
