/** Mitteleuropäische Zeit ohne Intl-Aufrufe in heißen Schleifen. */
export const STUNDE = 3600_000;
export const TAG = 24 * STUNDE;

const letzterSonntag = (jahr: number, monat: number) => {
  const d = new Date(Date.UTC(jahr, monat + 1, 0));
  return Date.UTC(jahr, monat, d.getUTCDate() - d.getUTCDay(), 1);
};

export function versatz(ms: number): number {
  const jahr = new Date(ms).getUTCFullYear();
  return ms >= letzterSonntag(jahr, 2) && ms < letzterSonntag(jahr, 9) ? 2 * STUNDE : STUNDE;
}

export interface Datum { j: number; m: number; t: number }

export const zuDatum = (ms: number): Datum => {
  const d = new Date(ms + versatz(ms));
  return { j: d.getUTCFullYear(), m: d.getUTCMonth() + 1, t: d.getUTCDate() };
};

const zwei = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Datum) => `${d.j}-${zwei(d.m)}-${zwei(d.t)}`;
export const vonIso = (s: string): Datum => {
  const [j, m, t] = s.split('-').map(Number) as [number, number, number];
  return { j, m, t };
};

/** Mitternacht Ortszeit als UTC-Millisekunden. */
export const mitternacht = (d: Datum): number => {
  const roh = Date.UTC(d.j, d.m - 1, d.t);
  return roh - versatz(roh - STUNDE);
};

export const plusTage = (d: Datum, n: number): Datum => {
  const x = new Date(Date.UTC(d.j, d.m - 1, d.t + n));
  return { j: x.getUTCFullYear(), m: x.getUTCMonth() + 1, t: x.getUTCDate() };
};

/** 0 = Montag … 6 = Sonntag */
export const wochentag = (d: Datum) => (new Date(Date.UTC(d.j, d.m - 1, d.t)).getUTCDay() + 6) % 7;
export const tageImMonat = (j: number, m: number) => new Date(Date.UTC(j, m, 0)).getUTCDate();

export const WOCHENTAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const uhr = (ms: number): string => {
  const d = new Date(Math.round(ms / 60_000) * 60_000 + versatz(ms));
  return `${d.getUTCHours()}:${zwei(d.getUTCMinutes())}`;
};
export const kurz = (d: Datum) => `${WT[wochentag(d)]}, ${d.t}. ${MONATE[d.m - 1]}`;

/** Uhrzeit in Worten, für alles, was niemand auf die Minute plant */
export const tageszeit = (ms: number): string => { const h = Number(uhr(ms).split(':')[0]); return h < 10 ? 'früh' : h < 12 ? 'Vormittag' : h < 14 ? 'Mittag' : h < 17 ? 'Nachmittag' : 'Abend'; };
