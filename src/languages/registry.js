// سجل لغات التعلم (بيانات وصفية فقط، بلا محتوى). المحتوى في ./index.js حتى لا تستورد وحدات التخزين المحتوى كله.
export const DEFAULT_LANG = 'en';

/**
 * features: ما يتوفر في اللغة. ما لا يتوفر يُخفى من التبويبات بدل عرض شاشة فارغة.
 * speech: رمز النطق والتعرف على الكلام. dir: اتجاه نص اللغة الهدف داخل البطاقات.
 */
export const META = {
  en: {
    code: 'en',
    label: 'الإنجليزية',
    native: 'English',
    title: 'English Made Easy',
    speech: 'en-US',
    dir: 'ltr',
    target: 'بالإنجليزية',
    connectorEg: 'and / but / so / because / or ...',
    features: { basics: true, placement: true, skills: true, tutor: true },
    reviewed: true,
  },
  de: {
    code: 'de',
    label: 'الألمانية',
    native: 'Deutsch',
    title: 'Deutsch leicht gemacht',
    speech: 'de-DE',
    dir: 'ltr',
    target: 'بالألمانية',
    connectorEg: 'und / aber / weil / dass / oder ...',
    connectors:
      'und: إضافة · aber: تناقض · denn: سبب (بترتيب عادي) · weil: سبب (الفعل في النهاية) · dass: أن (الفعل في النهاية) · oder: اختيار · obwohl: رغم أن · deshalb / deswegen: لذلك (الفعل بعدها مباشرة) · wenn: عندما / إذا · als: عندما (ماضٍ) · damit: كي · ob: إن كان',
    features: { basics: false, placement: false, skills: false, tutor: true },
    reviewed: false, // محتوى أُعدّ بالذكاء الاصطناعي ولم يراجعه ناطق أصلي (يظهر تنبيه للمتعلم)
  },
};

export const LANG_CODES = Object.keys(META);
export const isLang = (c) => typeof c === 'string' && Object.prototype.hasOwnProperty.call(META, c);
export const getMeta = (c) => META[isLang(c) ? c : DEFAULT_LANG];
