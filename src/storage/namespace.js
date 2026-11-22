// عزل بيانات كل لغة تعلّم. الإنجليزية تستخدم المخزن كما هو (مفاتيح V1/V2 لا تتغير إطلاقاً)،
// وكل لغة أخرى تكتب في مفاتيح eme.<code>.* فلا تتداخل بيانات اللغات ولا يلزم أي ترحيل.
import { DEFAULT_LANG } from '../languages/registry.js';

export const nsPrefix = (lang) => `eme.${lang}.`;

/** غلاف يضيف بادئة اللغة لمفاتيح eme.* ويعيد نفس واجهة Storage. للإنجليزية يرجع المخزن نفسه. */
export function namespacedBackend(backend, lang) {
  if (!lang || lang === DEFAULT_LANG) return backend;
  const prefix = nsPrefix(lang);
  const map = (k) => (k.startsWith('eme.') ? prefix + k.slice(4) : `${lang}:${k}`);
  const own = () => {
    const out = [];
    for (let i = 0; i < backend.length; i++) {
      const k = backend.key(i);
      if (k && k.startsWith(prefix)) out.push('eme.' + k.slice(prefix.length));
    }
    return out;
  };
  return {
    getItem: (k) => backend.getItem(map(k)),
    setItem: (k, v) => backend.setItem(map(k), v),
    removeItem: (k) => backend.removeItem(map(k)),
    get length() {
      return own().length;
    },
    key: (i) => own()[i] ?? null,
  };
}
