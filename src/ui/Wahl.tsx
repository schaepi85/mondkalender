import { ChevronDown, X } from 'lucide-react';
import { useRef } from 'react';
import { BEREICHE, TAETIGKEITEN, taetigkeit, type Bereich } from '../../shared/regeln.ts';
import { Ersatz, ZEICHNUNG } from './icons.ts';

/** „Gute Tage für …“ als Satz mit Auswahl. */
export function Wahl({ wert, onWahl, neben = false }: { wert?: string; onWahl: (id?: string) => void; neben?: boolean }) {
  const Satz = neben ? 'h2' : 'h1';
  const feld = useRef<HTMLDivElement>(null);
  const t = wert ? taetigkeit(wert) : undefined;
  const nimm = (id?: string) => { feld.current?.hidePopover(); onWahl(id); };
  return (
    <div className="wahl">
      <Satz className="satz">Gute Tage für{' '}
        <button className="wahlknopf" popoverTarget="taetigkeiten" aria-haspopup="dialog">{t ? t.name : 'was?'}<ChevronDown aria-hidden="true" /></button>
      </Satz>
      {t && <button className="still" onClick={() => nimm()}><X aria-hidden="true" />Auswahl aufheben</button>}
      <div id="taetigkeiten" popover="auto" ref={feld} className="wahlfeld" role="dialog" aria-label="Tätigkeit wählen">
        {(Object.keys(BEREICHE) as Bereich[]).map((b) => (
          <section key={b}>
            <h2>{BEREICHE[b]}</h2>
            <ul>
              {TAETIGKEITEN.filter((x) => x.bereich === b).map((x) => {
                const Z = ZEICHNUNG[x.id] ?? Ersatz;
                return <li key={x.id}><button aria-pressed={x.id === wert} onClick={() => nimm(x.id)}><Z aria-hidden="true" />{x.name}</button></li>;
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
