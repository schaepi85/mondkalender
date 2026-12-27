import { animate } from 'motion';
import { useEffect, useRef } from 'react';
import { heuteIndex, kalender, tagesstufe, type Tag } from '../../shared/kalender.ts';
import { taetigkeit } from '../../shared/regeln.ts';
import { ZEICHEN } from '../../shared/zeichen.ts';
import { WT, kurz, uhr, wochentag } from '../../shared/zeit.ts';
import { hoehe, zeichneReihe } from '../lib/band.ts';
import { TAG } from '../../shared/zeit.ts';
import { ruhig, useLeinwand } from '../lib/leinwand.ts';
import { useNotizen } from '../lib/notizen.ts';
import type { Geh } from '../lib/weg.ts';
import { Phasenbild } from './Mond.tsx';

const STUFE = { 2: 'besonders gut', 1: 'gut', 0: 'neutral', [-1]: 'lieber nicht' } as const;

/** Tierkreisfiguren hinter den Monden einer Woche, jede über den Tagen ihres Zeichens. */
function Figuren({ tage }: { tage: (Tag | null)[] }) {
  const erster = tage.findIndex(Boolean), letzter = tage.findLastIndex(Boolean), n = tage.length;
  const von = tage[erster]!.start, bis = tage[letzter]!.ende;
  const w = kalender().wechsel, felder = [{ ms: von, zeichen: tage[erster]!.lagen[0]!.abschnitt.zeichen }, ...w.filter((x) => x.ms > von && x.ms < bis)];
  return <>{felder.map((f, i) => {
    const a = erster + (f.ms - von) / TAG, b = erster + ((felder[i + 1]?.ms ?? bis) - von) / TAG;
    if (b - a < 0.8) return null;
    return <i key={f.ms} className="tierkreisfigur" aria-hidden="true" style={{ width: `min(var(--hoch), ${((b - a) / n) * 100}%)`, left: `${((a + b) / 2 / n) * 100}%`, backgroundPosition: `${((f.zeichen % 4) / 3) * 100}% ${Math.floor(f.zeichen / 4) * 50}%` }} />;
  })}</>;
}

/** Aufeinanderfolgende Tage als ein Stück Band. Dieselbe Zeichnung trägt Monat und Jahr. */
export function Reihe({ tage, filter, geh, gross = false }: { tage: (Tag | null)[]; filter?: string; geh: Geh; gross?: boolean }) {
  const t = filter ? taetigkeit(filter) : undefined;
  const mix = useRef(t ? 1 : 0);
  const gemalt = useRef(t);
  const { alle } = useNotizen();
  const heute = heuteIndex();
  const k = kalender();
  const [ref, neu] = useLeinwand((c, b, h) => zeichneReihe(c, b, h, tage, gemalt.current, mix.current, gross), [tage]);

  useEffect(() => {
    if (gemalt.current === t) return;
    if (t) gemalt.current = t;
    const l = animate(t ? 0 : mix.current, t ? 1 : 0, { duration: ruhig() ? 0 : 0.28, ease: [0.23, 1, 0.32, 1], onUpdate: (v) => { mix.current = v; neu(); }, onComplete: () => { gemalt.current = t; neu(); } });
    return () => l.stop();
  }, [t]);

  return (
    <div className={`reihe ${gross ? 'gross' : ''}`} style={{ '--n': tage.length } as React.CSSProperties}>
      <canvas ref={ref} aria-hidden="true" />
      {gross && <Figuren tage={tage} />}
      {tage.map((x, i) => {
        if (!x) return <span key={i} />;
        const s = t ? tagesstufe(x, t) : undefined;
        const nr = k.index.get(x.iso)!;
        return (
          <button key={x.iso} data-stufe={s} data-heute={nr === heute || undefined} data-sonntag={wochentag(x.datum) === 6 || undefined}
            aria-label={`${kurz(x.datum)}, Mond ${ZEICHEN[x.zeichen]!.im}${x.phase?.art === 'voll' ? ', Vollmond' : x.phase?.art === 'neu' ? ', Neumond' : ''}${x.feiertag ? `, ${x.feiertag}` : ''}${s !== undefined ? `, ${STUFE[s]}` : ''}`}
            onClick={(e) => geh({ sicht: 'tag', tag: nr }, e.currentTarget.querySelector<HTMLElement>('.phasenbild'))}>
            <Phasenbild phase={x.mittag.phase} />
            <span className="nr" aria-hidden="true">{!gross && <small>{WT[wochentag(x.datum)]}</small>}{x.datum.t}</span>
            {alle[x.iso] && <i className="notizpunkt" aria-label="mit Notiz" />}
            {gross && (x.phase || x.feiertag) && <span className="beiwort" aria-hidden="true">{x.phase && (x.phase.art === 'voll' || x.phase.art === 'neu') ? `${x.phase.art === 'voll' ? 'Vollmond' : 'Neumond'} ${uhr(x.phase.ms)}` : x.feiertag}</span>}
          </button>
        );
      }).map((el, i) => <div className="zelle" key={i} style={{ '--y': tage[i] ? -hoehe((tage[i]!.start + tage[i]!.ende) / 2) : 0 } as React.CSSProperties}>{el}</div>)}
    </div>
  );
}
