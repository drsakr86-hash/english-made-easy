// بنك تحديد المستوى للألمانية (A1 إلى B1 فقط حالياً). answer = فهرس الإجابة الصحيحة في options.
// الخيارات تُخلط عند العرض. أُعدّ بالذكاء الاصطناعي ولم يراجعه ناطق أصلي.
export const levels = ['A1', 'A2', 'B1'];

export const passages = {
  'rd-a2': {
    level: 'A2',
    text: 'Sara steht jeden Morgen um sechs Uhr auf. Sie frühstückt mit ihrer Familie und fährt dann mit dem Bus zur Schule. Die Schule ist um zwei Uhr aus. Am Nachmittag macht sie ihre Hausaufgaben und hilft ihrer Mutter in der Küche. Freitags besucht sie ihre Großmutter.',
  },
  'rd-b1': {
    level: 'B1',
    text: 'Viele Menschen arbeiten heute von zu Hause aus. Sie sparen Zeit und Geld, weil sie nicht mehr zur Arbeit fahren müssen. Allerdings fehlen im Homeoffice oft die kurzen Gespräche mit den Kollegen, aus denen neue Ideen entstehen können. Deshalb bitten viele Firmen ihre Mitarbeiter, zwei oder drei Tage pro Woche im Büro zu arbeiten.',
  },
};

const q = (id, level, skill, stem, options, answer, passage) => ({ id, level, skill, q: stem, options, answer, ...(passage ? { passage } : {}) });

export const questions = [
  // A1
  q('V1', 'A1', 'vocabulary', 'Ein Ort, wo man Medikamente kauft, ist eine ___.', ['Apotheke', 'Bibliothek', 'Bäckerei', 'Schule'], 0),
  q('V2', 'A1', 'vocabulary', 'Eine Woche hat sieben ___.', ['Monate', 'Tage', 'Jahre', 'Stunden'], 1),
  q('V3', 'A1', 'vocabulary', 'Die Schwester meiner Mutter ist meine ___.', ['Cousine', 'Nichte', 'Tante', 'Oma'], 2),
  q('G1', 'A1', 'grammar', 'Ich ___ aus Ägypten.', ['bist', 'bin', 'ist', 'sind'], 1),
  q('G2', 'A1', 'grammar', 'Er ___ einen Hund.', ['habe', 'haben', 'hast', 'hat'], 3),
  q('G3', 'A1', 'grammar', 'Wir ___ Deutsch.', ['lernen', 'lernt', 'lerne', 'lernst'], 0),
  // A2
  q('V4', 'A2', 'vocabulary', 'Das Gegenteil von „billig“ ist ___.', ['schnell', 'teuer', 'leer', 'spät'], 1),
  q('V5', 'A2', 'vocabulary', 'Ein ___ kocht das Essen im Restaurant.', ['Pilot', 'Fahrer', 'Koch', 'Zahnarzt'], 2),
  q('V6', 'A2', 'vocabulary', 'Wenn es regnet, brauche ich einen ___.', ['Umschlag', 'Regenschirm', 'Aufzug', 'Schlüssel'], 1),
  q('G4', 'A2', 'grammar', 'Gestern ___ ich zum Markt gegangen.', ['habe', 'war', 'werde', 'bin'], 3),
  q('G5', 'A2', 'grammar', 'Mein Bruder ist ___ als ich.', ['größer', 'groß', 'am größten', 'mehr groß'], 0),
  q('G6', 'A2', 'grammar', 'Ich ___ morgen nach Kairo fahren.', ['möchten', 'möchtest', 'möchte', 'mögen'], 2),
  q('R1', 'A2', 'reading', 'Wie fährt Sara zur Schule?', ['Zu Fuß', 'Mit dem Bus', 'Mit dem Auto', 'Mit dem Zug'], 1, 'rd-a2'),
  q('R2', 'A2', 'reading', 'Wann ist die Schule aus?', ['Um sechs Uhr', 'Um vier Uhr', 'Um zwei Uhr', 'Am Mittag'], 2, 'rd-a2'),
  q('R3', 'A2', 'reading', 'Wann besucht Sara ihre Großmutter?', ['Jeden Morgen', 'Montags', 'Jeden Tag nach der Schule', 'Freitags'], 3, 'rd-a2'),
  // B1
  q('V7', 'B1', 'vocabulary', 'Sie war vor der Prüfung so ___, dass sie nicht schlafen konnte.', ['großzügig', 'nervös', 'gewöhnlich', 'höflich'], 1),
  q('V8', 'B1', 'vocabulary', 'Ich muss meinen Pass ___, weil er abgelaufen ist.', ['wiederholen', 'reduzieren', 'erneuern', 'bestellen'], 2),
  q('V9', 'B1', 'vocabulary', 'Die Firma hat das Treffen ___, weil der Chef krank war.', ['verschoben', 'vorbereitet', 'geschützt', 'versprochen'], 0),
  q('G7', 'B1', 'grammar', 'Wenn es morgen regnet, ___ wir zu Hause.', ['blieben', 'bleiben', 'geblieben', 'bleibt'], 1),
  q('G8', 'B1', 'grammar', 'Ich wohne ___ 2019 hier.', ['für', 'während', 'seit', 'von'], 2),
  q('G9', 'B1', 'grammar', 'Der Bericht ___ letzte Woche vom Team fertiggestellt.', ['wird', 'wurde', 'hat', 'ist'], 1),
  q('R4', 'B1', 'reading', 'Welchen Vorteil nennt der Text für die Mitarbeiter?', ['Sie verdienen mehr.', 'Sie haben kürzere Arbeitstage.', 'Sie sparen Zeit und Geld.', 'Sie bekommen mehr Urlaub.'], 2, 'rd-b1'),
  q('R5', 'B1', 'reading', 'Was fehlt im Homeoffice oft?', ['Ein ruhiger Arbeitsplatz', 'Die kurzen Gespräche mit den Kollegen', 'Genug Arbeit', 'Ein guter Computer'], 1, 'rd-b1'),
  q('R6', 'B1', 'reading', 'Worum bitten viele Firmen ihre Mitarbeiter?', ['Nur noch zu Hause zu arbeiten', 'Das Büro zu schließen', 'Weniger zu arbeiten', 'Zwei oder drei Tage im Büro zu arbeiten'], 3, 'rd-b1'),
];
