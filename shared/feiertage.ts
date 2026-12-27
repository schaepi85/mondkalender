import { iso, plusTage, type Datum } from './zeit.ts';

/** Ostersonntag nach Gauß/Butcher. */
export function ostern(j: number): Datum {
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return { j, m: Math.floor(n / 31), t: (n % 31) + 1 };
}

/** Bundesweite Feiertage und Tage, die im Kalender üblich sind. */
export function feiertage(j: number): Map<string, string> {
  const o = ostern(j);
  const heiligabend = new Date(Date.UTC(j, 11, 24)).getUTCDay();
  const vierterAdvent = 24 - heiligabend;
  const fest = (m: number, t: number): Datum => ({ j, m, t });
  const liste: [Datum, string][] = [
    [fest(1, 1), 'Neujahr'], [fest(1, 6), 'Heilige Drei Könige'], [fest(2, 2), 'Lichtmess'], [fest(2, 14), 'Valentinstag'],
    [plusTage(o, -48), 'Rosenmontag'], [plusTage(o, -46), 'Aschermittwoch'], [plusTage(o, -2), 'Karfreitag'], [o, 'Ostersonntag'], [plusTage(o, 1), 'Ostermontag'],
    [fest(5, 1), 'Tag der Arbeit'], [plusTage(o, 39), 'Christi Himmelfahrt'], [plusTage(o, 49), 'Pfingstsonntag'], [plusTage(o, 50), 'Pfingstmontag'], [plusTage(o, 60), 'Fronleichnam'],
    [fest(6, 24), 'Johannistag'], [fest(6, 27), 'Siebenschläfer'], [fest(8, 15), 'Mariä Himmelfahrt'], [fest(10, 3), 'Tag der Deutschen Einheit'],
    [fest(10, 31), 'Reformationstag'], [fest(11, 1), 'Allerheiligen'], [fest(11, 11), 'Martinstag'], [fest(12, 6), 'Nikolaus'],
    [plusTage(fest(12, vierterAdvent), -21), '1. Advent'], [plusTage(fest(12, vierterAdvent), -14), '2. Advent'], [plusTage(fest(12, vierterAdvent), -7), '3. Advent'], [fest(12, vierterAdvent), '4. Advent'],
    [fest(12, 24), 'Heiligabend'], [fest(12, 25), '1. Weihnachtstag'], [fest(12, 26), '2. Weihnachtstag'], [fest(12, 31), 'Silvester'],
  ];
  const aus = new Map<string, string>();
  for (const [d, n] of liste) aus.set(iso(d), aus.has(iso(d)) ? `${aus.get(iso(d))}, ${n}` : n);
  return aus;
}
