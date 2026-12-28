import { useEffect, useRef, useState } from 'react';
import { monatsTage, type Tag } from '../../shared/kalender.ts';
import { MONATE } from '../../shared/zeit.ts';
import type { Geh, Weg } from '../lib/weg.ts';
import { Filterzeile } from '../ui/Filterzeile.tsx';
import { BESONDERE } from '../../shared/besondere.ts';
import { Kacheln } from '../ui/Besonders.tsx';
import { Reihe } from '../ui/Reihe.tsx';
import { Wahl } from '../ui/Wahl.tsx';

const teile = (tage: (Tag | null)[], n: number) => Array.from({ length: Math.ceil(tage.length / n) }, (_, i) => { const r = tage.slice(i * n, i * n + n); while (r.length < n) r.push(null); return r; });
const reihen = Array.from({ length: 12 }, (_, i) => monatsTage(i + 1));

export function JahrSicht({ filter, geh, ersetze }: { filter?: string; geh: Geh; ersetze: (w: Weg) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Zellen bleiben tippbar: je nach Breite stehen 31, 16 oder 8 Tage in einer Reihe
  const [n, setN] = useState(() => (innerWidth > 1080 ? 31 : innerWidth > 640 ? 16 : 8));
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { const b = e!.contentRect.width; setN(b > 1000 ? 31 : b > 600 ? 16 : 8); });
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);
  return (
    <main className="seite jahr">
      <Wahl wert={filter} onWahl={(t) => ersetze({ sicht: 'jahr', t })} />
      {filter ? <Filterzeile id={filter} geh={geh} /> : <p className="einleitung"><span className="legende elemente"><span><i className="muster feuer" />Feuer, Frucht</span><span><i className="muster erde" />Erde, Wurzel</span><span><i className="muster luft" />Luft, Blüte</span><span><i className="muster wasser" />Wasser, Blatt</span></span></p>}
      <div className="monate" ref={ref} data-n={n}>
        {reihen.map((tage, i) => (
          <section key={i}>
            <h2 style={{ backgroundImage: `url(${import.meta.env.BASE_URL}bild/klein-monat-${i + 1}.webp)` }}><button onClick={() => geh({ sicht: 'monat', monat: i + 1, t: filter })}><span>{MONATE[i]}</span></button></h2>
            <div>{teile(tage, n).map((r, j) => <Reihe key={`${n}-${j}`} tage={r} filter={filter} geh={geh} />)}</div>
          </section>
        ))}
      </div>
      {!filter && <><h2 className="titel">Besondere Tage</h2><Kacheln liste={BESONDERE} geh={geh} /></>}
    </main>
  );
}
