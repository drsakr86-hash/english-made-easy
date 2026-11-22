import { getRaw, setRaw } from './localStorage.js';
import { KEYS } from './keys.js';
import { DEFAULT_LANG, isLang } from '../languages/registry.js';

/** لغة التعلم النشطة من المخزن الخام. أي قيمة غير معروفة أو تالفة ترجع الإنجليزية (لا تنهار الواجهة). */
export function loadLang(backend) {
  try {
    const v = JSON.parse(getRaw(backend, KEYS.lang) || '{}').lang;
    return isLang(v) ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export function saveLang(backend, lang) {
  if (!isLang(lang)) return false;
  return setRaw(backend, KEYS.lang, JSON.stringify({ lang }));
}
