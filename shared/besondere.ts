import { ostern } from './feiertage.ts';
import { JAHR } from './himmel.ts';
import { iso, plusTage, type Datum } from './zeit.ts';

/** Besondere Tage aus Volksglauben und Bauernjahr. Quellen in docs/REGELN.md. */
export interface Besonders {
  id: string; name: string;
  von: Datum; bis: Datum;
  /** Gleicher Tag unter anderem Namen in der Feiertagsliste */
  feiertag?: string;
  kurz: string;
  tun: string[]; lassen: string[];
  dahinter: string;
  /** Name je Tag, etwa bei den Eisheiligen */
  namen?: string[];
}
export interface Sperre { von: Datum; bis: Datum; ids: string[]; grund: string }
export interface Quelle { titel: string; url: string }

const d = (m: number, t: number, j = JAHR): Datum => ({ j, m, t });
const O = ostern(JAHR);

export const BESONDERE: Besonders[] = [
  { id: 'rauhnaechte', name: 'Rauhnächte', von: d(12, 24, JAHR - 1), bis: d(1, 6),
    kurz: 'Zwölf Nächte zwischen den Jahren. Im Volksglauben zieht jetzt die Wilde Jagd durch die Luft.',
    tun: ['Haus und Stall räuchern, etwa mit Weihrauch oder Wacholder. Glut nie allein lassen', 'Ruhen, erzählen, zusammensitzen', 'Auf Wetter und Träume achten: Jeder Tag steht für einen Monat'],
    lassen: ['Keine Wäsche aufhängen, vor allem keine weißen Laken', 'Schwere Arbeit und Arbeit im Freien ruhen'],
    dahinter: 'Die Wilden Reiter sollten sich nicht in den Tüchern verfangen. Ein einheitliches Verbot gab es nie, jede Gegend hielt es anders. Mancherorts beginnen die Rauhnächte schon am 21. Dezember. Das Räuchern ist seit 1520 beschrieben, das Ritual der 13 Wünsche ist modern.' },
  { id: 'lichtmess', name: 'Lichtmess', von: d(2, 2), bis: d(2, 2), feiertag: 'Lichtmess',
    kurz: 'Vierzig Tage nach Weihnachten endet die Weihnachtszeit. Früher begann jetzt das neue Bauernjahr.',
    tun: ['Kerzen für das Jahr weihen und anzünden', 'Spätestens jetzt den Weihnachtsbaum abbauen', 'Aufs Wetter schauen: Sonne heißt nach der Regel, dass der Winter bleibt'], lassen: [],
    dahinter: 'Mägde und Knechte bekamen an diesem Tag ihren Jahreslohn und durften den Hof wechseln.' },
  { id: 'karwoche', name: 'Gründonnerstag und Karfreitag', von: plusTage(O, -3), bis: plusTage(O, -2), feiertag: 'Karfreitag', namen: ['Gründonnerstag', 'Karfreitag'],
    kurz: 'Zwei stille Tage vor Ostern.',
    tun: ['Am Gründonnerstag Grünes essen, klassisch eine Suppe aus neun Kräutern', 'Kräuter säen und sammeln: Am Gründonnerstag gelten sie als besonders kräftig'],
    lassen: ['Keine Wäsche waschen oder aufhängen', 'Am Karfreitag nicht in der Erde graben', 'Am Karfreitag nicht hämmern und nageln'],
    dahinter: 'Der Name Gründonnerstag kommt vielleicht gar nicht von der Farbe, sondern vom alten Wort greinen für weinen.' },
  { id: 'walpurgis', name: 'Walpurgisnacht', von: d(4, 30), bis: d(4, 30),
    kurz: 'In der Nacht zum 1. Mai reiten die Hexen der Sage nach zum Brocken.',
    tun: ['Maifeuer anzünden und in den Mai tanzen', 'Zum Schutz kamen Kreidekreuze und Kräuterbüschel an die Stalltür, manchmal genügte ein Besen davor'],
    lassen: ['Draußen nichts Loses stehen lassen: Im Süden ist Freinacht, da wird Schabernack getrieben'],
    dahinter: 'Benannt nach der heiligen Walburga, die im 8. Jahrhundert Äbtissin in Heidenheim war.' },
  { id: 'eisheilige', name: 'Eisheilige', von: d(5, 11), bis: d(5, 15), namen: ['Mamertus', 'Pankratius', 'Servatius', 'Bonifatius', 'Kalte Sophie'],
    kurz: 'Fünf Namenstage, an denen noch einmal Frost kommen kann.',
    tun: ['Blüten und junge Pflanzen abends abdecken', 'Den Wetterbericht verfolgen'],
    lassen: ['Tomaten, Zucchini und Bohnen erst nach der Kalten Sophie ins Freie setzen'],
    dahinter: 'Im Norden zählen der 11. bis 13. Mai, im Süden der 12. bis 15. Laut Deutschem Wetterdienst kommt die Kaltluft in weniger als der Hälfte der Jahre pünktlich, zuletzt oft früher.' },
  { id: 'schafskaelte', name: 'Schafskälte', von: d(6, 4), bis: d(6, 20),
    kurz: 'Im Juni wird es oft noch einmal kühl und nass.',
    tun: ['Wärmeliebende Pflanzen in kühlen Nächten schützen'], lassen: ['Schafe wurden erst danach geschoren'],
    dahinter: 'Benannt nach den frisch geschorenen Schafen, die ohne Wolle frieren.' },
  { id: 'johannistag', name: 'Johannistag', von: d(6, 24), bis: d(6, 24), feiertag: 'Johannistag',
    kurz: 'Mittsommer mit Johannisfeuer und ein Wendepunkt im Garten.',
    tun: ['Hecken jetzt in Form schneiden, vorher nach Nestern sehen', 'Das Johanniskraut blüht'],
    lassen: ['Spargel und Rhabarber ab jetzt nicht mehr ernten'],
    dahinter: 'Die Ernteregel ist gut begründet: Beide Pflanzen brauchen den Sommer, um Kraft zu sammeln, und im Rhabarber steigt die Oxalsäure.' },
  { id: 'siebenschlaefer', name: 'Siebenschläfer', von: d(6, 27), bis: d(6, 27), feiertag: 'Siebenschläfer',
    kurz: 'Wie das Wetter heute ist, so soll es sieben Wochen bleiben.',
    tun: ['Das Wetter merken, besser die ganze Zeit bis etwa 8. Juli'], lassen: [],
    dahinter: 'Je nach Gegend stimmt die Regel in etwa 55 bis 70 Prozent der Jahre, am ehesten im Süden. Der Name kommt von sieben jungen Männern, die der Legende nach fast 200 Jahre in einer Höhle schliefen.' },
  { id: 'hundstage', name: 'Hundstage', von: d(7, 23), bis: d(8, 23),
    kurz: 'Die Zeit, in der es oft am heißesten wird.',
    tun: ['Früh am Morgen gießen', 'Tieren Schatten und frisches Wasser geben'], lassen: ['Schwere Arbeit in der Mittagshitze'],
    dahinter: 'Benannt nach Sirius, dem Hundsstern. In der Antike erschien er um diese Zeit am Morgenhimmel, bei uns heute erst Ende August.' },
  { id: 'frauendreissiger', name: 'Mariä Himmelfahrt und Frauendreißiger', von: d(8, 15), bis: d(9, 15), feiertag: 'Mariä Himmelfahrt',
    kurz: 'Dreißig Tage, die als beste Zeit zum Kräutersammeln gelten.',
    tun: ['Am 15. August einen Kräuterstrauß binden, mindestens sieben Sorten', 'Kräuter sammeln und trocknen, aber nur, was du sicher kennst'], lassen: [],
    dahinter: 'Je nach Gegend gehören sieben bis neunundneunzig Kräuter in den Strauß. In vielen katholischen Kirchen wird er gesegnet.' },
  { id: 'martini', name: 'Martini', von: d(11, 11), bis: d(11, 11), feiertag: 'Martinstag',
    kurz: 'Das Bauernjahr geht zu Ende.',
    tun: ['Mit Laternen durch die Dämmerung ziehen'], lassen: [],
    dahinter: 'Früher wurden an diesem Tag die Zinsen fällig, und es wurde geschlachtet. Danach begann die Fastenzeit vor Weihnachten.' },
  { id: 'barbara', name: 'Barbaratag', von: d(12, 4), bis: d(12, 4),
    kurz: 'Heute geschnittene Zweige blühen an Weihnachten.',
    tun: ['Kirsch- oder Apfelzweige schräg anschneiden und ins Wasser stellen', 'Alle zwei bis drei Tage das Wasser wechseln'], lassen: [],
    dahinter: 'Gehen die Blüten rechtzeitig auf, soll das Glück fürs neue Jahr bringen. Die Knospen brauchen vorher Kälte und dann rund drei Wochen.' },
];
/** Die Rauhnächte liegen über dem Jahreswechsel, deshalb zweimal. */
export const TERMINE: Besonders[] = [...BESONDERE, { ...BESONDERE[0]!, von: d(12, 24), bis: d(1, 6, JAHR + 1) }];

/** Brauch geht vor Mond: An diesen Tagen gilt „lieber nicht“, egal wie der Mond steht. */
export const SPERREN: Sperre[] = [
  ...TERMINE.filter((b) => b.id === 'rauhnaechte').map((b) => ({ von: b.von, bis: b.bis, ids: ['waesche-waschen'], grund: 'Rauhnächte: Nach altem Brauch hängt jetzt keine Wäsche draußen.' })),
  { von: plusTage(O, -3), bis: plusTage(O, -2), ids: ['waesche-waschen'], grund: 'Karwoche: Nach altem Brauch ruht jetzt die Wäsche.' },
  { von: plusTage(O, -2), bis: plusTage(O, -2), ids: ['umtopfen', 'jaeten', 'wurzelgemuese', 'blattgemuese', 'blumen', 'fruchtgemuese'], grund: 'Karfreitag: Nach altem Brauch wird heute nicht in der Erde gegraben.' },
  { von: d(5, 11), bis: d(5, 15), ids: ['fruchtgemuese'], grund: 'Eisheilige: Es kann noch einmal Frost geben. Danach ins Freie setzen.' },
];

const drin = (x: { von: Datum; bis: Datum }, t: Datum) => { const i = iso(t); return iso(x.von) <= i && i <= iso(x.bis); };
export const sperre = (t: Datum, id: string): string | undefined => SPERREN.find((s) => s.ids.includes(id) && drin(s, t))?.grund;
const laenge = (b: Besonders) => Math.round((Date.UTC(b.bis.j, b.bis.m - 1, b.bis.t) - Date.UTC(b.von.j, b.von.m - 1, b.von.t)) / 86400000) + 1;
/** Alles, was an einem Tag gilt, das Kürzeste zuerst. */
export const besondersAm = (t: Datum): Besonders[] => TERMINE.filter((b) => drin(b, t)).sort((a, b) => laenge(a) - laenge(b));
export const heisst = (b: Besonders, t: Datum) => b.namen?.[Math.round((Date.UTC(t.j, t.m - 1, t.t) - Date.UTC(b.von.j, b.von.m - 1, b.von.t)) / 86400000)];
export const zeitraum = (b: Besonders, monate: string[]) => (iso(b.von) === iso(b.bis) ? `${b.von.t}. ${monate[b.von.m - 1]}` : b.von.m === b.bis.m ? `${b.von.t}. ${laenge(b) === 2 ? 'und' : 'bis'} ${b.bis.t}. ${monate[b.bis.m - 1]}` : `${b.von.t}. ${monate[b.von.m - 1]} bis ${b.bis.t}. ${monate[b.bis.m - 1]}`);

export const BRAUCHQUELLEN: Quelle[] = [
  { titel: 'inFranken: Rauhnächte und Wäsche', url: 'https://www.infranken.de/ratgeber/feiertage-tradition/waescheaufhaengen-rauhnaechte-wilde-jagd-aberglaube-art-5361271' },
  { titel: 'Sonntagsblatt: Was hinter den Raunächten steckt', url: 'https://www.sonntagsblatt.de/artikel/glaube/raunaechte-was-hinter-den-alten-braeuchen-wirklich-steckt' },
  { titel: 'Universität Innsbruck: Rauhnacht', url: 'https://www.uibk.ac.at/de/geschichte-ekw/datenbanken/feste-und-braeuche/rauhnacht/' },
  { titel: 'ZDFheute: Eisheilige und Deutscher Wetterdienst', url: 'https://www.zdfheute.de/wissen/eisheiligen-bauernregeln-wetter-prognose-100.html' },
  { titel: 'Feiertage Deutschland: Walpurgisnacht', url: 'https://www.feiertage-deutschland.de/aktionstage/walpurgisnacht/' },
  { titel: 'Land Salzburg: Karwoche', url: 'https://www.salzburg.gv.at/kultur_/Documents/SLIVK/karwoche.pdf' },
  { titel: 'Öko-Test: Rhabarber nach dem Johannistag', url: 'https://www.oekotest.de/gesundheit-medikamente/rhabarber-im-august-darf-man-ihn-noch-essen_601640_1.html' },
  { titel: 'Diözese Linz: Kräuterbuschen', url: 'https://dioezese-linz.at/mariahimmelfahrt/kraeuterbuschen-binden' },
  { titel: 'Öko-Test: Barbarazweige', url: 'https://www.oekotest.de/freizeit-technik/Barbarazweige-Anfang-Dezember-schneiden-damit-sie-an-Weihnachten-bluehen_13353_1.html' },
];
