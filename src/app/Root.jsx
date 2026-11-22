import { useState } from 'react';
import App from './App.jsx';
import { getLanguage, isLang } from '../languages/index.js';
import { namespacedBackend } from '../storage/namespace.js';
import { loadLang, saveLang } from '../storage/lang.js';
import { setSpeechLang } from '../components/speech.js';

// الجذر: يختار لغة التعلم ويعطي كل لغة مخزناً مفصولاً. تبديل اللغة يعيد بناء التطبيق من الصفر (key)،
// فلا تتسرب حالة لغة إلى أخرى. الترحيل من V1 يخص الإنجليزية فقط ويجري في main.jsx.
export default function Root({ rawBackend, migration }) {
  const [code, setCode] = useState(() => loadLang(rawBackend));
  const lang = getLanguage(code);
  setSpeechLang(lang.speech);
  const change = (next) => {
    if (!isLang(next) || next === code) return;
    // الفشل في حفظ اللغة لا يمنع التبديل في هذه الجلسة
    saveLang(rawBackend, next);
    setCode(next);
  };
  const isDefault = lang.code === 'en';
  return (
    <App
      key={lang.code}
      backend={namespacedBackend(rawBackend, lang.code)}
      rawBackend={rawBackend}
      lang={lang}
      migration={isDefault ? migration : { state: 'done', reason: '' }}
      onLang={change}
    />
  );
}
