import { describe, expect, it } from 'vitest';
import { kalender, rat, tagesstufe } from '../shared/kalender.ts';
import { QUELLEN, TAETIGKEITEN, bewerte, taetigkeit, type Lage } from '../shared/regeln.ts';
import { zeichenIndex, type ZeichenId } from '../shared/zeichen.ts';
import { feiertage } from '../shared/feiertage.ts';

const lage = (z: ZeichenId, mond: 'zu' | 'ab', mehr: Partial<Lage> = {}): Lage => ({ zeichen: zeichenIndex(z), zunehmend: mond === 'zu', vollmondtag: false, neumondtag: false, vorVollmond: false, freitag: false, ...mehr });
const stufe = (id: string, l: Lage) => bewerte(taetigkeit(id)!, l);
const tag = (iso: string) => { const k = kalender(); return k.tage[k.index.get(iso)!]!; };

describe('Regelwerk gegen die Blätter des Papierkalenders', () => {
  it('Jungfrau, abnehmend (7./8. Januar 2026)', () => {
    const l = lage('jungfrau', 'ab');
    for (const id of ['haare-schneiden', 'dauerwelle', 'nagelpflege', 'waesche-waschen', 'malen', 'duengen', 'umtopfen', 'jaeten', 'zahnarzt', 'wurzelgemuese', 'schaedlinge', 'hausputz']) expect(stufe(id, l), id).toBeGreaterThan(0);
    for (const id of ['lueften', 'einkochen', 'ernten']) expect(stufe(id, l), id).toBe(-1);
  });
  it('Krebs am Vollmondtag (24. Dezember 2026)', () => {
    const l = lage('krebs', 'ab', { vollmondtag: true });
    for (const id of ['waesche-waschen', 'fenster-putzen', 'giessen', 'rasen', 'blattgemuese', 'leicht-essen', 'nagelpflege']) expect(stufe(id, l), id).toBeGreaterThan(0);
    for (const id of ['haare-schneiden', 'malen', 'eingriffe', 'ernten', 'einkochen']) expect(stufe(id, l), id).toBe(-1);
  });
  it('Zwillinge, zunehmend (22./23. Dezember 2026)', () => {
    const l = lage('zwillinge', 'zu');
    for (const id of ['lueften', 'backen', 'gesichtspflege', 'haare-faerben', 'umraeumen', 'blumen', 'eingewachsene-naegel']) expect(stufe(id, l), id).toBeGreaterThan(0);
    for (const id of ['giessen', 'duengen']) expect(stufe(id, l), id).toBe(-1);
  });
  it('Stier, zunehmend (20./21. Dezember 2026)', () => {
    const l = lage('stier', 'zu');
    for (const id of ['haare-faerben', 'gesichtspflege', 'umraeumen']) expect(stufe(id, l), id).toBeGreaterThan(0);
    for (const id of ['duengen', 'lueften']) expect(stufe(id, l), id).toBe(-1);
  });
});

describe('Regelwerk gegen veröffentlichte Kalender für 2027', () => {
  it('Haare schneiden im Januar: 22. bis 26. sehr günstig, Krebs und Fische nicht (mondzahl.de)', () => {
    const t = taetigkeit('haare-schneiden')!;
    for (const d of ['22', '23', '24', '25', '26']) expect(tagesstufe(tag(`2027-01-${d}`), t), d).toBe(2);
    for (const d of ['12', '13', '21']) expect(tagesstufe(tag(`2027-01-${d}`), t), d).toBe(-1);
  });
  it('Haarschnitt-Fenster Februar bis Juni enthalten die Termine von nicolehusermann.ch', () => {
    const t = taetigkeit('haare-schneiden')!;
    for (const d of ['02-20', '02-21', '03-20', '03-21', '04-16', '04-17', '05-13', '05-14', '06-09', '06-10', '06-11']) expect(tagesstufe(tag(`2027-${d}`), t), d).toBe(2);
  });
  it('gibt je Tätigkeit und Tag höchstens ein Urteil, geteilte Tage nur bei einem Wechsel am Mittag', () => {
    const geteilt = new Set<string>();
    for (const x of kalender().tage) for (const t of TAETIGKEITEN) {
      const r = rat(x, t); expect(r.length).toBeLessThanOrEqual(1);
      if (r[0]?.teil) { expect(r[0].stufe).toBe(2); geteilt.add(x.iso); }
    }
    expect(geteilt.size).toBeGreaterThan(10); expect(geteilt.size).toBeLessThan(35);
  });
});

describe('Datenpflege', () => {
  it('jede Tätigkeit hat eindeutige Kennung, Regel und belegte Quelle', () => {
    expect(new Set(TAETIGKEITEN.map((t) => t.id)).size).toBe(TAETIGKEITEN.length);
    for (const t of TAETIGKEITEN) { expect(t.quellen.length, t.id).toBeGreaterThan(0); t.quellen.forEach((q) => expect(QUELLEN[q]).toBeDefined()); }
  });
  it('kennt die Feiertage 2027', () => {
    const f = feiertage(2027);
    expect(f.get('2027-03-28')).toBe('Ostersonntag');
    expect(f.get('2027-05-06')).toBe('Christi Himmelfahrt');
    expect(f.get('2027-05-17')).toBe('Pfingstmontag');
    expect(f.get('2027-11-28')).toBe('1. Advent');
    expect(f.get('2027-12-19')).toBe('4. Advent');
  });

  it('Gartenrat bleibt in der Gartenzeit', () => {
    for (const x of kalender().tage) for (const id of ['rasen', 'fruchtgemuese', 'schaedlinge']) {
      const t = taetigkeit(id)!;
      if (x.datum.m < t.zeit![0] || x.datum.m > t.zeit![1]) expect(tagesstufe(x, t), `${x.iso} ${id}`).toBe(0);
    }
  });

  it('Brauchtage gehen vor dem Mond', () => {
    for (const d of ['01-01', '01-06', '03-25', '03-26', '12-24', '12-31']) expect(tagesstufe(tag(`2027-${d}`), taetigkeit('waesche-waschen')!), d).toBe(-1);
    for (const d of ['05-11', '05-15']) expect(rat(tag(`2027-${d}`), taetigkeit('fruchtgemuese')!)[0]?.grund, d).toContain('Eisheilige');
    expect(rat(tag('2027-05-16'), taetigkeit('fruchtgemuese')!)[0]?.grund).toBeUndefined();
    expect(rat(tag('2027-01-07'), taetigkeit('waesche-waschen')!)[0]?.grund).toBeUndefined();
  });
});
