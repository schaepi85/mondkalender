import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { monatsTage, type Tag } from '../../shared/kalender.ts';
import { JAHR, type Ort } from '../../shared/himmel.ts';
import { MONATE, WOCHENTAGE, WT, kurz, wochentag } from '../../shared/zeit.ts';
import { kalender } from '../../shared/kalender.ts';
import type { Geh, Weg } from '../lib/weg.ts';
import { Filterzeile } from '../ui/Filterzeile.tsx';
import { Panorama } from '../ui/Panorama.tsx';
import { Reihe } from '../ui/Reihe.tsx';
import { Wahl } from '../ui/Wahl.tsx';
import { TERMINE, type Besonders } from '../../shared/besondere.ts';
import { Kacheln } from '../ui/Besonders.tsx';
import { ereignisse } from './Tag.tsx';

export function MonatSicht({ monat, filter, geh, ersetze, ort }: { monat: number; filter?: string; geh: Geh; ersetze: (w: Weg) => void; ort: Ort }) {
  const wochen = useMemo(() => {
    const t: (Tag | null)[] = monatsTage(monat);
    const vor = wochentag((t[0] as Tag).datum);
    const alle = [...Array<null>(vor).fill(null), ...t];
    while (alle.length % 7) alle.push(null);
    return Array.from({ length: alle.length / 7 }, (_, i) => alle.slice(i * 7, i * 7 + 7));
  }, [monat]);
  const termine = monatsTage(monat).map((t) => ({ t, e: ereignisse(t, ort) })).filter((x) => x.e.length);
  const tage: Besonders[] = TERMINE.filter((b) => (b.von.j === JAHR && b.von.m === monat) || (b.bis.j === JAHR && b.von.j < JAHR && monat === 1));
  const zu = (m: number) => ersetze({ sicht: 'monat', monat: m, t: filter });
  return (
    <main className="monatsicht">
      <Panorama monat={monat}>
        <button className="pfeil" aria-label="Voriger Monat" disabled={monat === 1} onClick={() => zu(monat - 1)}><ChevronLeft /></button>
        <button className="pfeil" aria-label="Nächster Monat" disabled={monat === 12} onClick={() => zu(monat + 1)}><ChevronRight /></button>
        <h1 aria-live="polite">{MONATE[monat - 1]}</h1>
      </Panorama>
      <div className="seite">
      <Wahl neben wert={filter} onWahl={(t) => ersetze({ sicht: 'monat', monat, t })} />
      {filter && <Filterzeile id={filter} geh={geh} />}
      <div className="wochentage" aria-hidden="true">{WOCHENTAGE.map((w, i) => <span key={w}><b>{w}</b><i>{WT[i]}</i></span>)}</div>
      <div className="wochen">{wochen.map((w, i) => <Reihe key={`${monat}-${i}`} tage={w} filter={filter} geh={geh} gross />)}</div>
      {tage.length > 0 && <><h2 className="titel">Besondere Tage</h2><Kacheln liste={tage} geh={geh} /></>}
      <h2 className="titel">Termine im {MONATE[monat - 1]}</h2>
      <ul className="termine">
        {termine.map(({ t, e }) => <li key={t.iso}><button className="verweis" onClick={() => geh({ sicht: 'tag', tag: kalender().index.get(t.iso)! })}>{kurz(t.datum)}</button><span>{e.join('. ')}</span></li>)}
      </ul>
      </div>
    </main>
  );
}
