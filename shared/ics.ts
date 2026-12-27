import { kalender, rat } from './kalender.ts';
import type { Taetigkeit } from './regeln.ts';
import { plusTage, uhr, type Datum } from './zeit.ts';

const tag = (d: Datum) => `${d.j}${String(d.m).padStart(2, '0')}${String(d.t).padStart(2, '0')}`;
const sauber = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
/** RFC 5545: Zeilen höchstens 75 Byte */
const falte = (z: string) => {
  const b = new TextEncoder().encode(z);
  if (b.length <= 75) return z;
  const teile: string[] = []; let rest = z;
  while (new TextEncoder().encode(rest).length > 73) { let n = 73; while (new TextEncoder().encode(rest.slice(0, n)).length > 73) n--; teile.push(rest.slice(0, n)); rest = rest.slice(n); }
  return [...teile, rest].join('\r\n ');
};

/** Ganztägige Termine: die besten Tage, bei Tätigkeiten ohne Bestnote die guten. */
export function alsIcs(t: Taetigkeit): string {
  const tage = kalender().tage.map((x) => ({ x, r: rat(x, t) }));
  const stufe = tage.some(({ r }) => r.some((y) => y.stufe === 2)) ? 2 : 1;
  const z = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mondkalender 2027//DE', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${sauber(`Mond: ${t.name}`)}`];
  for (const { x, r } of tage) {
    const g = r.find((y) => y.stufe === stufe);
    if (!g) continue;
    const zeit = g.von ? ` ab ${uhr(g.von)} Uhr` : g.bis ? ` bis ${uhr(g.bis)} Uhr` : '';
    z.push('BEGIN:VEVENT', `UID:${t.id}-${x.iso}@mondkalender`, 'DTSTAMP:20270101T000000Z', `DTSTART;VALUE=DATE:${tag(x.datum)}`, `DTEND;VALUE=DATE:${tag(plusTage(x.datum, 1))}`,
      `SUMMARY:${sauber(t.name + zeit)}`, `DESCRIPTION:${sauber(t.regel)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  z.push('END:VCALENDAR', '');
  return z.map(falte).join('\r\n');
}
