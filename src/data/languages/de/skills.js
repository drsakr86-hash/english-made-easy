// مهارات الألمانية (قراءة/استماع/كتابة) بنفس بنية الإنجليزية ومعرّفاتها (r-NNN وl-NNN وt-NNN). A1 وA2.
// أُعدّ بالذكاء الاصطناعي ولم يراجعه ناطق أصلي. المفردات تُكتب بصيغتها في بنك المفردات (مع الأداة) ليرتبط الحفظ بلا تكرار.
export const reading = [
  {
    id: 'r-001', title: 'Sich vorstellen', titleAr: 'تقديم نفسك', level: 'A1',
    text: 'Hallo! Mein Name ist Omar. Ich bin achtundzwanzig Jahre alt. Ich komme aus Ägypten und wohne in Alexandria. Ich arbeite in einem Krankenhaus. Ich bin Arzt. Ich spiele gern Fußball und lese gern Bücher. Freut mich!',
    ar: 'مرحباً! اسمي عمر. عمري ثمانية وعشرون عاماً. أنا من مصر وأسكن في الإسكندرية. أعمل في مستشفى. أنا طبيب. أحب لعب كرة القدم وقراءة الكتب. تشرفت بمعرفتك!',
    vocab: [
      { en: 'das Krankenhaus', ar: 'المستشفى', ex: 'Meine Schwester arbeitet im Krankenhaus.', exAr: 'أختي تعمل في المستشفى.' },
      { en: 'wohnen', ar: 'يسكن', ex: 'Wir wohnen in Kairo.', exAr: 'نحن نسكن في القاهرة.' },
      { en: 'Freut mich.', ar: 'تشرفت بمعرفتك.', ex: 'Ich bin Sara. – Freut mich!', exAr: 'أنا سارة. – تشرفت بمعرفتك!' },
    ],
    questions: [
      { q: 'Wo wohnt Omar?', options: ['In Kairo', 'In Alexandria', 'Im Krankenhaus'], answer: 1 },
      { q: 'Was ist Omar von Beruf?', options: ['Lehrer', 'Fußballspieler', 'Arzt'], answer: 2 },
      { q: 'Was macht Omar gern?', options: ['Fußball spielen und Bücher lesen', 'Kochen und Musik hören', 'Reisen und Filme sehen'], answer: 0 },
    ],
  },
  {
    id: 'r-002', title: 'Familie und Freunde', titleAr: 'العائلة والأصدقاء', level: 'A1',
    text: 'Ich habe eine kleine Familie. Mein Vater ist Lehrer und meine Mutter ist Krankenschwester. Ich habe einen Bruder und eine Schwester. Mein Bruder ist älter als ich. Mein bester Freund heißt Ali. Wir spielen freitags zusammen Fußball. Am Wochenende besuchen wir meine Großeltern.',
    ar: 'عندي عائلة صغيرة. أبي معلم وأمي ممرضة. عندي أخ وأخت. أخي أكبر مني. اسم أفضل أصدقائي علي. نلعب كرة القدم معاً أيام الجمعة. في عطلة نهاية الأسبوع نزور جدّينا.',
    vocab: [
      { en: 'die Krankenschwester', ar: 'الممرضة', ex: 'Die Krankenschwester ist sehr freundlich.', exAr: 'الممرضة لطيفة جداً.' },
      { en: 'älter als', ar: 'أكبر من', ex: 'Er ist älter als ich.', exAr: 'هو أكبر مني.' },
      { en: 'die Großeltern', ar: 'الجد والجدة', ex: 'Ich besuche oft meine Großeltern.', exAr: 'أزور جدّي وجدّتي كثيراً.' },
    ],
    questions: [
      { q: 'Was ist die Mutter von Beruf?', options: ['Lehrerin', 'Krankenschwester', 'Ärztin'], answer: 1 },
      { q: 'Wann spielen die Freunde Fußball?', options: ['Freitags', 'Jeden Morgen', 'Montags'], answer: 0 },
      { q: 'Wen besuchen sie am Wochenende?', options: ['Nur den Bruder', 'Die Großeltern', 'Niemanden'], answer: 1 },
    ],
  },
  {
    id: 'r-003', title: 'Mein Tagesablauf', titleAr: 'روتين يومي', level: 'A1',
    text: 'Ich bin Karim. Ich stehe um sieben Uhr auf. Zuerst dusche ich, dann frühstücke ich. Um acht Uhr gehe ich zur Arbeit. Ich arbeite bis fünf Uhr. Am Abend koche ich und sehe fern. Um elf Uhr gehe ich ins Bett.',
    ar: 'أنا كريم. أستيقظ في السابعة. أولاً أستحم ثم أتناول الفطور. في الثامنة أذهب إلى العمل. أعمل حتى الخامسة. في المساء أطبخ وأشاهد التلفاز. في الحادية عشرة أذهب إلى النوم.',
    vocab: [
      { en: 'aufstehen', ar: 'يستيقظ / ينهض', ex: 'Ich stehe um sieben Uhr auf.', exAr: 'أستيقظ في السابعة.' },
      { en: 'frühstücken', ar: 'يتناول الفطور', ex: 'Wir frühstücken um acht Uhr.', exAr: 'نتناول الفطور في الثامنة.' },
      { en: 'fernsehen', ar: 'يشاهد التلفاز', ex: 'Am Abend sehe ich fern.', exAr: 'في المساء أشاهد التلفاز.' },
    ],
    questions: [
      { q: 'Wann steht Karim auf?', options: ['Um acht Uhr', 'Um sieben Uhr', 'Um elf Uhr'], answer: 1 },
      { q: 'Wie lange arbeitet Karim?', options: ['Bis fünf Uhr', 'Bis elf Uhr', 'Bis acht Uhr'], answer: 0 },
      { q: 'Was macht Karim am Abend?', options: ['Er geht ins Kino', 'Er kocht und sieht fern', 'Er arbeitet'], answer: 1 },
    ],
  },
  {
    id: 'r-004', title: 'Einkaufen', titleAr: 'التسوق', level: 'A2',
    text: 'Am Samstag gehe ich mit meiner Schwester einkaufen. Zuerst gehen wir zum Supermarkt. Dort kaufen wir Brot, Milch, Äpfel und Käse. Danach gehen wir in die Apotheke, weil meine Schwester Medikamente braucht. Zum Schluss trinken wir einen Kaffee. Das Einkaufen dauert zwei Stunden.',
    ar: 'يوم السبت أذهب مع أختي للتسوق. أولاً نذهب إلى السوبرماركت. هناك نشتري خبزاً وحليباً وتفاحاً وجبناً. بعد ذلك نذهب إلى الصيدلية لأن أختي تحتاج أدوية. وفي النهاية نشرب قهوة. يستغرق التسوق ساعتين.',
    vocab: [
      { en: 'der Supermarkt', ar: 'السوبرماركت', ex: 'Der Supermarkt ist neben der Bank.', exAr: 'السوبرماركت بجانب البنك.' },
      { en: 'die Apotheke', ar: 'الصيدلية', ex: 'Die Apotheke ist heute geöffnet.', exAr: 'الصيدلية مفتوحة اليوم.' },
      { en: 'zum Schluss', ar: 'في النهاية', ex: 'Zum Schluss trinken wir Tee.', exAr: 'في النهاية نشرب شاياً.' },
    ],
    questions: [
      { q: 'Wohin gehen sie zuerst?', options: ['Zur Apotheke', 'Zum Supermarkt', 'Ins Café'], answer: 1 },
      { q: 'Warum gehen sie in die Apotheke?', options: ['Die Schwester braucht Medikamente', 'Sie kaufen Brot', 'Sie möchten Kaffee trinken'], answer: 0 },
      { q: 'Wie lange dauert das Einkaufen?', options: ['Eine Stunde', 'Zwei Stunden', 'Drei Stunden'], answer: 1 },
    ],
  },
  {
    id: 'r-005', title: 'Das Wetter', titleAr: 'الطقس', level: 'A2',
    text: 'Heute ist das Wetter schlecht. Es regnet seit dem Morgen und es ist kalt. Deshalb bleiben wir zu Hause. Meine Kinder spielen im Wohnzimmer und ich koche eine Suppe. Morgen soll die Sonne scheinen. Dann gehen wir im Park spazieren.',
    ar: 'الطقس سيئ اليوم. تمطر منذ الصباح والجو بارد. لذلك نبقى في البيت. أولادي يلعبون في غرفة الجلوس وأنا أطبخ شوربة. من المتوقع أن تشرق الشمس غداً. حينها نذهب للتنزه في الحديقة العامة.',
    vocab: [
      { en: 'das Wetter', ar: 'الطقس', ex: 'Das Wetter ist heute schön.', exAr: 'الطقس جميل اليوم.' },
      { en: 'spazieren gehen', ar: 'يتنزه', ex: 'Wir gehen im Park spazieren.', exAr: 'نتنزه في الحديقة العامة.' },
      { en: 'die Suppe', ar: 'الشوربة', ex: 'Die Suppe ist heiß.', exAr: 'الشوربة ساخنة.' },
    ],
    questions: [
      { q: 'Wie ist das Wetter heute?', options: ['Sonnig und warm', 'Regnerisch und kalt', 'Heiß und trocken'], answer: 1 },
      { q: 'Was gibt es zu essen?', options: ['Eine Suppe', 'Fisch', 'Pizza'], answer: 0 },
      { q: 'Was machen sie morgen?', options: ['Sie bleiben zu Hause', 'Sie gehen im Park spazieren', 'Sie fahren nach Berlin'], answer: 1 },
    ],
  },
  {
    id: 'r-006', title: 'Eine E-Mail an einen Freund', titleAr: 'رسالة إلى صديق', level: 'A2',
    text: 'Lieber Tom, wie geht es dir? Ich bin jetzt seit einem Monat in Berlin. Die Stadt ist groß und sehr schön. Ich wohne in einer kleinen Wohnung und lerne jeden Tag Deutsch. Am Wochenende möchte ich das Museum besuchen. Hast du Lust mitzukommen? Viele Grüße, Omar',
    ar: 'عزيزي توم، كيف حالك؟ أنا الآن في برلين منذ شهر. المدينة كبيرة وجميلة جداً. أسكن في شقة صغيرة وأتعلم الألمانية كل يوم. في عطلة نهاية الأسبوع أريد زيارة المتحف. هل لديك رغبة في المجيء معي؟ مع أطيب التحيات، عمر',
    vocab: [
      { en: 'Viele Grüße', ar: 'أطيب التحيات', ex: 'Viele Grüße aus Kairo!', exAr: 'أطيب التحيات من القاهرة!' },
      { en: 'Lust haben', ar: 'لديه رغبة', ex: 'Hast du Lust auf Kino?', exAr: 'هل لديك رغبة في الذهاب إلى السينما؟' },
      { en: 'das Museum', ar: 'المتحف', ex: 'Das Museum ist am Montag geschlossen.', exAr: 'المتحف مغلق يوم الاثنين.' },
    ],
    questions: [
      { q: 'Seit wann ist Omar in Berlin?', options: ['Seit einer Woche', 'Seit einem Monat', 'Seit einem Jahr'], answer: 1 },
      { q: 'Wo wohnt Omar?', options: ['In einem Hotel', 'In einer kleinen Wohnung', 'Bei Tom'], answer: 1 },
      { q: 'Was möchte Omar am Wochenende tun?', options: ['Das Museum besuchen', 'Deutsch unterrichten', 'Nach Kairo fliegen'], answer: 0 },
    ],
  },
];

export const listening = [
  {
    id: 'l-001', title: 'Jemanden kennenlernen', titleAr: 'لقاء شخص جديد', level: 'A1',
    lines: [
      ['A', 'Hallo, ich bin Sara. Wie heißt du?'],
      ['B', 'Hallo, Sara. Ich heiße Khaled. Freut mich.'],
      ['A', 'Freut mich auch. Woher kommst du?'],
      ['B', 'Ich komme aus Ägypten. Und du?'],
      ['A', 'Ich komme aus Jordanien, aber ich wohne in Dubai.'],
    ],
    vocab: [{ en: 'Woher kommst du?', ar: 'من أين أنت؟', ex: 'Woher kommst du? – Aus Ägypten.', exAr: 'من أين أنت؟ – من مصر.' }],
    questions: [
      { q: 'Wie heißt die erste Person?', options: ['Sara', 'Khaled', 'Dubai'], answer: 0 },
      { q: 'Woher kommt Khaled?', options: ['Aus Jordanien', 'Aus Ägypten', 'Aus Dubai'], answer: 1 },
      { q: 'Wo wohnt Sara?', options: ['In Dubai', 'In Ägypten', 'In Jordanien'], answer: 0 },
    ],
  },
  {
    id: 'l-002', title: 'Im Café', titleAr: 'في المقهى', level: 'A1',
    lines: [
      ['A', 'Guten Morgen. Was möchten Sie trinken?'],
      ['B', 'Einen Kaffee mit Milch, bitte.'],
      ['A', 'Sonst noch etwas?'],
      ['B', 'Ja, ein Stück Schokoladenkuchen. Wie viel kostet das?'],
      ['A', 'Das macht acht Euro, bitte.'],
    ],
    vocab: [{ en: 'Sonst noch etwas?', ar: 'هل من شيء آخر؟', ex: 'Sonst noch etwas? – Nein, danke.', exAr: 'هل من شيء آخر؟ – لا، شكراً.' }],
    questions: [
      { q: 'Was bestellt der Gast zu trinken?', options: ['Tee', 'Kaffee mit Milch', 'Wasser'], answer: 1 },
      { q: 'Was bestellt er noch?', options: ['Ein Stück Kuchen', 'Ein Brötchen', 'Ein Eis'], answer: 0 },
      { q: 'Wie viel muss er bezahlen?', options: ['Fünf Euro', 'Acht Euro', 'Zehn Euro'], answer: 1 },
    ],
  },
  {
    id: 'l-003', title: 'Nach dem Weg fragen', titleAr: 'السؤال عن الطريق', level: 'A2',
    lines: [
      ['A', 'Entschuldigung, wie komme ich zum Bahnhof?'],
      ['B', 'Gehen Sie hier geradeaus und dann links.'],
      ['A', 'Ist es weit?'],
      ['B', 'Nein, nur fünf Minuten zu Fuß. Der Bahnhof ist neben der Post.'],
      ['A', 'Vielen Dank!'],
      ['B', 'Gern geschehen.'],
    ],
    vocab: [
      { en: 'geradeaus', ar: 'إلى الأمام', ex: 'Gehen Sie geradeaus.', exAr: 'سِر إلى الأمام.' },
      { en: 'zu Fuß', ar: 'سيراً على الأقدام', ex: 'Ich gehe zu Fuß zur Arbeit.', exAr: 'أذهب إلى العمل سيراً.' },
      { en: 'Gern geschehen.', ar: 'العفو.', ex: 'Danke! – Gern geschehen.', exAr: 'شكراً! – العفو.' },
    ],
    questions: [
      { q: 'Wohin möchte die Person?', options: ['Zur Post', 'Zum Bahnhof', 'Zur Schule'], answer: 1 },
      { q: 'Wie weit ist es?', options: ['Zehn Minuten', 'Fünf Minuten zu Fuß', 'Eine Stunde'], answer: 1 },
      { q: 'Wo ist der Bahnhof?', options: ['Neben der Post', 'Neben der Bank', 'Neben dem Park'], answer: 0 },
    ],
  },
  {
    id: 'l-004', title: 'Einen Termin machen', titleAr: 'حجز موعد', level: 'A2',
    lines: [
      ['A', 'Praxis Dr. Weber, guten Tag.'],
      ['B', 'Guten Tag, ich möchte einen Termin machen.'],
      ['A', 'Gern. Geht es am Dienstag um zehn Uhr?'],
      ['B', 'Dienstag habe ich leider keine Zeit. Geht es am Mittwoch?'],
      ['A', 'Ja, am Mittwoch um halb elf.'],
      ['B', 'Perfekt. Vielen Dank, auf Wiederhören!'],
    ],
    vocab: [
      { en: 'der Termin', ar: 'الموعد', ex: 'Ich habe morgen einen Termin.', exAr: 'عندي موعد غداً.' },
      { en: 'leider', ar: 'للأسف', ex: 'Leider habe ich keine Zeit.', exAr: 'للأسف ليس عندي وقت.' },
      { en: 'Auf Wiederhören!', ar: 'إلى اللقاء! (على الهاتف)', ex: 'Danke und auf Wiederhören!', exAr: 'شكراً وإلى اللقاء!' },
    ],
    questions: [
      { q: 'Warum ruft die Person an?', options: ['Sie möchte einen Termin', 'Sie hat eine Frage zum Wetter', 'Sie sucht ihren Schlüssel'], answer: 0 },
      { q: 'Warum geht Dienstag nicht?', options: ['Die Praxis ist geschlossen', 'Die Person hat keine Zeit', 'Es regnet'], answer: 1 },
      { q: 'Wann ist der Termin?', options: ['Dienstag um zehn', 'Mittwoch um halb elf', 'Mittwoch um zehn'], answer: 1 },
    ],
  },
];

// type: build (ترتيب كلمات) | fix (تصحيح) | free (كتابة حرة، فحص شكلي فقط). alt = صيغ صحيحة بديلة لنفس الجملة.
export const writing = [
  { id: 't-001', type: 'build', level: 'A1', prompt: 'رتّب الكلمات لتكوين جملة صحيحة', words: ['Ich', 'trinke', 'jeden', 'Morgen', 'Kaffee'], answer: 'Ich trinke jeden Morgen Kaffee.', alt: ['Jeden Morgen trinke ich Kaffee.', 'Ich trinke Kaffee jeden Morgen.', 'Kaffee trinke ich jeden Morgen.'] },
  { id: 't-002', type: 'build', level: 'A1', prompt: 'رتّب الكلمات لتكوين جملة صحيحة', words: ['ist', 'Lehrer', 'Mein', 'Vater'], answer: 'Mein Vater ist Lehrer.', alt: ['Lehrer ist mein Vater.'] },
  { id: 't-003', type: 'build', level: 'A2', prompt: 'رتّب الكلمات لتكوين جملة صحيحة', words: ['Gestern', 'sind', 'wir', 'zum', 'Markt', 'gegangen'], answer: 'Gestern sind wir zum Markt gegangen.', alt: ['Wir sind gestern zum Markt gegangen.', 'Zum Markt sind wir gestern gegangen.'] },
  { id: 't-004', type: 'fix', level: 'A1', prompt: 'صحّح الخطأ في الجملة', text: 'Ich habe ein Bruder.', answer: 'Ich habe einen Bruder.' },
  { id: 't-005', type: 'fix', level: 'A1', prompt: 'صحّح الخطأ في الجملة', text: 'Er lernen Deutsch.', answer: 'Er lernt Deutsch.' },
  { id: 't-006', type: 'fix', level: 'A2', prompt: 'صحّح الخطأ في الجملة', text: 'Heute ich gehe ins Kino.', answer: 'Heute gehe ich ins Kino.' },
  { id: 't-007', type: 'fix', level: 'A2', prompt: 'صحّح الخطأ في الجملة', text: 'Ich bleibe zu Hause, weil ich bin müde.', answer: 'Ich bleibe zu Hause, weil ich müde bin.' },
  { id: 't-008', type: 'free', level: 'A1', kind: 'answer', prompt: 'أجب عن السؤال بجملتين على الأقل: Was machst du am Abend?', minWords: 8, keywords: [] },
  { id: 't-009', type: 'free', level: 'A2', kind: 'paragraph', prompt: 'اكتب فقرة قصيرة (40 كلمة تقريباً) عن عائلتك.', minWords: 30, keywords: ['familie'] },
  { id: 't-010', type: 'free', level: 'A2', kind: 'situation', prompt: 'صف موقفاً: ذهبت إلى مطعم وتأخر الطعام. ماذا قلت للنادل؟', minWords: 20, keywords: ['kellner', 'essen'] },
  { id: 't-011', type: 'free', level: 'B1', kind: 'message', prompt: 'اكتب رسالة قصيرة لصديق تدعوه فيها لزيارتك في عطلة نهاية الأسبوع.', minWords: 30, keywords: ['wochenende'] },
];
