import { CalendarRange, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { kalender, tagesstufe, type Rat } from '../../shared/kalender.ts';
import { HINWEISE, taetigkeit } from '../../shared/regeln.ts';
import { WT, uhr, wochentag } from '../../shared/zeit.ts';
import type { Geh } from '../lib/weg.ts';
import { Gegenstand } from './Gegenstand.tsx';
import { Phasenbild } from './Mond.tsx';

export const zeit = (r: Rat) => (r.von && r.bis ? `${uhr(r.von)} bis ${uhr(r.bis)}` : r.von ? `ab ${uhr(r.von)}` : r.bis ? `bis ${uhr(r.bis)}` : '');
export const WORT = { 2: 'Heute besonders gut', 1: 'Heute gut', 0: 'Heute neutral', [-1]: 'Heute lieber nicht' } as const;

/** Der Text zu einem Gegenstand, erst auf Antippen. */
export function Karte({ id, raete, tag, geh, zu }: { id: string; raete: Rat[]; tag: number; geh: Geh; zu: () => void }) {
  const t = taetigkeit(id)!;
  const ref = useRef<HTMLElement>(null);
  const hier = raete.filter((r) => r.t.id === id);
  const beste = hier.reduce<Rat | undefined>((a, r) => (!a || r.stufe > a.stufe ? r : a), undefined);
  const naechste = useMemo(() => {
    const tage = kalender().tage, hoch = tage.some((x) => tagesstufe(x, t) === 2) ? 2 : 1, aus: number[] = [];
    for (let i = tag + 1; i < tage.length && aus.length < 4; i++) if (tagesstufe(tage[i]!, t) === hoch) aus.push(i);
    return aus.map((i) => ({ i, x: tage[i]! }));
  }, [id, tag]);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') zu(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [id]);
  return (
    <aside className="karte" ref={ref} tabIndex={-1} aria-label={t.name}>
      <button className="kartezu" aria-label="Schließen" onClick={zu}><X /></button>
      <Gegenstand id={id} key={id} />
      <h3>{t.name}</h3>
      <p className="urteil">{WORT[beste?.stufe ?? 0]}{beste && zeit(beste) ? `, ${zeit(beste)}` : ''}</p>
      {beste?.grund && <p>{beste.grund}</p>}
      <p>{beste?.stufe === -1 && !beste.grund && t.statt ? `${t.statt}. ` : ''}{t.regel}</p>
      {t.hinweis && <p className="klein">{HINWEISE[t.hinweis]}</p>}
      {naechste.length > 0 && (
        <div className="naechstemonde" aria-label="Nächste gute Tage">
          {naechste.map(({ i, x }) => <button key={i} onClick={() => { zu(); geh({ sicht: 'tag', tag: i }); }}><Phasenbild phase={x.mittag.phase} /><span>{WT[wochentag(x.datum)]} {x.datum.t}.{x.datum.m}.</span></button>)}
        </div>
      )}
      <button className="knopf" onClick={() => geh({ sicht: 'jahr', t: id })}><CalendarRange aria-hidden="true" />Im Jahr zeigen</button>
    </aside>
  );
}
