import { describe, expect, it } from 'vitest';
import { kalender } from '../shared/kalender.ts';
import { ORTE, aufUndUnter, zeichenwechsel } from '../shared/himmel.ts';
import { ZEICHEN } from '../shared/zeichen.ts';
import { iso, mitternacht, uhr, zuDatum } from '../shared/zeit.ts';

const minuten = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h! * 60 + m!; };
const nahe = (ms: number, tag: string, zeit: string, toleranz: number) => {
  const [j, m, t] = tag.split('-').map(Number);
  const soll = mitternacht({ j: j!, m: m!, t: t! }) + minuten(zeit) * 60_000;
  return Math.abs(ms - soll) / 60_000 <= toleranz + 0.5;
};

/** Veröffentlicht von sterngucker.de (JPL-Ephemeride DE421), abgerufen am 27.12.2026 */
const PHASEN = `01-07 21:24 neu|01-15 21:34 erstes|01-22 13:17 voll|01-29 11:55 letztes|02-06 16:56 neu|02-14 08:58 erstes|02-21 00:23 voll|02-28 06:16 letztes
03-08 10:29 neu|03-15 17:25 erstes|03-22 11:43 voll|03-30 02:53 letztes|04-07 01:51 neu|04-14 00:56 erstes|04-21 00:27 voll|04-28 22:17 letztes
05-06 12:58 neu|05-13 06:43 erstes|05-20 12:59 voll|05-28 15:57 letztes|06-04 21:40 neu|06-11 12:56 erstes|06-19 02:44 voll|06-27 06:54 letztes
07-04 05:02 neu|07-10 20:39 erstes|07-18 17:44 voll|07-26 18:54 letztes|08-02 12:05 neu|08-09 06:54 erstes|08-17 09:28 voll|08-25 04:27 letztes|08-31 19:41 neu
09-07 20:31 erstes|09-16 01:03 voll|09-23 12:20 letztes|09-30 04:36 neu|10-07 13:47 erstes|10-15 15:47 voll|10-22 19:29 letztes|10-29 15:36 neu
11-06 09:00 erstes|11-14 04:25 voll|11-21 01:48 letztes|11-28 04:24 neu|12-06 06:22 erstes|12-13 17:08 voll|12-20 10:10 letztes|12-27 21:12 neu`.split(/[|\n]/);

/** Veröffentlicht von rhythmofnature.net für Januar 2027 */
const WECHSEL = `01 11:15 Skorpion|03 21:56 Schütze|06 10:17 Steinbock|08 23:10 Wassermann|11 11:35 Fische|13 22:13 Widder|16 5:43 Stier|18 9:33 Zwillinge
20 10:21 Krebs|22 9:46 Löwe|24 9:45 Jungfrau|26 12:12 Waage|28 18:20 Skorpion|31 4:13 Schütze`.split(/[|\n]/);

describe('Himmelsmechanik gegen veröffentlichte Werte', () => {
  const k = kalender();
  it('trifft alle 49 Mondphasen 2027 auf höchstens eine Minute', () => {
    const eigene = k.phasen.filter((p) => zuDatum(p.ms).j === 2027);
    expect(eigene).toHaveLength(PHASEN.length);
    PHASEN.forEach((zeile, i) => {
      const [tag, zeit, art] = zeile.split(' ');
      expect(eigene[i]!.art).toBe(art);
      expect(nahe(eigene[i]!.ms, `2027-${tag}`, zeit!, 1), `${zeile} gegen ${uhr(eigene[i]!.ms)}`).toBe(true);
    });
  });
  it('trifft alle Zeichenwechsel im Januar 2027 auf höchstens zwei Minuten', () => {
    const eigene = k.wechsel.filter((w) => iso(zuDatum(w.ms)).startsWith('2027-01'));
    expect(eigene).toHaveLength(WECHSEL.length);
    WECHSEL.forEach((zeile, i) => {
      const [tag, zeit, name] = zeile.split(' ');
      expect(ZEICHEN[eigene[i]!.zeichen]!.name).toBe(name);
      expect(nahe(eigene[i]!.ms, `2027-01-${tag}`, zeit!, 2), `${zeile} gegen ${uhr(eigene[i]!.ms)}`).toBe(true);
    });
  });
  it('stimmt mit den Uhrzeiten des Papierkalenders 2026 überein', () => {
    const w = zeichenwechsel(Date.UTC(2026, 11, 18), Date.UTC(2026, 11, 27));
    const soll = [['2026-12-21', '23:27'], ['2026-12-23', '22:59'], ['2026-12-25', '22:13']] as const;
    for (const [tag, zeit] of soll) expect(w.some((x) => nahe(x.ms, tag, zeit, 1)), `${tag} ${zeit}`).toBe(true);
  });
  it('Mondaufgang am 21. Februar 2027 wie bei starwalk.space, auf drei Minuten', () => {
    const t = k.tage[k.index.get('2027-02-21')!]!;
    const soll = { Berlin: '18:31', München: '18:42', Hamburg: '18:44', Köln: '18:59' };
    for (const [name, zeit] of Object.entries(soll)) {
      const auf = aufUndUnter('mond', t.start, t.ende, ORTE.find((o) => o.name === name)!).auf!;
      expect(nahe(auf, '2027-02-21', zeit, 3), `${name} ${zeit} gegen ${uhr(auf)}`).toBe(true);
    }
  });
  it('hat 365 lückenlose Tage, auch über die Zeitumstellung', () => {
    expect(k.tage).toHaveLength(365);
    k.tage.forEach((t, i) => {
      if (i) expect(t.start).toBe(k.tage[i - 1]!.ende);
      expect(t.abschnitte[0]!.von).toBe(t.start);
      expect(t.abschnitte.at(-1)!.bis).toBe(t.ende);
    });
    const dauer = (d: string) => { const t = k.tage[k.index.get(d)!]!; return (t.ende - t.start) / 3600_000; };
    expect(dauer('2027-03-28')).toBe(23);
    expect(dauer('2027-10-31')).toBe(25);
  });
});
