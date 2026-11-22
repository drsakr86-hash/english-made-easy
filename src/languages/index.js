import * as en from '../data/legacy-content/index.js';
import * as de from '../data/languages/de/index.js';
import * as enPlacement from '../data/placement/questions.js';
import { reading as enReading } from '../data/skills/reading.js';
import { listening as enListening } from '../data/skills/listening.js';
import { writing as enWriting } from '../data/skills/writing.js';
import * as dePlacement from '../data/languages/de/placement.js';
import * as deSkills from '../data/languages/de/skills.js';
import { getMeta, isLang, DEFAULT_LANG } from './registry.js';

export { META, LANG_CODES, DEFAULT_LANG, isLang, getMeta } from './registry.js';

// حقل en داخل عناصر أي حزمة يعني "نص اللغة الهدف" (اسم قديم من V1 حُفظ كي لا تتغير المعرّفات ومنطق الاختبارات).
const PACKS = { en, de };
export const getContent = (code) => PACKS[isLang(code) ? code : DEFAULT_LANG];
const BANKS = {
  en: {
    placement: { questions: enPlacement.questions, passages: enPlacement.passages, levels: enPlacement.LEVELS },
    skills: { reading: enReading, listening: enListening, writing: enWriting },
  },
  de: {
    placement: { questions: dePlacement.questions, passages: dePlacement.passages, levels: dePlacement.levels },
    skills: { reading: deSkills.reading, listening: deSkills.listening, writing: deSkills.writing },
  },
};
export const getLanguage = (code) => ({ ...getMeta(code), content: getContent(code), ...BANKS[isLang(code) ? code : DEFAULT_LANG] });
