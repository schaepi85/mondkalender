import { kalender, type Tag } from './kalender.ts';

/** Alte deutsche Namen der Vollmonde, dazu ein Satz zur Herkunft. Zwei Sätze gelten nur für 2027 (Ostern am 28. März). */
export const VOLLMONDE: { name: string; satz: string }[] = [
  { name: 'Eismond', satz: 'Nach dem Frost benannt. Heute hört man öfter Wolfsmond, ein Name aus Nordamerika.' },
  { name: 'Schneemond', satz: 'Oft liegt jetzt noch einmal Schnee. Der Februar hieß früher auch Hornung oder Taumond.' },
  { name: 'Lenzmond', satz: 'Lenz heißt Frühling. In diesem Jahr ist er auch der Vollmond, nach dem sich Ostern richtet.' },
  { name: 'Grasmond', satz: 'Nach dem ersten frischen Gras. Sonst heißt er meist Ostermond, aber Ostern war 2027 schon im März.' },
  { name: 'Wonnemond', satz: 'Vom althochdeutschen Wort für Weide: Das Vieh durfte wieder hinaus.' },
  { name: 'Rosenmond', satz: 'Die Rosen blühen. Auf dem Land hieß er Brachmond, nach der Arbeit auf dem Brachfeld.' },
  { name: 'Heumond', satz: 'Die Wiesen werden gemäht, das Heu kommt in die Scheune.' },
  { name: 'Erntemond', satz: 'Das Getreide kommt vom Feld.' },
  { name: 'Herbstmond', satz: 'Der Vollmond, der dem Herbstanfang am nächsten liegt.' },
  { name: 'Weinmond', satz: 'Zeit der Weinlese.' },
  { name: 'Nebelmond', satz: 'Der November hieß früher Nebelung.' },
  { name: 'Julmond', satz: 'Nach dem Julfest zur Wintersonnenwende.' },
];

/** Je Neumond und Vollmond eine Frage zum Aufschreiben, in der Reihenfolge des Jahres. Eigene Formulierungen, angelehnt an das Zeichen, in dem der Mond steht. */
const FRAGEN = {
  neu: [
    'Welches Ziel ist dir in diesem Jahr wirklich wichtig?', 'Was würdest du gern einmal ganz anders machen?', 'Wofür brauchst du mehr Ruhe?', 'Was schiebst du auf, obwohl du Lust darauf hast?',
    'Was tut dir gut und darf öfter vorkommen?', 'Mit wem möchtest du wieder einmal reden?', 'Was macht dein Zuhause zu einem guten Ort?', 'Womit darfst du dich ruhig zeigen?',
    'Welche kleine Gewohnheit würde deinen Alltag leichter machen?', 'Wo fehlt dir gerade das Gleichgewicht?', 'Welcher Sache möchtest du auf den Grund gehen?', 'Wohin soll es als Nächstes gehen?', 'Was nimmst du mit ins neue Jahr?',
  ],
  voll: [
    'Worauf bist du stolz?', 'Was ist gut genug und darf so bleiben?', 'Wem möchtest du danken?', 'Was kannst du ablegen?',
    'Welchen Groll brauchst du nicht mehr?', 'Was hast du in diesem halben Jahr gelernt?', 'Welche Pflicht ist gar nicht deine?', 'Welche Freundschaft trägt dich?',
    'Wann hast du zuletzt gar nichts getan?', 'Welcher Ärger lohnt sich nicht?', 'Wovon hast du mehr als genug?', 'Welches Gespräch ist dir in diesem Jahr geblieben?',
  ],
};

export interface Mondfrage { art: 'neu' | 'voll'; anlass: string; frage: string; name?: string; satz?: string }

/** Frage und, bei Vollmond, der alte Name. Nur an Tagen mit Neumond oder Vollmond. */
export function mondfrage(t: Tag): Mondfrage | undefined {
  const art = t.phase?.art; if (art !== 'neu' && art !== 'voll') return undefined;
  const n = kalender().tage.filter((x) => x.phase?.art === art && x.start < t.start).length;
  return { art, anlass: art === 'neu' ? 'Zum Neumond' : 'Zum Vollmond', frage: FRAGEN[art][n]!, ...(art === 'voll' ? VOLLMONDE[t.datum.m - 1]! : {}) };
}

export const NAMENSQUELLEN = [
  { titel: 'Moonsisters: Mondphasen und Vollmondnamen', url: 'https://www.moonsisters.com/de/pages/about-the-moon' },
  { titel: 'wetter.de: Die geläufigsten Vollmondnamen', url: 'https://www.wetter.de/cms/vollmond-im-maerz-2024-lenzmond-scheint-aus-dem-halbschatten-in-den-fruehling-so-wird-das-wetter-5079905.html' },
  { titel: 'desired.de: Was hinter den alten Namen steckt', url: 'https://www.desired.de/astrologie/der-bibermond-naht-das-steckt-hinter-den-alten-namen-des-vollmonds--01M39MY4WTCTZMXJYN7Z0CV96Q' },
  { titel: 'Südostschweiz: Alte Monatsnamen', url: 'https://www.suedostschweiz.ch/leben-freizeit/wieso-ist-der-november-nicht-der-neunte-monat-im-jahr-957155' },
];
