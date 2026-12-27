import { CalendarPlus, CalendarSync } from 'lucide-react';
import { useMemo } from 'react';
import { heuteIndex, kalender, rat, tagesstufe } from '../../shared/kalender.ts';
import { HINWEISE, taetigkeit } from '../../shared/regeln.ts';
import { alsIcs } from '../../shared/ics.ts';
import { MONATE, kurz, uhr } from '../../shared/zeit.ts';
import type { Geh } from '../lib/weg.ts';
import { Gegenstand } from '../ui/Gegenstand.tsx';

const VORSCHAU = import.meta.env.MODE === 'vorschau';
/** Kalenderprogramme können nur eine öffentliche Adresse abonnieren */
const ABO = !VORSCHAU && typeof location !== 'undefined' && location.protocol === 'https:';

export function Filterzeile({ id, geh }: { id: string; geh: Geh }) {
  const t = taetigkeit(id)!;
  const { best, gut, naechste } = useMemo(() => {
    const tage = kalender().tage;
    const s = tage.map((x) => tagesstufe(x, t));
    const hoechste = s.includes(2) ? 2 : 1;
    const ab = heuteIndex() ?? 0;
    const naechste = tage.map((x, i) => ({ x, i })).filter(({ i }) => i >= ab && s[i] === hoechste).slice(0, 3)
      .map(({ x, i }) => ({ i, x, r: rat(x, t).find((y) => y.stufe === hoechste)! }));
    return { best: s.filter((x) => x === 2).length, gut: s.filter((x) => x === 1).length, naechste };
  }, [t]);
  const lade = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([alsIcs(t)], { type: 'text/calendar' }));
    a.download = `mondkalender-2027-${t.id}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <div className="filterzeile">
      <Gegenstand id={id} key={id} />
      <div>
        <p className="regel">{t.regel}{t.zeit && ` Gezeigt von ${MONATE[t.zeit[0] - 1]} bis ${MONATE[t.zeit[1] - 1]}.`}</p>
        {t.hinweis && <p className="klein">{HINWEISE[t.hinweis]}</p>}
      </div>
      <div>
        <p className="legende">
          {best > 0 && <span><i className="muster s2" />besonders gut an {best} Tagen</span>}
          {gut > 0 && <span><i className="muster s1" />gut an {gut} Tagen</span>}
          {t.lassen && <span><i className="muster s-1" />{t.statt ? 'nur kurz' : 'lieber nicht'}</span>}
        </p>
        <p className="naechste">Als Nächstes:{' '}
          {naechste.map(({ i, x, r }) => <button key={i} className="verweis" onClick={() => geh({ sicht: 'tag', tag: i })}>{kurz(x.datum)}{r.von ? ` ab ${uhr(r.von)}` : r.bis ? ` bis ${uhr(r.bis)}` : ''}</button>)}
        </p>
        {!VORSCHAU && <button className="knopf" onClick={lade}><CalendarPlus aria-hidden="true" />Als Kalenderdatei laden</button>}
        {ABO && <a className="knopf zweiter" href={new URL(`kalender/${t.id}.ics`, location.href).href.replace(/^https:/, 'webcal:')}><CalendarSync aria-hidden="true" />Im Kalender abonnieren</a>}
      </div>
    </div>
  );
}
