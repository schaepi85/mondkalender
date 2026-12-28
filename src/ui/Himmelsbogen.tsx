import { Body, Equator, Horizon, Observer } from 'astronomy-engine';
import { useMemo } from 'react';
import { aufUndUnter, type Ort } from '../../shared/himmel.ts';
import type { Tag } from '../../shared/kalender.ts';
import { uhr } from '../../shared/zeit.ts';
import { pfad } from '../lib/vorrat.ts';
import { Phasenbild } from './Mond.tsx';

/** Bahn von Sonne und Mond über den Tag, Höhe in Grad aus der echten Ephemeride. */
export function Himmelsbogen({ tag, ort }: { tag: Tag; ort: Ort }) {
  const d = useMemo(() => {
    const beob = new Observer(ort.lat, ort.lon, 150), n = 72;
    const bahn = (k: Body) => Array.from({ length: n + 1 }, (_, i) => { const t = new Date(tag.start + ((tag.ende - tag.start) * i) / n), e = Equator(k, t, beob, true, true); return Horizon(t, beob, e.ra, e.dec, 'normal').altitude; });
    const mond = bahn(Body.Moon), sonne = bahn(Body.Sun), X = (i: number) => (i / n) * 1000, Y = (a: number) => 190 - a * 2.5;
    const pfad = (h: number[]) => h.map((a, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(a).toFixed(1)}`).join('');
    const hoch = mond.indexOf(Math.max(...mond)), mittag = sonne.indexOf(Math.max(...sonne));
    return { mond: pfad(mond), sonne: pfad(sonne), tief: Y(Math.max(...mond)), sx: mittag / n, sy: Math.max(...sonne), hx: hoch / n, hy: Math.max(...mond), zeiten: aufUndUnter('mond', tag.start, tag.ende, ort), sz: aufUndUnter('sonne', tag.start, tag.ende, ort) };
  }, [tag, ort]);
  const px = (ms: number) => ((ms - tag.start) / (tag.ende - tag.start)) * 100;
  return (
    <div className="bogen" role="img" aria-label={`Mondaufgang ${d.zeiten.auf ? uhr(d.zeiten.auf) : 'heute keiner'}, Monduntergang ${d.zeiten.unter ? uhr(d.zeiten.unter) : 'heute keiner'}, Sonne ${d.sz.auf ? uhr(d.sz.auf) : ''} bis ${d.sz.unter ? uhr(d.sz.unter) : ''}`}>
      <svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
        <defs><clipPath id="ueber"><rect width="1000" height="190" /></clipPath></defs>
        <g clipPath="url(#ueber)"><path d={`${d.sonne}L1000 400L0 400Z`} className="sonnenflaeche" /><path d={`${d.mond}L1000 400L0 400Z`} className="mondflaeche" /><path d={d.mond} className="mondlinie" /></g>
        <path d="M0 190H1000" className="horizont" />
      </svg>
      <img className="bogensonne" src={pfad('sonne')} alt="" style={{ left: `${d.sx * 100}%`, top: `${((190 - d.sy * 2.5) / 250) * 100}%` }} />
      <div className="bogenmond" style={{ left: `${d.hx * 100}%`, top: `${((190 - d.hy * 2.5) / 250) * 100}%` }}><Phasenbild phase={tag.mittag.phase} groesse={72} /></div>
      {d.zeiten.auf && <span className="marke-zeit" style={{ left: `${px(d.zeiten.auf)}%` }}><b>{uhr(d.zeiten.auf)}</b>Aufgang</span>}
      {d.zeiten.unter && <span className="marke-zeit" style={{ left: `${px(d.zeiten.unter)}%` }}><b>{uhr(d.zeiten.unter)}</b>Untergang</span>}
    </div>
  );
}
