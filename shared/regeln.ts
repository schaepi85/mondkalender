import { ZEICHEN, bahn, type Element, type ZeichenId } from './zeichen.ts';

export type Bereich = 'haus' | 'koerper' | 'garten';
export const BEREICHE: Record<Bereich, string> = { haus: 'Haus', koerper: 'Körper', garten: 'Garten' };

export interface Quelle { titel: string; url?: string }
/** Wo eine Regel belegt ist. Widersprüche zwischen den Quellen: docs/REGELN.md */
export const QUELLEN = {
  papier: { titel: 'Mondkalender 2026 (Papierausgabe, fünf Blätter als Vorlage)' },
  freya: { titel: 'Freya Verlag: Mondkalender Dezember 2026 und Jänner 2027', url: 'https://shop.freya.at/mondkalender_07.pdf' },
  tips: { titel: 'Tips: Mondkalender der Woche (Siegrid Hirsch)', url: 'https://www.tips.at/mondkalender' },
  landwirt: { titel: 'Landwirt: Mondkalender 2026 mit Regeltabelle', url: 'https://landwirt-media.com/wp-content/uploads/2025/12/Mondkalender_2026.pdf' },
  servus: { titel: 'Servus: Monatsblätter von Paungger und Poppe', url: 'https://servus.com/storage/pdf/2409_mondkalender.pdf' },
  raiffeisen: { titel: 'Raiffeisen Vorarlberg: Wohnen nach dem Mond', url: 'https://www.raiffeisen.at/vorarlberg/raiba-am-hofsteig/de/immobilien/wohncenter/wohnexperten/mondkalender/september-2026.html' },
  hausjournal: { titel: 'Hausjournal: Fenster putzen nach Mondkalender', url: 'https://www.hausjournal.net/mondkalender-fenster-putzen' },
  rhythm: { titel: 'Rhythm of Nature: Gesundheit und Schönheit, Januar 2027', url: 'https://de.rhythmofnature.net/mondkalender-gesundheit-und-schonheit-januar-2027' },
  mondzahl: { titel: 'Mondzahl: Mondkalender Januar 2027', url: 'https://mondzahl.de/mondkalender-januar-2027/' },
  wambach: { titel: 'Gabriele Wambach: Mond-Phasen-Hand-Buch (Leseprobe)', url: 'https://content.e-bookshelf.de/media/reading/L-15376799-ecf6aa2705.pdf' },
  gartenjournal: { titel: 'Gartenjournal: Gießen nach Mondkalender', url: 'https://www.gartenjournal.net/mondkalender' },
} satisfies Record<string, Quelle>;
export type QuellenId = keyof typeof QUELLEN;

/** Alles, was eine Regel über einen Zeitabschnitt wissen kann. */
export interface Lage {
  zeichen: number;
  zunehmend: boolean;
  /** Kalendertag, auf den Voll- bzw. Neumond fällt */
  vollmondtag: boolean;
  neumondtag: boolean;
  /** die zwei Tage vor Vollmond */
  vorVollmond: boolean;
  freitag: boolean;
}

interface Bedingung {
  mond?: 'zu' | 'ab';
  el?: Element[];
  z?: ZeichenId[];
  nicht?: ZeichenId[];
  bahn?: 'auf' | 'ab';
  tag?: 'voll' | 'neu' | 'vorVoll' | 'freitag';
}

export type Stufe = 2 | 1 | 0 | -1;

export interface Taetigkeit {
  id: string;
  name: string;
  bereich: Bereich;
  /** Kurzfassung der Regel, wie sie in der App steht */
  regel: string;
  best?: Bedingung[];
  gut?: Bedingung[];
  lassen?: Bedingung[];
  /** Was an ungünstigen Tagen dasteht, wenn „X lassen“ nicht passt */
  statt?: string;
  hinweis?: string;
  /** Übliche Gartenzeit in Mitteleuropa, erster und letzter Monat. Außerhalb gibt es keinen Rat. */
  zeit?: [number, number];
  quellen: QuellenId[];
}

const LUFT_FEUER: Element[] = ['luft', 'feuer'];

export const TAETIGKEITEN: Taetigkeit[] = [
  // Haus
  { id: 'fenster-putzen', name: 'Fenster putzen', bereich: 'haus', regel: 'Bei abnehmendem Mond, am besten an Luft- und Feuertagen, dann trocknet das Glas ohne Schlieren.',
    best: [{ mond: 'ab', el: LUFT_FEUER }], gut: [{ mond: 'ab', el: ['wasser'] }], lassen: [{ mond: 'zu', el: ['wasser'] }], quellen: ['hausjournal', 'tips', 'papier'] },
  { id: 'waesche-waschen', name: 'Wäsche waschen', bereich: 'haus', regel: 'Bei abnehmendem Mond reicht weniger Waschmittel, Wassertage gelten als die besten Waschtage.',
    best: [{ mond: 'ab', el: ['wasser'] }], gut: [{ mond: 'ab', el: ['erde', 'feuer'] }], lassen: [{ mond: 'zu', el: ['luft'] }], quellen: ['papier', 'raiffeisen', 'tips'] },
  { id: 'hausputz', name: 'Hausputz', bereich: 'haus', regel: 'Abnehmender Mond, bevorzugt an Wassertagen. Kurz vor Vollmond ist die Mühe am größten.',
    best: [{ mond: 'ab', el: ['wasser'] }], gut: [{ mond: 'ab' }], lassen: [{ tag: 'vorVoll' }], quellen: ['papier', 'raiffeisen', 'freya', 'wambach'] },
  { id: 'lueften', name: 'Ausgiebig lüften', bereich: 'haus', regel: 'An Luft- und Feuertagen lange lüften, an Erd- und Wassertagen nur kurz.',
    gut: [{ el: LUFT_FEUER }], lassen: [{ el: ['erde', 'wasser'] }], statt: 'Nur kurz lüften, dafür öfter', quellen: ['papier', 'freya', 'tips'] },
  { id: 'malen', name: 'Malen und lackieren', bereich: 'haus', regel: 'Farbe trocknet nach der Überlieferung an Lufttagen am besten, an Wassertagen am schlechtesten.',
    best: [{ mond: 'ab', el: ['luft'] }], gut: [{ el: ['luft'] }, { mond: 'ab', el: ['erde', 'feuer'] }], lassen: [{ el: ['wasser'] }], quellen: ['papier', 'tips'] },
  { id: 'ausmisten', name: 'Aufräumen und ausmisten', bereich: 'haus', regel: 'Der abnehmende Mond passt zu allem, was weg soll.',
    gut: [{ mond: 'ab' }], quellen: ['papier'] },
  { id: 'umraeumen', name: 'Zimmer umräumen', bereich: 'haus', regel: 'Neues einrichten bei zunehmendem Mond.',
    gut: [{ mond: 'zu' }], quellen: ['papier'] },
  { id: 'backen', name: 'Brot und Kuchen backen', bereich: 'haus', regel: 'Bei zunehmendem Mond geht der Teig besser auf, vor allem an Lufttagen.',
    best: [{ mond: 'zu', el: ['luft'] }], gut: [{ mond: 'zu', el: ['feuer'] }], quellen: ['papier', 'freya', 'tips'] },
  { id: 'einkochen', name: 'Einkochen und einlagern', bereich: 'haus', regel: 'An Feuertagen, am besten im Widder. Wassertage und Jungfrautage meiden.',
    best: [{ z: ['widder'] }], gut: [{ el: ['feuer'] }], lassen: [{ el: ['wasser'] }, { z: ['jungfrau'] }], quellen: ['landwirt', 'papier', 'freya'] },
  { id: 'einmotten', name: 'Kleidung einmotten', bereich: 'haus', regel: 'Abnehmender Mond an Luft- oder Feuertagen.',
    gut: [{ mond: 'ab', el: LUFT_FEUER }], quellen: ['raiffeisen'] },
  { id: 'schuhe', name: 'Schuhe imprägnieren, Reinigung', bereich: 'haus', regel: 'Abnehmender Mond, Kleidung aber nicht an Steinbocktagen in die Reinigung geben.',
    gut: [{ mond: 'ab', nicht: ['steinbock'] }], quellen: ['papier', 'raiffeisen', 'freya'] },
  { id: 'schimmel', name: 'Schimmel entfernen', bereich: 'haus', regel: 'Trockene Tage nutzen: Luft- oder Feuerzeichen, am besten bei abnehmendem Mond.',
    best: [{ mond: 'ab', el: LUFT_FEUER }], gut: [{ el: ['luft'] }], lassen: [{ mond: 'zu', el: ['wasser'] }], quellen: ['tips', 'hausjournal'] },

  // Körper
  { id: 'haare-schneiden', name: 'Haare schneiden', bereich: 'koerper', regel: 'Löwe und Jungfrau sind die klassischen Haartage, Krebs und Fische die ungünstigsten.',
    best: [{ z: ['loewe', 'jungfrau'] }], gut: [{ z: ['steinbock'] }], lassen: [{ el: ['wasser'] }], quellen: ['mondzahl', 'rhythm', 'freya', 'papier'] },
  { id: 'haare-faerben', name: 'Haare färben', bereich: 'koerper', regel: 'Bei zunehmendem Mond, bevorzugt an Lufttagen und im Stier.',
    best: [{ mond: 'zu', el: ['luft'] }, { mond: 'zu', z: ['stier'] }], gut: [{ mond: 'zu' }], quellen: ['papier', 'rhythm'] },
  { id: 'dauerwelle', name: 'Dauerwelle', bereich: 'koerper', regel: 'Jungfrautage, dann soll die Welle am längsten halten.',
    best: [{ z: ['jungfrau'] }], quellen: ['freya', 'rhythm', 'papier'] },
  { id: 'nagelpflege', name: 'Nagelpflege', bereich: 'koerper', regel: 'Steinbocktage, sonst bei abnehmendem Mond. Freitagabend gilt immer als gut, Lufttage eher nicht.',
    best: [{ z: ['steinbock'] }], gut: [{ tag: 'freitag' }, { mond: 'ab', el: ['erde', 'feuer', 'wasser'] }], lassen: [{ el: ['luft'] }], quellen: ['rhythm', 'servus', 'papier', 'freya'] },
  { id: 'eingewachsene-naegel', name: 'Eingewachsene Nägel korrigieren', bereich: 'koerper', regel: 'Bei zunehmendem Mond.',
    gut: [{ mond: 'zu' }], quellen: ['papier'] },
  { id: 'gesichtspflege', name: 'Maske und aufbauende Pflege', bereich: 'koerper', regel: 'Zunehmender Mond: Die Haut nimmt nach der Überlieferung mehr auf.',
    gut: [{ mond: 'zu' }], quellen: ['papier', 'rhythm'] },
  { id: 'hautreinigung', name: 'Peeling und Tiefenreinigung', bereich: 'koerper', regel: 'Abnehmender Mond, besonders im Steinbock.',
    best: [{ mond: 'ab', z: ['steinbock'] }], gut: [{ mond: 'ab' }], quellen: ['rhythm', 'tips', 'wambach'] },
  { id: 'warzen', name: 'Warzen und Nagelpilz behandeln', bereich: 'koerper', regel: 'Nach Vollmond beginnen, bis Neumond abschließen.',
    gut: [{ mond: 'ab' }], quellen: ['papier', 'tips', 'wambach'] },
  { id: 'zahnarzt', name: 'Zahnreinigung, Füllungen, Kronen', bereich: 'koerper', regel: 'Abnehmender Mond, nicht im Widder oder Stier.',
    gut: [{ mond: 'ab', nicht: ['widder', 'stier'] }], lassen: [{ z: ['widder', 'stier'] }], hinweis: 'gesundheit', quellen: ['papier', 'wambach', 'rhythm'] },
  { id: 'eingriffe', name: 'Planbare Eingriffe', bereich: 'koerper', regel: 'Überliefert ist der abnehmende Mond, ausgenommen die Körperzone des Tages. Vollmond gilt als ungünstig.',
    gut: [{ mond: 'ab' }], lassen: [{ tag: 'voll' }], hinweis: 'gesundheit', quellen: ['papier', 'rhythm', 'wambach'] },
  { id: 'leicht-essen', name: 'Leicht essen, Sauna', bereich: 'koerper', regel: 'Abnehmender Mond. Neumond- und Vollmondtage sind klassische Entlastungstage.',
    best: [{ tag: 'neu' }, { tag: 'voll' }], gut: [{ mond: 'ab' }], quellen: ['papier', 'servus', 'rhythm'] },

  // Garten
  { id: 'giessen', name: 'Gießen', bereich: 'garten', regel: 'An Wassertagen, an Lufttagen lieber nicht.',
    best: [{ el: ['wasser'] }], lassen: [{ el: ['luft'] }], quellen: ['papier', 'landwirt', 'gartenjournal', 'freya'] },
  { id: 'duengen', name: 'Düngen', bereich: 'garten', zeit: [3, 9], regel: 'Bei abnehmendem Mond oder Vollmond, nicht an Lufttagen und nie im Löwen.',
    best: [{ mond: 'ab', el: ['erde'] }, { tag: 'voll', nicht: ['loewe', 'zwillinge', 'waage', 'wassermann'] }], gut: [{ mond: 'ab', el: ['wasser'] }, { mond: 'ab', z: ['widder', 'schuetze'] }],
    lassen: [{ z: ['loewe'] }, { el: ['luft'] }, { mond: 'zu' }], quellen: ['landwirt', 'papier', 'freya'] },
  { id: 'wurzelgemuese', name: 'Wurzelgemüse säen und setzen', bereich: 'garten', zeit: [3, 8], regel: 'Erdtage bei abnehmendem Mond.',
    best: [{ mond: 'ab', el: ['erde'] }], gut: [{ el: ['erde'] }], quellen: ['landwirt', 'papier'] },
  { id: 'blattgemuese', name: 'Salat und Blattgemüse säen', bereich: 'garten', zeit: [2, 9], regel: 'Wassertage. Kopfsalat bei abnehmendem Mond, damit er nicht schießt.',
    best: [{ el: ['wasser'] }], lassen: [{ z: ['jungfrau'] }], quellen: ['landwirt', 'papier'] },
  { id: 'blumen', name: 'Blumen und Heilkräuter säen', bereich: 'garten', zeit: [3, 9], regel: 'Lufttage, am besten bei zunehmendem Mond.',
    best: [{ mond: 'zu', el: ['luft'] }], gut: [{ el: ['luft'] }], quellen: ['landwirt', 'papier'] },
  { id: 'fruchtgemuese', name: 'Tomaten, Bohnen, Beeren setzen', bereich: 'garten', zeit: [4, 10], hinweis: 'frost', regel: 'Feuertage, am besten bei zunehmendem Mond.',
    best: [{ mond: 'zu', el: ['feuer'] }], gut: [{ el: ['feuer'] }], quellen: ['landwirt', 'freya'] },
  { id: 'umtopfen', name: 'Umtopfen und umsetzen', bereich: 'garten', zeit: [2, 10], regel: 'Bei absteigendem Mond wurzelt es sich leichter an, am besten in der Jungfrau.',
    best: [{ z: ['jungfrau'] }], gut: [{ bahn: 'ab' }], quellen: ['landwirt', 'papier', 'tips'] },
  { id: 'jaeten', name: 'Unkraut jäten', bereich: 'garten', zeit: [3, 11], regel: 'Abnehmender Mond, am besten im Steinbock.',
    best: [{ mond: 'ab', z: ['steinbock'] }], gut: [{ mond: 'ab' }], quellen: ['landwirt', 'papier', 'servus'] },
  { id: 'ernten', name: 'Ernten zum Lagern', bereich: 'garten', zeit: [6, 11], regel: 'Aufsteigender Mond, bevorzugt im Widder. Fische- und Krebstage meiden.',
    best: [{ z: ['widder'] }], gut: [{ bahn: 'auf', nicht: ['fische'] }], lassen: [{ z: ['fische', 'krebs', 'jungfrau'] }], quellen: ['landwirt', 'papier'] },
  { id: 'schneiden', name: 'Obstbäume und Sträucher schneiden', bereich: 'garten', regel: 'Abnehmender Mond, am besten an Feuertagen. Nicht an Wassertagen und nicht bei Vollmond.',
    best: [{ mond: 'ab', el: ['feuer'] }], gut: [{ mond: 'ab' }], lassen: [{ tag: 'voll' }, { el: ['wasser'] }], hinweis: 'schnittverbot', quellen: ['landwirt', 'freya', 'tips'] },
  { id: 'schaedlinge', name: 'Schädlinge abwehren', bereich: 'garten', zeit: [3, 10], regel: 'Abnehmender Mond. Wassertage gegen oberirdische, Erdtage gegen unterirdische Schädlinge.',
    best: [{ mond: 'ab', el: ['wasser', 'erde'] }], gut: [{ mond: 'ab' }], quellen: ['landwirt', 'papier'] },
  { id: 'rasen', name: 'Rasen mähen', bereich: 'garten', zeit: [3, 11], regel: 'Wassertage: Das Gras wächst dicht nach.',
    gut: [{ el: ['wasser'] }], quellen: ['papier'] },
  { id: 'kraeuter', name: 'Kräuter sammeln', bereich: 'garten', zeit: [4, 10], regel: 'Bei zunehmendem Mond, am besten im Skorpion. Trocknen bei abnehmendem Mond an Lufttagen.',
    best: [{ mond: 'zu', z: ['skorpion'] }], gut: [{ mond: 'zu' }], quellen: ['landwirt'] },
];

export const taetigkeit = (id: string) => TAETIGKEITEN.find((t) => t.id === id);

function trifft(b: Bedingung, l: Lage): boolean {
  const z = ZEICHEN[l.zeichen]!;
  if (b.mond && (b.mond === 'zu') !== l.zunehmend) return false;
  if (b.el && !b.el.includes(z.element)) return false;
  if (b.z && !b.z.includes(z.id)) return false;
  if (b.nicht?.includes(z.id)) return false;
  if (b.bahn && bahn(l.zeichen) !== b.bahn) return false;
  if (b.tag === 'voll' && !l.vollmondtag) return false;
  if (b.tag === 'neu' && !l.neumondtag) return false;
  if (b.tag === 'vorVoll' && !l.vorVollmond) return false;
  if (b.tag === 'freitag' && !l.freitag) return false;
  return true;
}

/** Ausdrückliche Bestnote schlägt „lassen“ nur, wenn sie an einem Voll- oder Neumondtag hängt. */
export function bewerte(t: Taetigkeit, l: Lage): Stufe {
  const bestTreffer = t.best?.filter((b) => trifft(b, l)) ?? [];
  if (bestTreffer.some((b) => b.tag)) return 2;
  if (t.lassen?.some((b) => trifft(b, l))) return -1;
  if (bestTreffer.length) return 2;
  if (t.gut?.some((b) => trifft(b, l))) return 1;
  return 0;
}

export const HINWEISE: Record<string, string> = {
  frost: 'Tomaten und Bohnen vertragen keinen Frost. Ins Freie erst nach den Eisheiligen Mitte Mai, vorher nur geschützt.',
  gesundheit: 'Reine Überlieferung. Die meisten Studien finden keinen Einfluss des Mondes auf Operationen. Medizinische Termine bitte nie wegen des Kalenders verschieben.',
  schnittverbot: 'Hecken und Gebüsch dürfen in Deutschland vom 1. März bis 30. September nicht stark zurückgeschnitten werden, schonende Formschnitte sind erlaubt.',
};
