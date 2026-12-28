import { useEffect, useRef } from 'react';
import { heisst, zeitraum, type Besonders } from '../../shared/besondere.ts';
import { kalender, type Tag } from '../../shared/kalender.ts';
import { MONATE, iso } from '../../shared/zeit.ts';
import { ruhig } from '../lib/leinwand.ts';
import { Relief, blickwinkel, schleife } from '../lib/relief.ts';
import { pfad } from '../lib/vorrat.ts';
import type { Geh } from '../lib/weg.ts';

const SEITEN = 1.5;

/** Gemälde über die volle Breite, mit Tiefe und wanderndem Licht. */
function Gemaelde({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!; let mal: ((t: number) => void) | undefined;
    const relief = Relief.neu(el, () => mal?.(performance.now()));
    if (!relief) return;
    mal = (t) => {
      const b = el.clientWidth, h = el.clientHeight, w = Math.max(b * 1.08, h * 1.08 * SEITEN), hh = w / SEITEN, [x, y] = ruhig() ? [0, 0] : blickwinkel(t);
      if (relief.zeichne([{ bild: `tage/${id}`, tiefe: `tage/tiefe-${id}`, x: (b - w) / 2, y: Math.min(0, (h - hh) * 0.72), w, h: hh, schub: [x * 0.035, y * 0.025], mitte: 0.35, licht: [b * (0.5 - x * 0.5), h * 0.1, h * 0.9], grund: 0.42, kraft: 0.54, form: 4 }])) el.dataset.bereit = 'ja';
    };
    void relief.vorladen(`tage/${id}`, `tage/tiefe-${id}`);
    const stopp = schleife(el, mal, ruhig());
    return () => { stopp(); relief.schluss(); };
  }, []);
  return <><div className="gemaeldegrund" style={{ backgroundImage: `url(${pfad(`tage/${id}`)})` }} /><canvas ref={ref} aria-hidden="true" /></>;
}

export function BesondererTag({ b, tag }: { b: Besonders; tag: Tag }) {
  const heute = heisst(b, tag.datum);
  return (
    <section className="besonders" id="besonders">
      <div className="gemaelde">
        <Gemaelde id={b.id} key={b.id} />
        <div className="gemaeldetext"><h2 className="titel">{b.name}</h2><p>{zeitraum(b, MONATE)}{heute && `, heute ${heute}`}</p></div>
      </div>
      <div className="brauch">
        <p className="brauchkurz">{b.kurz}</p>
        <div className="brauchlisten">
          {b.tun.length > 0 && <div><h3>Das gehört dazu</h3><ul>{b.tun.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          {b.lassen.length > 0 && <div className="lassen"><h3>Das lässt man</h3><ul>{b.lassen.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          <div><h3>Was dahinter steckt</h3><p>{b.dahinter}</p></div>
        </div>
      </div>
    </section>
  );
}

export const ersterTag = (b: Besonders) => kalender().index.get(iso(b.von)) ?? 0;

export function Kacheln({ liste, geh }: { liste: Besonders[]; geh: Geh }) {
  return (
    <ul className="kacheln">
      {liste.map((b) => (
        <li key={b.id + b.von.j}><button onClick={() => geh({ sicht: 'tag', tag: ersterTag(b) })}>
          <img src={`${import.meta.env.BASE_URL}tage/klein-${b.id}.webp`} alt="" loading="lazy" decoding="async" width="600" height="400" />
          <b>{b.name}</b><span>{zeitraum(b, MONATE)}</span>
        </button></li>
      ))}
    </ul>
  );
}
