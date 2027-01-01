import { JAHR, apsiden, mondstand, phasen, zeichenwechsel, type Apside, type Phase, type Wechsel } from './himmel.ts';
import { TAETIGKEITEN, bewerte, type Lage, type Stufe, type Taetigkeit } from './regeln.ts';
import { TAG, iso, mitternacht, plusTage, tageImMonat, wochentag, zuDatum, type Datum } from './zeit.ts';
import { sperre } from './besondere.ts';
import { feiertage } from './feiertage.ts';

const STUNDE = 3600_000, TAG_VON = 8 * STUNDE, TAG_BIS = 20 * STUNDE;
const GANZ = 2 / 3 - 1e-9, HALB = 1 / 3;
/** Wie viel einer Spanne zwischen 8 und 20 Uhr liegt */
const wach = (start: number, von: number, bis: number) => Math.max(0, Math.min(bis, start + TAG_BIS) - Math.max(von, start + TAG_VON));

/** Abschnitt, in dem Zeichen und Mondrichtung gleich bleiben. */
export interface Abschnitt { von: number; bis: number; zeichen: number; zunehmend: boolean }

export interface Ereignis { ms: number; text: string; art: PhasenEreignis | 'nah' | 'fern' }
type PhasenEreignis = Phase['art'];

export interface Tag {
  datum: Datum;
  iso: string;
  start: number;
  ende: number;
  abschnitte: Abschnitt[];
  /** Zeichen, das zwischen 8 und 20 Uhr am längsten gilt */
  zeichen: number;
  zunehmend: boolean;
  wechsel: Wechsel[];
  phase?: Phase;
  apside?: Apside;
  feiertag?: string;
  /** Mond am Mittag */
  mittag: { phase: number; deklination: number };
  lagen: { abschnitt: Abschnitt; lage: Lage }[];
}

export interface Kalender {
  jahr: number;
  von: number;
  bis: number;
  wechsel: Wechsel[];
  phasen: Phase[];
  apsiden: Apside[];
  abschnitte: Abschnitt[];
  tage: Tag[];
  index: Map<string, number>;
}

let speicher: Kalender | undefined;

export function kalender(): Kalender {
  if (speicher) return speicher;
  const von = mitternacht({ j: JAHR - 1, m: 12, t: 20 });
  const bis = mitternacht({ j: JAHR + 1, m: 1, t: 12 });
  const w = zeichenwechsel(von, bis);
  const p = phasen(von - 2 * TAG, bis + 20 * TAG);
  const a = apsiden(von, bis);

  const grenzen = [von, ...w.map((x) => x.ms), ...p.filter((x) => (x.art === 'neu' || x.art === 'voll') && x.ms > von && x.ms < bis).map((x) => x.ms), bis].sort((x, y) => x - y);
  const abschnitte: Abschnitt[] = [];
  for (let i = 0; i < grenzen.length - 1; i++) {
    const s = mondstand((grenzen[i]! + grenzen[i + 1]!) / 2);
    abschnitte.push({ von: grenzen[i]!, bis: grenzen[i + 1]!, zeichen: s.zeichen, zunehmend: s.zunehmend });
  }

  const frei = feiertage(JAHR);
  const tage: Tag[] = [];
  let d: Datum = { j: JAHR, m: 1, t: 1 };
  while (d.j === JAHR) {
    const start = mitternacht(d);
    const ende = mitternacht(plusTage(d, 1));
    const im = (ms: number) => ms >= start && ms < ende;
    const teile = abschnitte.filter((x) => x.von < ende && x.bis > start).map((x) => ({ ...x, von: Math.max(x.von, start), bis: Math.min(x.bis, ende) }));
    const phase = p.find((x) => im(x.ms));
    const vollNaechste = p.find((x) => x.art === 'voll' && x.ms >= ende);
    const vorVollmond = phase?.art !== 'voll' && !!vollNaechste && vollNaechste.ms - ende < 2 * TAG;
    const dauer = new Map<number, number>();
    teile.forEach((x) => dauer.set(x.zeichen, (dauer.get(x.zeichen) ?? 0) + wach(start, x.von, x.bis)));
    const zeichen = [...dauer].sort((x, y) => y[1] - x[1])[0]![0];
    const mitte = mondstand((start + ende) / 2);
    const freitag = wochentag(d) === 4;
    tage.push({
      datum: d, iso: iso(d), start, ende, abschnitte: teile, zeichen, zunehmend: mitte.zunehmend,
      wechsel: w.filter((x) => im(x.ms)), phase, apside: a.find((x) => im(x.ms)), feiertag: frei.get(iso(d)),
      mittag: { phase: mitte.phase, deklination: mitte.deklination },
      lagen: teile.map((abschnitt) => ({
        abschnitt,
        lage: { zeichen: abschnitt.zeichen, zunehmend: abschnitt.zunehmend, vollmondtag: phase?.art === 'voll', neumondtag: phase?.art === 'neu', vorVollmond, freitag },
      })),
    });
    d = plusTage(d, 1);
  }
  speicher = { jahr: JAHR, von, bis, wechsel: w, phasen: p, apsiden: a, abschnitte, tage, index: new Map(tage.map((t, i) => [t.iso, i])) };
  return speicher;
}

export type { Stufe };
export interface Spanne { von: number; bis: number; stufe: Stufe }

/** Bewertung einer Tätigkeit über den Tag, benachbarte gleiche Abschnitte verschmolzen. */
export function spannen(tag: Tag, t: Taetigkeit): Spanne[] {
  const aus: Spanne[] = [];
  for (const { abschnitt, lage } of tag.lagen) {
    const stufe = bewerte(t, lage);
    const letzte = aus.at(-1);
    if (letzte && letzte.stufe === stufe) letzte.bis = abschnitt.bis;
    else aus.push({ von: abschnitt.von, bis: abschnitt.bis, stufe });
  }
  return aus;
}

/** So genau lässt sich ein Tag planen: ganz, vormittags oder nachmittags. */
export type Teil = 'vormittags' | 'nachmittags';
export interface Rat { t: Taetigkeit; stufe: Stufe; /** fehlt, wenn es für den ganzen Tag gilt */ teil?: Teil; /** Brauch, der den Mond aussticht */ grund?: string }

/** Ein Urteil je Tätigkeit und Tag. Es zählt die Zeit von 8 bis 20 Uhr: Was zwei Drittel davon gilt, gilt für den Tag.
 *  Besonders Gutes, das wegen eines Zeichenwechsels am Mittag nur rund den halben Tag passt, steht mit „vormittags“ oder „nachmittags“ da. Alles Kürzere fällt weg. */
export function rat(tag: Tag, t: Taetigkeit): Rat[] {
  if (t.zeit && (tag.datum.m < t.zeit[0] || tag.datum.m > t.zeit[1])) return [];
  const grund = sperre(tag.datum, t.id);
  if (grund) return [{ t, stufe: -1, grund }];
  const s = spannen(tag, t);
  const anteil = (passt: (x: Stufe) => boolean) => s.reduce((n, x) => n + (passt(x.stufe) ? wach(tag.start, x.von, x.bis) : 0), 0) / (TAG_BIS - TAG_VON);
  const best = anteil((x) => x === 2);
  if (best >= GANZ) return [{ t, stufe: 2 }];
  if (best >= HALB && mittagswechsel(tag)) return [{ t, stufe: 2, teil: s.some((x) => x.stufe === 2 && x.von <= tag.start + TAG_VON) ? 'vormittags' : 'nachmittags' }];
  if (anteil((x) => x > 0) >= GANZ) return [{ t, stufe: 1 }];
  if (anteil((x) => x === -1) >= GANZ) return [{ t, stufe: -1 }];
  return [];
}

export const tagesrat = (tag: Tag): Rat[] => TAETIGKEITEN.flatMap((t) => rat(tag, t));
export const tagesstufe = (tag: Tag, t: Taetigkeit): Stufe => rat(tag, t)[0]?.stufe ?? 0;

/** Wechselt der Mond mitten am Tag das Zeichen, zwischen 12 und 16 Uhr, zerfällt der Tag in zwei Hälften. */
export const mittagswechsel = (tag: Tag): Wechsel | undefined => tag.wechsel.find((w) => w.ms > tag.start + 12 * STUNDE && w.ms < tag.start + 16 * STUNDE);

export function heuteIndex(jetzt = Date.now()): number | undefined {
  return kalender().index.get(iso(zuDatum(jetzt)));
}

export const monatsTage = (m: number) => {
  const k = kalender();
  const erster = k.index.get(iso({ j: JAHR, m, t: 1 }))!;
  return k.tage.slice(erster, erster + tageImMonat(JAHR, m));
};
