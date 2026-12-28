import {
  Body, Observer, SearchRiseSet, SearchMoonPhase, SearchLunarApsis, NextLunarApsis, EclipticGeoMoon, GeoMoon, MoonPhase,
  Illumination, Libration, EquatorFromVector, MakeTime, SearchLocalSolarEclipse, RotateVector, Rotation_EQJ_EQD,
  Seasons,
} from 'astronomy-engine';
import { TAG } from './zeit.ts';

/** Beginn der vier Jahreszeiten */
export const jahreszeiten = (j: number): { ms: number; name: string }[] => {
  const s = Seasons(j);
  return [[s.mar_equinox, 'Frühlingsanfang, Tag und Nacht sind fast gleich lang'], [s.jun_solstice, 'Sommersonnenwende, der längste Tag'], [s.sep_equinox, 'Herbstanfang, Tag und Nacht sind fast gleich lang'], [s.dec_solstice, 'Wintersonnenwende, die längste Nacht']].map(([t, name]) => ({ ms: (t as { date: Date }).date.getTime(), name: name as string }));
};

export const JAHR = 2027;

/**
 * Mondphasen sind über die scheinbare Länge der Sonne definiert, also mit Aberration (20,49″).
 * astronomy-engine rechnet ohne, das verschiebt jede Phase um rund 40 Sekunden.
 */
const ABERRATION = 20.49 / 3600;

export interface Mondstand {
  /** ekliptikale Länge des Datums, 0–360 */
  laenge: number;
  zeichen: number;
  /** Elongation 0 = Neumond, 90 = erstes Viertel, 180 = Vollmond */
  phase: number;
  zunehmend: boolean;
  deklination: number;
}

export const laenge = (ms: number) => EclipticGeoMoon(new Date(ms)).lon;

export function mondstand(ms: number): Mondstand {
  const zeit = MakeTime(new Date(ms));
  const lon = EclipticGeoMoon(zeit).lon;
  const phase = (MoonPhase(zeit) + ABERRATION) % 360;
  return { laenge: lon, zeichen: Math.floor(lon / 30) % 12, phase, zunehmend: phase < 180, deklination: deklination(ms) };
}

export function deklination(ms: number): number {
  const zeit = MakeTime(new Date(ms));
  return EquatorFromVector(RotateVector(Rotation_EQJ_EQD(zeit), GeoMoon(zeit))).dec;
}

export const beleuchtung = (ms: number) => Illumination(Body.Moon, new Date(ms)).phase_fraction;
export const libration = (ms: number) => {
  const l = Libration(new Date(ms));
  return { lat: l.elat, lon: l.elon, km: l.dist_km };
};

export interface Wechsel { ms: number; zeichen: number }

/** Alle Zeichenwechsel im Zeitraum, auf die Sekunde genau per Bisektion. */
export function zeichenwechsel(von: number, bis: number): Wechsel[] {
  const aus: Wechsel[] = [];
  const schritt = TAG / 4;
  let a = von;
  let za = Math.floor(laenge(a) / 30);
  while (a < bis) {
    const b = a + schritt;
    const zb = Math.floor(laenge(b) / 30);
    if (zb !== za) {
      let lo = a, hi = b;
      while (hi - lo > 500) {
        const mitte = (lo + hi) / 2;
        if (Math.floor(laenge(mitte) / 30) === za) lo = mitte; else hi = mitte;
      }
      aus.push({ ms: hi, zeichen: zb });
      za = zb;
    }
    a = b;
  }
  return aus;
}

export type PhasenArt = 'neu' | 'erstes' | 'voll' | 'letztes';
export interface Phase { ms: number; art: PhasenArt }

export function phasen(von: number, bis: number): Phase[] {
  const arten: PhasenArt[] = ['neu', 'erstes', 'voll', 'letztes'];
  const aus: Phase[] = [];
  arten.forEach((art, i) => {
    let t = von;
    for (;;) {
      const f = SearchMoonPhase((i * 90 - ABERRATION + 360) % 360, new Date(t), 40);
      if (!f || f.date.getTime() >= bis) break;
      aus.push({ ms: f.date.getTime(), art });
      t = f.date.getTime() + 20 * TAG;
    }
  });
  return aus.sort((x, y) => x.ms - y.ms);
}

export interface Apside { ms: number; nah: boolean; km: number }
export function apsiden(von: number, bis: number): Apside[] {
  const aus: Apside[] = [];
  let a = SearchLunarApsis(new Date(von));
  while (a.time.date.getTime() < bis) {
    aus.push({ ms: a.time.date.getTime(), nah: a.kind === 0, km: a.dist_km });
    a = NextLunarApsis(a);
  }
  return aus;
}

export interface Ort { name: string; lat: number; lon: number }
export const ORTE: Ort[] = [
  { name: 'Kassel (Mitte Deutschlands)', lat: 51.31, lon: 9.49 },
  { name: 'Berlin', lat: 52.52, lon: 13.4 }, { name: 'Bremen', lat: 53.08, lon: 8.8 }, { name: 'Dortmund', lat: 51.51, lon: 7.47 },
  { name: 'Dresden', lat: 51.05, lon: 13.74 }, { name: 'Erfurt', lat: 50.98, lon: 11.03 }, { name: 'Frankfurt am Main', lat: 50.11, lon: 8.68 },
  { name: 'Freiburg', lat: 47.99, lon: 7.85 }, { name: 'Hamburg', lat: 53.55, lon: 9.99 }, { name: 'Hannover', lat: 52.37, lon: 9.73 },
  { name: 'Kiel', lat: 54.32, lon: 10.14 }, { name: 'Köln', lat: 50.94, lon: 6.96 }, { name: 'Leipzig', lat: 51.34, lon: 12.37 },
  { name: 'München', lat: 48.14, lon: 11.58 }, { name: 'Nürnberg', lat: 49.45, lon: 11.08 }, { name: 'Rostock', lat: 54.09, lon: 12.1 },
  { name: 'Saarbrücken', lat: 49.24, lon: 7.0 }, { name: 'Stuttgart', lat: 48.78, lon: 9.18 }, { name: 'Wien', lat: 48.21, lon: 16.37 }, { name: 'Zürich', lat: 47.37, lon: 8.54 },
];

/** Auf- oder Untergang innerhalb eines Kalendertags, sonst null (kommt beim Mond etwa einmal im Monat vor). */
export function aufUndUnter(koerper: 'mond' | 'sonne', start: number, ende: number, ort: Ort) {
  const b = koerper === 'mond' ? Body.Moon : Body.Sun;
  const beob = new Observer(ort.lat, ort.lon, 150);
  const such = (r: 1 | -1) => {
    const f = SearchRiseSet(b, beob, r, new Date(start), (ende - start) / TAG);
    return f ? f.date.getTime() : null;
  };
  return { auf: such(1), unter: such(-1) };
}

/** Sonnenfinsternis am 2. August 2027, wie sie am gewählten Ort zu sehen ist. */
export function sonnenfinsternis(ort: Ort) {
  const f = SearchLocalSolarEclipse(new Date(Date.UTC(JAHR, 6, 25)), new Observer(ort.lat, ort.lon, 150));
  return { beginn: f.partial_begin.time.date.getTime(), hoehe: f.peak.time.date.getTime(), ende: f.partial_end.time.date.getTime(), bedeckt: f.obscuration };
}

