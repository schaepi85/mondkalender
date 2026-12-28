import { useMemo, useState } from 'react';
import { kalender, type Rat, type Tag } from '../../shared/kalender.ts';
import { ELEMENTE, ZEICHEN, type Element, type Zeichen } from '../../shared/zeichen.ts';
import { WT, uhr, wochentag } from '../../shared/zeit.ts';
import { FIGUR, PFLANZENTEIL, ZONE } from '../lib/orte.ts';
import { pfad } from '../lib/vorrat.ts';
import type { Geh } from '../lib/weg.ts';
import { Gegenstand } from './Gegenstand.tsx';
import { Karte, WORT, zeit } from './Karte.tsx';
import { einmal } from './Lichtbuehne.tsx';

const bild = (n: string) => `url(${pfad(`bild/${n}`)})`;

/** Wie im alten Bauernkalender: die Körperzone des Zeichens leuchtet an der Figur, ringsum liegt, was heute passt. */
export function Koerper({ raete, zeichen, tag, geh }: { raete: Rat[]; zeichen: Zeichen; tag: number; geh: Geh }) {
  const [wahl, setWahl] = useState<string>();
  const alle = useMemo(() => [...einmal(raete).values()], [raete]);
  const seiten = useMemo(() => {
    const s = [...alle].sort((a, b) => FIGUR[a.t.id]![0] - FIGUR[b.t.id]![0]), m = Math.ceil(s.length / 2);
    const y = (a: Rat, b: Rat) => FIGUR[a.t.id]![1] - FIGUR[b.t.id]![1];
    return [s.slice(0, m).sort(y), s.slice(m).sort(y)];
  }, [alle]);
  const zone = ZONE[zeichen.id];
  const maske = zone.map(([x, y, r]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, #000 0, #000 ${r * 70}cqh, transparent ${r * 105}cqh)`).join(', ');
  return (
    <section className="koerper">
      <h2 className="titel">Körper</h2>
      <div className="figurfeld">
        {seiten.map((s, i) => (
          <ul key={i} className={i ? 'rechts' : 'links'}>
            {s.map((r) => (
              <li key={r.t.id} data-stufe={r.stufe}>
                <button onClick={() => setWahl(r.t.id)} aria-label={`${r.t.name}: ${WORT[r.stufe]}${zeit(r) ? `, ${zeit(r)}` : ''}`}>
                  <Gegenstand id={r.t.id} /><span className="name">{r.t.name}{(zeit(r) || r.stufe < 0) && <em>{r.stufe < 0 ? 'lieber nicht' : zeit(r)}</em>}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}
        <div className="figur" role="img" aria-label={`Figur, empfindlich sind heute: ${zeichen.koerper}`}>
          {zone.map(([x, y, r], i) => <i key={i} className="schein" style={{ left: `${x * 100}%`, top: `${y * 100}%`, '--r': `${r * 100}cqh` } as React.CSSProperties} />)}
          <div className="matt" style={{ backgroundImage: bild('figur-matt') }} />
          <div className="hell" key={zeichen.id} style={{ backgroundImage: bild('figur'), maskImage: maske, WebkitMaskImage: maske }} />
        </div>
      </div>
      <p className="figurtext"><b>{zeichen.koerper}</b> sind heute empfindlich</p>
      {wahl && <Karte id={wahl} raete={raete} tag={tag} geh={geh} zu={() => setWahl(undefined)} />}
    </section>
  );
}

const PFLANZENTAGE = [['erde', 'wurzelgemuese'], ['wasser', 'blattgemuese'], ['luft', 'blumen'], ['feuer', 'fruchtgemuese']] as const;
const elementVon = (t: Tag) => ZEICHEN[t.zeichen]!.element;

function tipp(t: Tag, e: Element): string {
  if (e === 'wasser') return 'Auch ein guter Tag zum Gießen.';
  const passt = e === 'erde' ? !t.zunehmend : t.zunehmend, soll = e === 'erde' ? 'abnehmender' : 'zunehmender';
  return `${passt ? `Heute besonders gut, weil der Mond ${soll === 'abnehmender' ? 'abnimmt' : 'zunimmt'}.` : `Noch besser passt ein ${soll} Mond.`}${e === 'luft' ? ' Gießen lieber verschieben.' : ''}`;
}

/** Welcher Pflanzenteil heute zählt, was man damit anfängt und wann die anderen dran sind. */
export function Pflanze({ tag, fahre }: { tag: number; fahre: (i: number) => void }) {
  const tage = kalender().tage, t = tage[tag]!, e = elementVon(t), el = ELEMENTE[e];
  const maske = PFLANZENTEIL[e].map(([x, y, a, b]) => `radial-gradient(${a}% ${b}% at ${x}% ${y}%, #000 62%, transparent 100%)`).join(', ');
  const winter = t.datum.m >= 11 || t.datum.m === 1;
  const wechsel = t.wechsel.find((w) => ZEICHEN[w.zeichen]!.element !== e);
  const danach = wechsel && wechsel.ms > (t.start + t.ende) / 2;
  return (
    <section className="pflanze">
      <h2 className="titel">Pflanze</h2>
      <div className="pflanzenbild" role="img" aria-label={`Erdbeerpflanze, hervorgehoben: ${el.pflanze}`}>
        <div className="matt" style={{ backgroundImage: bild('pflanze-matt') }} />
        <div className="hell" key={e} style={{ backgroundImage: bild('pflanze'), maskImage: maske, WebkitMaskImage: maske }} />
      </div>
      <h3>{el.tag}{wechsel && ` ${danach ? 'bis' : 'ab'} ${uhr(wechsel.ms)}`}</h3>
      <p className="pflanzentext">{e === 'luft' ? 'Gut für alles, was schön blühen soll' : `Gut für alles, wovon du die ${el.nutzen} erntest`}: {el.beispiele}. {winter ? 'An solchen Tagen wird gesät, gesetzt und gepflegt. Im Beet ist gerade Winterpause.' : `Heute säen, setzen oder pflegen. ${tipp(t, e)}`}</p>
      <ul className="pflanzentage">
        {PFLANZENTAGE.map(([x, id]) => {
          const i = x === e ? tag : tage.findIndex((y, n) => n > tag && elementVon(y) === x), d = tage[i]?.datum;
          return <li key={x}><button aria-current={x === e ? 'date' : undefined} disabled={x === e || !d} onClick={() => fahre(i)}><Gegenstand id={id} /><b>{ELEMENTE[x].tag}</b><span>{x === e ? 'heute' : d ? `${WT[wochentag(d)]} ${d.t}.${d.m}.` : 'erst 2028'}</span></button></li>;
        })}
      </ul>
    </section>
  );
}
