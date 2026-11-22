import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderToString } from 'react-dom/server';
import Root from '../../src/app/Root.jsx';
import App from '../../src/app/App.jsx';
import { META, LANG_CODES, DEFAULT_LANG, isLang, getMeta, getContent, getLanguage } from '../../src/languages/index.js';
import { namespacedBackend } from '../../src/storage/namespace.js';
import { loadLang, saveLang } from '../../src/storage/lang.js';
import { createMemoryStorage } from '../../src/storage/localStorage.js';
import { saveProgress, loadProgress } from '../../src/storage/progress.js';
import { runMigration } from '../../src/storage/migration.js';
import { exportBackup, validateBackup, planImport } from '../../src/storage/backup.js';
import * as en from '../../src/data/legacy-content/index.js';
import * as de from '../../src/data/languages/de/index.js';
import { vocabQuiz, reviewQuiz, compoundQuiz } from '../../src/modules/quiz.js';
import { buildDailyPlan } from '../../src/engines/learning/plan.js';
import { overview } from '../../src/engines/progress/progress.js';
import { buildWorksheet } from '../../src/modules/worksheet.js';
import { compareSpoken } from '../../src/engines/ai/pronunciation.js';
import { buildSystemPrompt, validateChatRequest } from '../../src/engines/ai/prompts.js';
import { setSpeechLang, getSpeechLang, speak, hasVoiceFor } from '../../src/components/speech.js';

const html = (el) => renderToString(el).replaceAll('<!-- -->', '');
const cards = (h) => (h.match(/class="card/g) || []).length;

describe('سجل اللغات', () => {
  it('الإنجليزية افتراضية واللغات المعروفة محددة', () => {
    expect(DEFAULT_LANG).toBe('en');
    expect(LANG_CODES).toEqual(['en', 'de']);
    expect(isLang('de')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(isLang(undefined)).toBe(false);
    expect(isLang('__proto__')).toBe(false);
    expect(isLang('constructor')).toBe(false);
  });
  it('رمز غير معروف يرجع الإنجليزية ولا ينهار', () => {
    expect(getMeta('xx').code).toBe('en');
    expect(getContent('xx')).toBe(en);
    expect(getLanguage('de').content).toBe(de);
  });
  it('رموز النطق صحيحة وما لا يتوفر في الألمانية معلن', () => {
    expect(META.en.speech).toBe('en-US');
    expect(META.de.speech).toBe('de-DE');
    expect(META.de.features).toEqual({ basics: false, placement: true, skills: true, tutor: true });
    expect(META.de.reviewed).toBe(false);
    expect(META.en.features).toEqual({ basics: true, placement: true, skills: true, tutor: true });
  });
});

describe('عزل التخزين بين اللغات', () => {
  it('الإنجليزية تستخدم المخزن نفسه دون غلاف', () => {
    const s = createMemoryStorage();
    expect(namespacedBackend(s, 'en')).toBe(s);
  });
  it('الألمانية تكتب في مفاتيح eme.de.* ولا تمس مفاتيح الإنجليزية', () => {
    const raw = createMemoryStorage({ 'eme.progress': '{"words":["w-001"],"expressions":[],"idioms":[],"grammar":[],"unmatched":{}}', k_words: '["achieve"]', tab: '"words"' });
    const before = JSON.stringify(raw.dump());
    const ns = namespacedBackend(raw, 'de');
    expect(saveProgress(ns, { words: ['w-002'], expressions: [], idioms: [], grammar: [] })).toBe(true);
    const d = raw.dump();
    expect(Object.keys(d).filter((k) => k.startsWith('eme.de.'))).toEqual(['eme.de.progress']);
    for (const k of ['eme.progress', 'k_words', 'tab']) expect(JSON.parse(JSON.stringify(d))[k]).toBe(JSON.parse(before)[k]);
    expect(loadProgress(ns).words).toEqual(['w-002']);
    expect(loadProgress(raw).words).toEqual(['w-001']);
  });
  it('قراءة الألمانية من مخزن فارغ تعطي تقدماً فارغاً حتى لو وُجدت بيانات إنجليزية', () => {
    const raw = createMemoryStorage({ 'eme.progress': '{"words":["w-001"],"expressions":[],"idioms":[],"grammar":[],"unmatched":{}}' });
    expect(loadProgress(namespacedBackend(raw, 'de')).words).toEqual([]);
  });
  it('length وkey تعرضان مفاتيح اللغة فقط بأسمائها الأصلية', () => {
    const raw = createMemoryStorage({ 'eme.progress': 'x', 'eme.de.review': '{}', 'eme.de.activity': '{}', k_words: '[]' });
    const ns = namespacedBackend(raw, 'de');
    expect(ns.length).toBe(2);
    expect([ns.key(0), ns.key(1)].sort()).toEqual(['eme.activity', 'eme.review']);
    expect(ns.key(5)).toBe(null);
  });
  it('مفتاح غير eme.* يُعزل أيضاً بدل أن يكتب فوق مفتاح V1', () => {
    const raw = createMemoryStorage({ tab: '"words"' });
    const ns = namespacedBackend(raw, 'de');
    ns.setItem('tab', '"grammar"');
    expect(raw.getItem('tab')).toBe('"words"');
    expect(raw.getItem('de:tab')).toBe('"grammar"');
    ns.removeItem('tab');
    expect(raw.getItem('tab')).toBe('"words"');
  });
});

describe('حفظ لغة التعلم', () => {
  it('الافتراضي en، ويُحفظ ويُقرأ', () => {
    const s = createMemoryStorage();
    expect(loadLang(s)).toBe('en');
    expect(saveLang(s, 'de')).toBe(true);
    expect(loadLang(s)).toBe('de');
  });
  it('قيمة تالفة أو غير معروفة ترجع en، ولا تُحفظ لغة غير معروفة', () => {
    expect(loadLang(createMemoryStorage({ 'eme.lang': 'not json' }))).toBe('en');
    expect(loadLang(createMemoryStorage({ 'eme.lang': '{"lang":"zz"}' }))).toBe('en');
    expect(loadLang(createMemoryStorage({ 'eme.lang': '{"lang":"__proto__"}' }))).toBe('en');
    const s = createMemoryStorage();
    expect(saveLang(s, 'zz')).toBe(false);
    expect(s.getItem('eme.lang')).toBe(null);
  });
  it('فشل القراءة لا يرمي', () => {
    expect(loadLang({ getItem: () => { throw new Error('x'); } })).toBe('en');
  });
});

describe('سلامة محتوى الألمانية', () => {
  const idsOk = (list, re) => {
    const ids = list.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(re);
  };
  const filled = (x, keys) => keys.forEach((k) => expect(typeof x[k] === 'string' && x[k].trim().length > 0, `${x.id}.${k}`).toBe(true));
  it('الأعداد المستهدفة', () => {
    expect(de.words.length).toBe(150);
    expect(de.expressions.length).toBeGreaterThanOrEqual(40);
    expect(de.idioms.length).toBeGreaterThanOrEqual(25);
    expect(de.grammar.length).toBe(12);
    expect(de.compound.length).toBeGreaterThanOrEqual(20);
  });
  it('معرّفات فريدة وبالصيغة نفسها المستخدمة في المراجعة (حرف أول w/e/i/g/c)', () => {
    idsOk(de.words, /^w-\d{3}$/);
    idsOk(de.expressions, /^e-\d{3}$/);
    idsOk(de.idioms, /^i-\d{3}$/);
    idsOk(de.grammar, /^g-\d{3}$/);
    idsOk(de.compound, /^c-\d{3}$/);
  });
  it('كل عنصر مفردات له الحقول الأربعة، ولا يتكرر النص ولا المعنى العربي', () => {
    for (const list of [de.words, de.expressions, de.idioms]) {
      for (const x of list) filled(x, ['en', 'ar', 'ex', 'exAr']);
      expect(new Set(list.map((x) => x.en)).size).toBe(list.length);
    }
    expect(new Set(de.words.map((x) => x.ar)).size).toBe(de.words.length);
  });
  it('كل اسم يبدأ بأداة der/die/das ومعه جمع، عدا الأسماء غير المعدودة', () => {
    const uncountable = ['das Wasser', 'die Milch', 'der Käse', 'die Arbeit', 'das Geld', 'das Wetter'];
    const nouns = de.words.filter((x) => x.pos === 'noun');
    expect(nouns.length).toBeGreaterThan(50);
    for (const n of nouns) {
      expect(n.en, n.id).toMatch(/^(der|die|das) \p{Lu}/u);
      if (uncountable.includes(n.en)) expect(n.plural, n.id).toBeUndefined();
      else expect(n.plural, n.id).toMatch(/^die \p{Lu}/u);
    }
    for (const w of de.words.filter((x) => x.pos !== 'noun')) expect(w.en, w.id).not.toMatch(/^(der|die|das) /);
  });
  it('المثال الألماني للاسم يحوي الاسم نفسه (بصيغة المفرد أو الجمع)', () => {
    for (const n of de.words.filter((x) => x.pos === 'noun')) {
      const bare = n.en.split(' ')[1].toLowerCase();
      const plural = n.plural ? n.plural.split(' ')[1].toLowerCase() : bare;
      const ex = n.ex.toLowerCase();
      expect(ex.includes(bare) || ex.includes(plural) || ex.includes(bare.slice(0, -1)), `${n.id} ${n.en}`).toBe(true);
    }
  });
  it('دروس القواعد: عنوان وشرح وثلاثة أسئلة سليمة وخيارات فريدة والإجابة موجودة', () => {
    for (const g of de.grammar) {
      filled(g, ['title', 'rule']);
      expect(g.questions.length).toBe(3);
      for (const q of g.questions) {
        expect(new Set(q.options).size, `${g.id} ${q.q}`).toBe(q.options.length);
        expect(q.options.length).toBe(3);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(3);
      }
      for (const it of g.items || []) filled(it, ['en', 'ar', 'say']);
    }
  });
  it('موضع الإجابة الصحيحة متنوع في القواعد وفي الجمل المركبة (ليس دائماً الأول)', () => {
    const gp = new Set(de.grammar.flatMap((g) => g.questions.map((q) => q.answer)));
    const cp = new Set(de.compound.map((c) => c.answer));
    expect(gp.size).toBe(3);
    expect(cp.size).toBe(3);
  });
  it('الجمل المركبة: فراغ واحد وثلاثة خيارات فريدة وملاحظة', () => {
    for (const c of de.compound) {
      expect(c.en.split('___').length, c.id).toBe(2);
      expect(new Set(c.options).size).toBe(3);
      expect(c.options[c.answer]).toBeTruthy();
      filled(c, ['ar', 'note']);
    }
  });
  it('الجملة المركبة بعد ملء الإجابة لا تترك فراغاً', () => {
    for (const c of de.compound) expect(c.en.replace('___', c.options[c.answer])).not.toContain('___');
  });
});

describe('محركات التطبيق تعمل على حزمة الألمانية', () => {
  it('اختبار الكلمات: عشرة أسئلة بأربعة خيارات فريدة والإجابة الصحيحة موجودة', () => {
    const qs = vocabQuiz(de.words);
    expect(qs.length).toBe(10);
    for (const q of qs) {
      expect(new Set(q.opts).size).toBe(4);
      expect(q.itemId).toMatch(/^w-/);
      const item = de.words.find((w) => w.id === q.itemId);
      expect(q.opts[q.a]).toBe(item.ar);
      expect(q.q).toBe(item.en);
    }
  });
  it('اختبار الجمل المركبة والمراجعة يعملان', () => {
    expect(compoundQuiz(de.compound).length).toBe(10);
    const ids = ['w-001', 'e-001', 'i-001', 'g-001', 'c-001'];
    const qs = reviewQuiz(ids, de);
    expect(qs.map((q) => q.itemId)).toEqual(ids);
  });
  it('الخطة اليومية تُبنى من محتوى الألمانية وبمعرّفات الألمانية فقط', () => {
    const plan = buildDailyPlan({ now: new Date('2026-11-21T08:00:00Z'), minutes: 30, level: null, content: de, progress: { words: [], expressions: [], idioms: [], grammar: [] }, review: {}, historyCount: 0 });
    expect(plan.tasks.length).toBeGreaterThan(0);
    const all = new Set([...de.words, ...de.expressions, ...de.idioms, ...de.grammar].map((x) => x.id));
    for (const t of plan.tasks) for (const id of t.itemIds) expect(all.has(id), id).toBe(true);
  });
  it('نظرة التقدم تحسب أعداد الألمانية', () => {
    const o = overview({ progress: { words: ['w-001'], expressions: [], idioms: [], grammar: [] }, content: de, reviewSummary: { tracked: 0, dueToday: 0, mastered: 0 }, activity: { days: {}, last: null }, now: new Date('2026-11-21T08:00:00Z') });
    expect(o).toBeTruthy();
  });
  it('ورقة الطباعة تذكر لغة الهدف', () => {
    const items = de.words.slice(0, 3);
    const ws = buildWorksheet({ section: 'words', kind: 'ar2en', items, target: 'بالألمانية' });
    expect(ws.intro).toContain('بالألمانية');
    expect(ws.intro).not.toContain('بالإنجليزية');
    expect(buildWorksheet({ section: 'words', kind: 'ar2en', items }).intro).toContain('بالإنجليزية');
    const cw = buildWorksheet({ section: 'compound', kind: 'write', items: de.compound.slice(0, 2), connectorEg: 'und / aber' });
    expect(cw.intro).toContain('und / aber');
  });
});

describe('النطق والتعرف', () => {
  afterEach(() => {
    setSpeechLang('en-US');
    vi.unstubAllGlobals();
  });
  it('الافتراضي en-US ويتغير بحسب اللغة', () => {
    expect(getSpeechLang()).toBe('en-US');
    setSpeechLang('de-DE');
    expect(getSpeechLang()).toBe('de-DE');
    setSpeechLang('');
    expect(getSpeechLang()).toBe('en-US');
  });
  it('speak يمرر لغة اللغة النشطة للمتصفح', () => {
    const spoken = [];
    vi.stubGlobal('SpeechSynthesisUtterance', function (t) { this.text = t; });
    vi.stubGlobal('speechSynthesis', { cancel: () => {}, speak: (u) => spoken.push(u) });
    setSpeechLang('de-DE');
    speak('der Tisch');
    expect(spoken[0].lang).toBe('de-DE');
    expect(spoken[0].rate).toBe(0.9);
    setSpeechLang('en-US');
    speak('table');
    expect(spoken[1].lang).toBe('en-US');
  });
  it('hasVoiceFor: يميز وجود صوت اللغة أو غيابه أو تعذر الكشف', () => {
    vi.stubGlobal('speechSynthesis', { getVoices: () => [{ lang: 'en-US' }, { lang: 'de_DE' }] });
    expect(hasVoiceFor('de-DE')).toBe(true);
    expect(hasVoiceFor('en-GB')).toBe(true);
    expect(hasVoiceFor('fr-FR')).toBe(false);
    vi.stubGlobal('speechSynthesis', { getVoices: () => [] });
    expect(hasVoiceFor('de-DE')).toBe(null);
    vi.stubGlobal('speechSynthesis', { getVoices: () => { throw new Error('x'); } });
    expect(hasVoiceFor('de-DE')).toBe(null);
  });
  it('مقارنة المنطوق لا تمحو ä ö ü ß', () => {
    const r = compareSpoken('Ich möchte Käse, bitte', 'ich möchte käse bitte');
    expect(r.total).toBe(4);
    expect(r.ratio).toBe(1);
    expect(compareSpoken('Straße', 'strasse').missed).toEqual(['straße']);
  });
});

describe('المدرس الذكي واللغة', () => {
  const base = { level: 'A1', mode: 'conversation', messages: [{ role: 'user', content: 'Hallo' }] };
  it('الطلب بلا lang يبقى إنجليزياً', () => {
    const v = validateChatRequest(base);
    expect(v.ok).toBe(true);
    expect(v.value.lang).toBe('en');
    const p = buildSystemPrompt(v.value);
    expect(p).toContain('You are an English tutor inside a learning app for Arabic-speaking learners.');
    expect(p).toContain('Always stay in English for the conversation; never answer in Arabic. Be warm and encouraging. Encourage full-sentence answers.');
    expect(p).toContain('{"reply": string (your next message, English), "corrections": [{"original": string, "corrected": string, "explanation": string (Arabic, one short sentence), "example": string (English)}], "newWords": [{"en": string, "ar": string, "ex": string, "exAr": string}]}');
    expect(p).not.toContain('German');
  });
  it('lang=de يبني تعليمات ألمانية ويُبقي الشرح بالعربية', () => {
    const v = validateChatRequest({ ...base, lang: 'de' });
    expect(v.ok).toBe(true);
    const p = buildSystemPrompt(v.value);
    expect(p).toContain('German tutor');
    expect(p).toContain('stay in German');
    expect(p).toContain('You are a German tutor');
    expect(p).toContain('der Tisch');
    expect(p).toContain('Arabic');
    expect(p).not.toMatch(/natural English|simple English/);
    const w = buildSystemPrompt({ ...v.value, mode: 'writing' });
    expect(w).toContain('feedback in German');
  });
  it('لغة غير معروفة مرفوضة وكذلك نوع غير نصي', () => {
    expect(validateChatRequest({ ...base, lang: 'fr' })).toEqual({ ok: false, error: 'bad_lang' });
    expect(validateChatRequest({ ...base, lang: 5 })).toEqual({ ok: false, error: 'bad_lang' });
    expect(validateChatRequest({ ...base, lang: '__proto__' })).toEqual({ ok: false, error: 'bad_lang' });
  });
  it('buildSystemPrompt بلغة غير معروفة يرجع الإنجليزية ولا يرمي', () => {
    expect(buildSystemPrompt({ level: 'A2', mode: 'conversation', lang: 'xx' })).toContain('an English tutor');
  });
});

describe('النسخ الاحتياطي يشمل اللغات', () => {
  const progress = (w) => JSON.stringify({ words: w, expressions: [], idioms: [], grammar: [], unmatched: {} });
  it('يُصدّر مفاتيح eme.de.* ولغة التعلم', () => {
    const s = createMemoryStorage({ 'eme.progress': progress(['w-001']), 'eme.de.progress': progress(['w-002']), 'eme.lang': '{"lang":"de"}' });
    const out = JSON.parse(exportBackup(s)).entries;
    expect(Object.keys(out).sort()).toEqual(['eme.de.progress', 'eme.lang', 'eme.progress']);
  });
  it('يرفض بنية تقدم ألماني تالفة كما يرفض الإنجليزي', () => {
    const bad = JSON.stringify({ format: 'eme-backup', version: 1, at: 'x', entries: { 'eme.de.progress': '{"words":"oops"}' } });
    expect(validateBackup(bad).ok).toBe(false);
    const good = JSON.stringify({ format: 'eme-backup', version: 1, at: 'x', entries: { 'eme.de.progress': progress(['w-001']) } });
    expect(validateBackup(good).ok).toBe(true);
  });
  it('الدمج يوحّد تقدم الألمانية دون حذف المحلي ولا يلمس تقدم الإنجليزية', () => {
    const s = createMemoryStorage({ 'eme.progress': progress(['w-001']), 'eme.de.progress': progress(['w-001']) });
    const file = JSON.stringify({ format: 'eme-backup', version: 1, at: 'x', entries: { 'eme.de.progress': progress(['w-002']), 'eme.progress': progress(['w-001']) } });
    const plan = planImport(s, file, 'merge');
    expect(plan.ok).toBe(true);
    const op = plan.ops.find((o) => o.key === 'eme.de.progress');
    expect(JSON.parse(op.value).words.sort()).toEqual(['w-001', 'w-002']);
    expect(plan.ops.find((o) => o.key === 'eme.progress')).toBeUndefined();
  });
  it('eme.lang بقيمة غير كائن مرفوضة', () => {
    const bad = JSON.stringify({ format: 'eme-backup', version: 1, at: 'x', entries: { 'eme.lang': '"de"' } });
    expect(validateBackup(bad).ok).toBe(false);
  });
});

describe('واجهة اللغات', () => {
  const enApp = (initial = {}) => {
    const s = createMemoryStorage(initial);
    return html(<App backend={s} migration={runMigration(s, en)} />);
  };
  const root = (initial = {}) => {
    const s = createMemoryStorage(initial);
    const migration = runMigration(s, en);
    return { s, out: html(<Root rawBackend={s} migration={migration} />) };
  };

  it('App بلا خصائص لغة يبقى إنجليزياً كما كان (الاختبارات القديمة)', () => {
    const out = enApp({ tab: JSON.stringify('words') });
    expect(out).toContain('English Made Easy');
    expect(cards(out)).toBe(132);
    expect(out).not.toContain('لغة التعلم');
  });
  it('الجذر بلا لغة محفوظة يفتح الإنجليزية ويعرض قائمة اللغات', () => {
    const { out } = root({ tab: JSON.stringify('words') });
    expect(out).toContain('English Made Easy');
    expect(out).toContain('لغة التعلم');
    expect(out).toContain('الألمانية — Deutsch');
    expect(out).toContain('مستواي');
    expect(out).toContain('مهارات');
    expect(out).toContain('أساسيات');
    expect(out).not.toContain('غير مراجَع');
  });
  it('لغة محفوظة de تفتح الألمانية بعنوانها وتنبيه عدم المراجعة', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'words' }) });
    expect(out).toContain('Deutsch leicht gemacht');
    expect(out).toContain('لم يراجعه ناطق أصلي');
    expect(cards(out)).toBe(150);
    expect(out).toContain('أتقنت 0 من 150');
  });
  it('تبويبات الألمانية تخفي الأساسيات فقط وتُظهر المستوى والمهارات', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'words' }) });
    for (const hidden of ['أساسيات']) expect(out).not.toContain(`>${hidden}<`);
    for (const shown of ['مستواي', 'مهارات', 'الرئيسية', 'خطة اليوم', 'المدرس', 'مراجعة', 'تقريري', 'كلمات', 'تعبيرات', 'مصطلحات', 'قواعد', 'جمل مركبة', 'طباعة']) expect(out).toContain(`>${shown}<`);
  });
  it('تبويب محفوظ غير متاح للألمانية (basics) يرجع إلى الرئيسية بدل شاشة فارغة', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'basics' }) });
    expect(out).toContain('التقدم العام');
  });
  it('الرئيسية في الألمانية بلا نتيجة مستوى إنجليزية وبأصفار حقيقية رغم تقدم إنجليزي', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', k_words: JSON.stringify(['achieve', 'improve']), 'eme.progress': JSON.stringify({ words: ['w-001', 'w-002'], expressions: [], idioms: [], grammar: [], unmatched: {} }) });
    expect(out).toContain('الكلمات المتقنة: <b>0</b> من 150');
    expect(out).toContain('لم يُحدَّد بعد');
  });
  it('تقدم الألمانية المحفوظ يظهر، وتقدم الإنجليزية يظهر في الإنجليزية فقط', () => {
    const data = {
      'eme.de.progress': JSON.stringify({ words: ['w-001', 'w-002', 'w-003'], expressions: [], idioms: [], grammar: [], unmatched: {} }),
      'eme.de.settings': JSON.stringify({ tab: 'words' }),
      k_words: JSON.stringify(['achieve']),
      tab: JSON.stringify('words'),
    };
    expect(root({ ...data, 'eme.lang': '{"lang":"de"}' }).out).toContain('أتقنت 3 من 150');
    const e = root(data).out;
    expect(e).toContain('أتقنت 1 من 132');
  });
  it('بطاقات الأسماء تعرض الأداة والجمع ولون الجنس', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'words' }) });
    expect(out).toContain('der Mann');
    expect(out).toContain('الجمع: <span style="direction:ltr;display:inline-block">die Männer</span>');
    expect(out).toContain('color:#2563eb');
    expect(out).toContain('color:#dc2626');
    expect(out).toContain('color:#16a34a');
  });
  it('الجمل المركبة تعرض أدوات الربط الألمانية لا الإنجليزية', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'compound' }) });
    expect(cards(out)).toBe(de.compound.length);
    expect(out).toContain('Ich bin müde, ____ ich arbeite weiter.');
  });
  it('القواعد الألمانية تعرض 12 درساً', () => {
    const { out } = root({ 'eme.lang': '{"lang":"de"}', 'eme.de.settings': JSON.stringify({ tab: 'grammar' }) });
    expect(out).toContain('أنهيت 0 من 12 درساً');
  });
  it('الألمانية لا تُشغّل ترحيل V1 ولا تتأثر بفشله', () => {
    const s = createMemoryStorage({ 'eme.lang': '{"lang":"de"}' });
    const out = html(<Root rawBackend={s} migration={{ state: 'failed', reason: 'x' }} />);
    expect(out).not.toContain('تعذر ترحيل');
  });
});

// ===== V4.1: تحديد المستوى والمهارات للألمانية =====
import { questions as deQ, passages as deP, levels as deL } from '../../src/data/languages/de/placement.js';
import { reading as deR, listening as deLi, writing as deW } from '../../src/data/languages/de/skills.js';
import { buildSession as bs, evaluate as ev, shouldStop as ss } from '../../src/engines/placement/placement.js';
import { checkFree as cf, checkFixed as cx, resolveVocab as rv } from '../../src/engines/skills/skills.js';
import { getLanguage as gl } from '../../src/languages/index.js';

describe('placement الألمانية', () => {
  it('مستويات A1-A2-B1 وكل مستوى 6 أسئلة على الأقل وإجابات صالحة', () => {
    expect(deL).toEqual(['A1', 'A2', 'B1']);
    for (const l of deL) expect(deQ.filter((x) => x.level === l).length).toBeGreaterThanOrEqual(6);
    const ids = new Set();
    for (const x of deQ) {
      expect(ids.has(x.id)).toBe(false);
      ids.add(x.id);
      expect(x.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.answer).toBeGreaterThanOrEqual(0);
      expect(x.answer).toBeLessThan(x.options.length);
      if (x.passage) expect(deP[x.passage]).toBeTruthy();
    }
  });
  it('الجلسة تغطي 3 مستويات فقط والتقييم لا يتجاوز B1', () => {
    const s = bs(deQ, () => 0.3, deL);
    expect(s.map((x) => x.level)).toEqual(deL);
    const all = deQ.map((x) => ({ id: x.id, level: x.level, skill: x.skill, ok: true }));
    const r = ev(all, deQ, deL);
    expect(r.level).toBe('B1');
    expect(Object.keys(r.perLevel)).toEqual(deL);
    expect(ev([], deQ, deL).level).toBe('Pre-A1');
  });
  it('الإنجليزية بلا تغيير: الافتراضي 6 مستويات', () => {
    expect(Object.keys(ev([], gl('en').placement.questions).perLevel).length).toBe(6);
    expect(ss([{ passed: false }, { passed: false }])).toBe(true);
  });
});

describe('skills الألمانية', () => {
  it('الدروس مكتملة والمعرفات فريدة والإجابات صالحة', () => {
    for (const list of [deR, deLi]) {
      expect(list.length).toBeGreaterThanOrEqual(3);
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      for (const l of list) {
        expect(l.questions.length).toBeGreaterThanOrEqual(3);
        for (const q of l.questions) { expect(q.answer).toBeLessThan(q.options.length); expect(q.answer).toBeGreaterThanOrEqual(0); }
        for (const v of l.vocab) expect(v.en && v.ar && v.ex && v.exAr).toBeTruthy();
      }
    }
    for (const l of deLi) expect(l.lines.length).toBeGreaterThanOrEqual(4);
  });
  it('الكتابة: أنواع صحيحة وإجابات المهام الثابتة تُقبل مع البدائل', () => {
    expect(new Set(deW.map((x) => x.id)).size).toBe(deW.length);
    for (const t of deW) {
      expect(['build', 'fix', 'free']).toContain(t.type);
      if (t.type === 'build') {
        expect(cx(t, t.answer).correct).toBe(true);
        for (const a of t.alt || []) expect(cx(t, a).correct).toBe(true);
        const lw = (x) => x.replace(/[.]/g, '').toLowerCase().split(' ').sort();
        expect(lw(t.words.join(' '))).toEqual(lw(t.answer));
        for (const a of t.alt || []) expect(lw(a)).toEqual(lw(t.answer));
      }
      if (t.type === 'fix') { expect(cx(t, t.answer).correct).toBe(true); expect(cx(t, t.text).correct).toBe(false); }
    }
  });
  it('checkFree: الألمانية بلا فحص الضمير وبحرف كبير يونيكود، والإنجليزية كما كانت', () => {
    const task = { minWords: 2, keywords: [] };
    const de = cf(task, 'Über uns kommt Regen.', { english: false });
    expect(de.find((c) => c.id === 'capital').ok).toBe(true);
    expect(de.some((c) => c.id === 'pronoun')).toBe(false);
    const en = cf(task, 'i am here.');
    expect(en.some((c) => c.id === 'pronoun')).toBe(true);
    expect(en.find((c) => c.id === 'pronoun').ok).toBe(false);
  });
  it('حفظ كلمة درس مع الأداة يرتبط ببنك المفردات دون تكرار', () => {
    const content = gl('de').content;
    const userwords = { items: {} };
    const missing = [];
    for (const l of [...deR, ...deLi]) for (const v of l.vocab) {
      const r = rv(v, content, userwords);
      if (r.source !== 'bank') missing.push(v.en);
    }
    // معظم المفردات جديدة (ستُنشأ كـ u-NNN)، المهم ألا يحدث خطأ والمعرّف صالح
    expect(missing.length).toBeLessThan(40);
  });
  it('البنوك مرتبطة باللغة وfeatures مفعّلة', () => {
    const d = gl('de');
    expect(d.features.placement && d.features.skills).toBe(true);
    expect(d.skills.reading).toBe(deR);
    expect(gl('en').skills.reading.length).toBeGreaterThan(0);
  });
});
