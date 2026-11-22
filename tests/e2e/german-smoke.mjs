// اختبار متصفح حقيقي لتعدد اللغات (الألمانية). تشغيل: npm run build && npx vite preview --port 4173 --host 127.0.0.1
// ثم node tests/e2e/german-smoke.mjs (يحتاج playwright عالمياً وChrome). لا يحتاج خادم المدرس: طلباته تُعترض وتُرد محلياً.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { questions as DEQ } from '../../src/data/languages/de/placement.js';
import { writing as DEW } from '../../src/data/languages/de/skills.js';
const URL = 'http://127.0.0.1:4173/';
const results = [];
const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|net::ERR/.test(m.text())) errors.push(m.text()); });

await page.addInitScript(() => {
  if (!sessionStorage.getItem('seeded')) {
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('k_words', JSON.stringify(['achieve', 'improve']));
    localStorage.setItem('tab', JSON.stringify('words'));
  }
  window.__spoken = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__spoken.push([u.text, u.lang, u.rate]); }, getVoices() { return window.__voices || []; } } });
});

// طلبات المدرس تُعترض: نلتقط الحمولة ونرد رداً ألمانياً ثابتاً
const chatBodies = [];
await page.route('**/api/tutor/chat', async (route) => {
  chatBodies.push(JSON.parse(route.request().postData() || '{}'));
  await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ reply: 'Hallo! Wie heißt du?', corrections: [], newWords: [] }) });
});
await page.route('**/api/tutor/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }));

const ls = (k) => page.evaluate((key) => localStorage.getItem(key), k);
const cards = () => page.locator('.card').count();
const goLearn = async (label) => { await page.click('.tab:has-text("تعلّم")'); await page.click(`.subtab:has-text("${label}")`); };

await page.goto(URL, { waitUntil: 'load' });
await page.waitForSelector('.tabs');

// ---- الإنجليزية أولاً (بلا تغيير) ----
await goLearn('كلمات');
ok('الإنجليزية: 132 بطاقة والعنوان الأصلي', (await cards()) === 132 && (await page.locator('h1').innerText()) === 'English Made Easy');
const migAt = (await ls('eme.migration'));
const enProgress0 = await ls('eme.progress');

// ---- التبديل إلى الألمانية (بجهاز بلا صوت ألماني) ----
await page.evaluate(() => { window.__voices = [{ lang: 'en-US' }]; });
await page.selectOption('#lang-pick', 'de');
await page.waitForSelector('h1:has-text("Deutsch leicht gemacht")');
ok('حفظ لغة التعلم', (await ls('eme.lang')) === '{"lang":"de"}', await ls('eme.lang'));
ok('تنبيه غياب صوت ألماني على الجهاز', (await page.locator('#root').innerText()).includes('جهازك لا يحوي صوتاً لنطق الألمانية'));
ok('تنبيه عدم المراجعة البشرية ظاهر', (await page.locator('#root').innerText()).includes('لم يراجعه ناطق أصلي'));
ok('التبويبات: مستواي ومهارات متاحان في الألمانية', (await page.locator('.tab:has-text("مستواي")').count()) === 1 && (await page.locator('.tab:has-text("مهارات")').count()) === 1);
const dash = await page.locator('#root').innerText();
ok('الرئيسية الألمانية: أصفار حقيقية بلا تقدم الإنجليزية وبلا بطاقة المستوى', dash.includes('0') && dash.includes('مستواك التقديري') && /الكلمات المتقنة:\s*0\s*من\s*150/.test(dash), dash.slice(0, 160).replace(/\n/g, ' | '));
await goLearn('كلمات');
ok('الألمانية: 150 بطاقة', (await cards()) === 150, String(await cards()));
ok('لا تبويب أساسيات في الألمانية', (await page.locator('.subtab:has-text("أساسيات")').count()) === 0);
// ---- تحديد المستوى بالألمانية (A1-B1): نجيب كل شيء صحيحاً فنصل B1 ----
await page.click('.tab:has-text("مستواي")');
await page.click('button:has-text("ابدأ الاختبار")');
let answered = 0;
for (let n = 0; n < 40; n++) {
  const stemEl = page.locator('.card .en').first();
  if (!(await stemEl.count())) break;
  const stem = (await stemEl.innerText()).trim();
  const q = DEQ.find((x) => x.q === stem);
  if (!q) break;
  await page.locator('button.opt', { hasText: new RegExp('^' + q.options[q.answer].replace(/[.*+?^${}()|[\\]\\]/g, '\\$&') + '$') }).first().click();
  answered++;
}
ok('أجبنا كل أسئلة الألمانية (' + DEQ.length + ')', answered === DEQ.length, String(answered));
await page.waitForSelector('text=مستواك التقديري');
const pl = await page.locator('#root').innerText();
ok('نتيجة المستوى B1 وبلا مستويات إنجليزية (C1/C2)', pl.includes('B1') && !pl.includes('C1') && !pl.includes('C2') && !pl.includes('B2'));
const stored = JSON.parse((await ls('eme.de.placement')) || '{}');
ok('النتيجة مخزنة في eme.de.placement فقط', stored.results?.[0]?.level === 'B1' && (await ls('eme.placement')) === null, JSON.stringify(stored.results?.[0]?.level));

// ---- المهارات بالألمانية ----
await page.click('.tab:has-text("مهارات")');
ok('قراءة ألمانية: 6 دروس', (await page.locator('.card').count()) === 6 && (await page.locator('#root').innerText()).includes('Sich vorstellen'));
await page.click('.btn:has-text("استماع")');
ok('استماع ألماني: 4 دروس', (await page.locator('.card').count()) === 4 && (await page.locator('#root').innerText()).includes('Im Café'));
await page.click('.btn:has-text("كتابة")');
const t1 = DEW.find((x) => x.id === 't-001');
await page.locator('.card', { hasText: 'تكوين جملة' }).first().locator('button:has-text("افتح")').click();
for (const w of t1.answer.replace('.', '').split(' ')) await page.locator('button.chip:not([disabled])', { hasText: new RegExp('^' + w + '$') }).first().click();
await page.click('button:has-text("تحقق")');
ok('كتابة ألمانية: ترتيب الجملة يُقبل', (await page.locator('#root').innerText()).includes('صحيح ✅'));
await page.click('.btn:has-text("رجوع للمهام")');
const free = DEW.find((x) => x.id === 't-009');
await page.locator('.card', { hasText: 'كتابة فقرة' }).first().locator('button:has-text("افتح")').click();
await page.fill('textarea', 'Meine Familie ist klein. Ich habe einen Vater, eine Mutter und einen Bruder. Wir wohnen zusammen in Alexandria und essen jeden Abend gemeinsam. Am Wochenende besuchen wir unsere Großeltern.');
await page.click('button:has-text("فحص آلي")');
const chk = await page.locator('#root').innerText();
ok('فحص الكتابة الحرة بالألمانية: بلا فحص الضمير I، والكلمة المفتاح مقبولة', !chk.includes('الضمير I') && chk.includes('تستخدم كلمة: familie') && chk.includes('تبدأ بحرف كبير') && free.keywords.includes('familie'));
await page.click('button:has-text("احفظ كتابتي")');
ok('الكتابة محفوظة في eme.de.skills فقط', JSON.parse((await ls('eme.de.skills')) || '{}').submissions?.length === 1 && (await ls('eme.skills')) === null);
await page.click('.tab:has-text("الرئيسية")');
await page.click('.tab:has-text("تعلّم")');
const first = page.locator('.card').first();
ok('البطاقة الأولى: der Mann مع الجمع', (await first.innerText()).includes('der Mann') && (await first.innerText()).includes('die Männer'));
const gcol = await first.locator('.en').evaluate((el) => getComputedStyle(el).color);
ok('لون الجنس (مذكر أزرق)', gcol === 'rgb(37, 99, 235)', gcol);

// النطق بالألمانية
await first.locator('button[title="نطق"]').click();
const spoken = await page.evaluate(() => window.__spoken);
ok('النطق de-DE بسرعة 0.9', spoken.length === 1 && spoken[0][0] === 'der Mann' && spoken[0][1] === 'de-DE' && spoken[0][2] === 0.9, JSON.stringify(spoken));

// إتقان كلمة: يُكتب في مفاتيح الألمانية فقط
await first.locator('button[title="أتقنتها"]').click();
const deProg = JSON.parse(await ls('eme.de.progress'));
ok('التقدم في eme.de.progress', deProg.words.includes('w-001'), JSON.stringify(deProg.words));
ok('تقدم الإنجليزية لم يتغير', (await ls('eme.progress')) === enProgress0 && (await ls('k_words')) === JSON.stringify(['achieve', 'improve']));
ok('المراجعة: العنصر دخل eme.de.review', JSON.parse((await ls('eme.de.review')) || '{"items":{}}').items['w-001'] !== undefined);

// عند وجود صوت ألماني يختفي التنبيه (إعادة بناء الألمانية بعد تبديل اللغة)
await page.evaluate(() => { window.__voices = [{ lang: 'en-US' }, { lang: 'de-DE' }]; });
await page.selectOption('#lang-pick', 'en');
await page.waitForSelector('h1:has-text("English Made Easy")');
ok('الإنجليزية لا تعرض تنبيه الصوت أبداً', !(await page.locator('#root').innerText()).includes('جهازك لا يحوي صوتاً'));
await page.selectOption('#lang-pick', 'de');
await page.waitForSelector('h1:has-text("Deutsch leicht gemacht")');
ok('مع وجود صوت ألماني لا يظهر التنبيه', !(await page.locator('#root').innerText()).includes('جهازك لا يحوي صوتاً'));
await goLearn('كلمات');

// اختبار كلمات ألماني
await page.click('button:has-text("ابدأ اختباراً")');
for (let i = 0; i < 10; i++) {
  await page.locator('.opt').first().click();
  await page.locator('button.next').click();
}
const rev = JSON.parse(await ls('eme.de.review')).items;
ok('اختبار الكلمات: عشر إجابات سُجلت بمعرّفات ألمانية', Object.keys(rev).length >= 10 && Object.keys(rev).every((k) => /^w-\d{3}$/.test(k)), String(Object.keys(rev).length));
ok('لم تُكتب مراجعة في مفتاح الإنجليزية', (await ls('eme.review')) === null);

// قواعد وجمل مركبة
await goLearn('قواعد');
ok('قواعد: 12 درساً', (await page.locator('#root').innerText()).includes('أنهيت 0 من 12'));
await page.locator('.lesson .top').first().click();
ok('شرح الدرس الأول ظاهر', (await page.locator('.rule').first().innerText()).includes('der') );
await page.locator('.lesson .items button.ic').first().click();
await goLearn('جمل مركبة');
ok('جمل مركبة: 21 بطاقة', (await cards()) === 21, String(await cards()));
await page.click('button:has-text("أدوات الربط")');
ok('أدوات الربط الألمانية (weil/dass)', (await page.locator('.rule').first().innerText()).includes('weil') && !(await page.locator('.rule').first().innerText()).includes('although'));
await page.locator('.card.comp button.ic').first().click();
const sp2 = await page.evaluate(() => window.__spoken.at(-1));
ok('نطق الجملة المركبة كاملة بالألمانية', sp2[1] === 'de-DE' && !sp2[0].includes('___'), JSON.stringify(sp2));

// خطة اليوم
await page.click('.tab:has-text("خطة اليوم")');
await page.click('button:has-text("أنشئ خطة اليوم")');
const plans = JSON.parse(await ls('eme.de.plans')).days;
const plan = Object.values(plans)[0];
ok('الخطة تُحفظ في eme.de.plans ولا تُكتب في الإنجليزية', !!plan && plan.tasks.length >= 3 && (await ls('eme.plans')) === null, plan ? plan.tasks.map((t) => t.kind).join(',') : '');
const deIds = new Set(plan.tasks.flatMap((t) => t.itemIds));
ok('عناصر الخطة معرّفات ألمانية صالحة', [...deIds].every((id) => /^[weig]-\d{3}$/.test(id)));

// المدرس: الحمولة تحمل lang=de
await page.click('.tab:has-text("المدرس")');
await page.fill('input[placeholder="https://your-server.example"]', 'http://127.0.0.1:8787');
await page.click('button:has-text("حفظ العنوان")');
await page.click('button:has-text("ابدأ المحادثة")');
await page.fill('textarea', 'Hallo, ich heiße Omar.');
await page.click('button:has-text("إرسال")');
await page.waitForSelector('.msg:has-text("Wie heißt du?")');
ok('طلب المدرس يحمل lang=de ومستوى تحديد المستوى الألماني (B1)', chatBodies.length === 1 && chatBodies[0].lang === 'de' && chatBodies[0].level === 'B1', JSON.stringify({ lang: chatBodies[0]?.lang, level: chatBodies[0]?.level }));
ok('محادثات المدرس في مفتاح الألمانية فقط', JSON.parse((await ls('eme.de.tutor')) || '{"conversations":[]}').conversations.length === 1 && (await ls('eme.tutor')) === null);

// بقاء اللغة بعد إعادة التحميل
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('h1');
ok('اللغة تبقى ألمانية بعد إعادة التحميل', (await page.locator('h1').innerText()) === 'Deutsch leicht gemacht');
ok('الترحيل لم يُعد (eme.migration كما هو)', (await ls('eme.migration')) === migAt);

// 360px بلا فيض أفقي
for (const label of ['كلمات', 'قواعد', 'جمل مركبة', 'طباعة']) {
  await goLearn(label);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(`360px بلا فيض أفقي (ألماني: ${label})`, over <= 0, String(over));
}
await page.click('.tab:has-text("الرئيسية")');
ok('360px بلا فيض أفقي (ألماني: الرئيسية)', (await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);

// طباعة: ورقة ألمانية
await goLearn('طباعة');
ok('الطباعة: قائمة الكلمات الألمانية', (await page.locator('#root').innerText()).includes('der Mann') || (await page.locator('#root').innerText()).includes('بالألمانية'));

// نسخة احتياطية تشمل الألمانية
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=تصدير نسخة احتياطية')]);
const file = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
const entries = Object.keys(JSON.parse(file).entries);
ok('النسخة الاحتياطية تشمل eme.de.* وeme.lang', entries.includes('eme.de.progress') && entries.includes('eme.de.review') && entries.includes('eme.lang'), entries.join(','));
await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('eme.de.')) localStorage.removeItem(k); });
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('h1');
await page.setInputFiles('input[type=file]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(file) });
await page.click('.card button:has-text("دمج")'); // دمج (الأكثر أماناً): يعيد المفاتيح الغائبة محلياً
await page.waitForSelector('text=تم الدمج');
const restored = await ls('eme.de.progress');
ok('الاستعادة تعيد تقدم الألمانية', !!restored && JSON.parse(restored).words.includes('w-001'), String(restored));

// العودة إلى الإنجليزية: كل شيء كما كان
await page.reload({ waitUntil: 'load' });
await page.selectOption('#lang-pick', 'en');
await page.waitForSelector('h1:has-text("English Made Easy")');
await goLearn('كلمات');
ok('العودة للإنجليزية: 132 بطاقة وتقدمها كما هو (2)', (await cards()) === 132 && (await page.locator('.small').first().innerText()).includes('2'), await page.locator('.small').first().innerText());
ok('الإنجليزية: مفاتيح V1 والتقدم لم تُمسّ', (await ls('k_words')) === JSON.stringify(['achieve', 'improve']) && (await ls('eme.progress')) === enProgress0);
ok('الإنجليزية: النطق en-US', await (async () => { await page.locator('.card').first().locator('button[title="نطق"]').click(); return (await page.evaluate(() => window.__spoken.at(-1)))[1] === 'en-US'; })());
ok('التبويبات الإنجليزية الكاملة عادت', (await page.locator('.tab:has-text("مستواي")').count()) === 1 && (await page.locator('.tab:has-text("مهارات")').count()) === 1);

ok('لا أخطاء JS طوال الجلسة', errors.length === 0, errors.join(' | '));
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} ناجح`);
process.exit(failed.length ? 1 : 0);
