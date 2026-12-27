import { useMemo, useState } from 'react';
import type { Rat } from '../../shared/kalender.ts';
import { ELEMENTE, type Zeichen } from '../../shared/zeichen.ts';
import { FIGUR, PFLANZENTEIL, ZONE } from '../lib/orte.ts';
import type { Geh } from '../lib/weg.ts';
import { Gegenstand } from './Gegenstand.tsx';
import { Karte, WORT, zeit } from './Karte.tsx';
import { einmal } from './Lichtbuehne.tsx';

const bild = (n: string) => `url(${import.meta.env.BASE_URL}bild/${n}.webp)`;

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
  const maske = zone.map(([x, y, r]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, #000 0, #000 ${r * 190}px, transparent ${r * 700}px)`).join(', ');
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
          <div className="matt" style={{ backgroundImage: bild('figur') }} />
          <div className="hell" key={zeichen.id} style={{ backgroundImage: bild('figur'), maskImage: maske, WebkitMaskImage: maske }} />
        </div>
      </div>
      <p className="figurtext"><b>{zeichen.koerper}</b> sind heute empfindlich</p>
      {wahl && <Karte id={wahl} raete={raete} tag={tag} geh={geh} zu={() => setWahl(undefined)} />}
    </section>
  );
}

/** Welcher Pflanzenteil heute zählt: Wurzel, Blatt, Blüte oder Frucht. */
export function Pflanze({ zeichen }: { zeichen: Zeichen }) {
  const el = ELEMENTE[zeichen.element];
  const maske = PFLANZENTEIL[zeichen.element].map(([x, y, a, b]) => `radial-gradient(${a}% ${b}% at ${x}% ${y}%, #000 62%, transparent 100%)`).join(', ');
  return (
    <section className="pflanze">
      <h2 className="titel">Pflanze</h2>
      <div className="pflanzenbild" role="img" aria-label={`Erdbeerpflanze, hervorgehoben: ${el.pflanze}`}>
        <div className="matt" style={{ backgroundImage: bild('pflanze') }} />
        <div className="hell" key={zeichen.element} style={{ backgroundImage: bild('pflanze'), maskImage: maske, WebkitMaskImage: maske }} />
      </div>
      <h3>{el.tag}</h3>
    </section>
  );
}
