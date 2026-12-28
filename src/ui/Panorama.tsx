import { useEffect, useRef } from 'react';
import { mondstand } from '../../shared/himmel.ts';
import { kalender, monatsTage } from '../../shared/kalender.ts';
import { Relief, blickwinkel, schleife } from '../lib/relief.ts';
import { ruhig } from '../lib/leinwand.ts';
import { Mond, type MondGriff } from './Mond.tsx';

const SEITEN = 864 / 2400, DAUER = 26000;

/** Kopfbild des Monats: der Mond zieht einmal durch alle seine Phasen über die Landschaft, sein Licht wandert mit. */
export function Panorama({ monat, children }: { monat: number; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null), land = useRef<HTMLCanvasElement>(null), huelle = useRef<HTMLDivElement>(null), mond = useRef<MondGriff>(null);
  const m = useRef(monat), beginn = useRef(0), alt = useRef<{ monat: number; t: number }>(undefined);
  if (m.current !== monat) { alt.current = { monat: m.current, t: performance.now() }; m.current = monat; }
  const anstoss = useRef<(t: number) => void>(undefined);
  useEffect(() => { beginn.current = 0; if (ruhig()) anstoss.current?.(performance.now()); }, [monat]);
  useEffect(() => {
    let mal: ((t: number) => void) | undefined;
    const relief = Relief.neu(land.current!, () => mal?.(performance.now()));
    mal = (zeit) => {
      const el = ref.current!, b = el.clientWidth, h = el.clientHeight, tage = monatsTage(m.current), a = tage[0]!.start, e = tage.at(-1)!.ende;
      const voll = kalender().phasen.find((p) => p.art === 'voll' && p.ms >= a && p.ms < e)?.ms ?? (a + e) / 2;
      beginn.current ||= zeit - ((voll - a) / (e - a)) * DAUER; // beginnt mit dem Vollmond
      const f = ruhig() ? (voll - a) / (e - a) : ((zeit - beginn.current) % DAUER) / DAUER, ms = a + f * (e - a), r = Math.min(h * 0.24, b * 0.14, 124);
      const x = b * (0.06 + 0.88 * f), y = h * 0.38 - Math.sin(f * Math.PI) * h * 0.12, licht = (1 - Math.cos((mondstand(ms).phase * Math.PI) / 180)) / 2, rand = Math.min(1, f * 14, (1 - f) * 14);
      const s = huelle.current!.style; s.width = s.height = `${r * 2}px`; s.transform = `translate(${x - r}px, ${y - r}px)`; s.opacity = String(rand); mond.current?.setze(ms);
      const [bx, by] = ruhig() ? [0, 0] : blickwinkel(zeit), w = Math.max(b * 1.06, (h * 0.66) / SEITEN), hh = w * SEITEN;
      const ebene = (n: number, d: number) => ({ bild: `bild/monat-${n}`, tiefe: `bild/tiefe-monat-${n}`, x: -(w - b) / 2, y: Math.max(h - hh, h * 0.3), w, h: hh, schub: [bx * 0.012, by * 0.01] as [number, number], mitte: 0.1, licht: [x, y + 20, 210] as [number, number, number], grund: 0.94, kraft: 0.08, form: 3, ton: [0.84 + licht * 0.16 * rand, 0.87 + licht * 0.13 * rand, 0.97] as [number, number, number], deckung: d });
      const wechsel = alt.current ? Math.min(1, (performance.now() - alt.current.t) / 600) : 1;
      if (wechsel >= 1 || ruhig()) alt.current = undefined;
      relief?.zeichne(alt.current ? [ebene(alt.current.monat, 1), ebene(m.current, wechsel)] : [ebene(m.current, 1)]);
    };
    anstoss.current = mal;
    const stopp = schleife(ref.current!, mal, ruhig());
    return () => { stopp(); relief?.schluss(); };
  }, []);
  return (
    <>
    <section className="panorama" ref={ref}>
      <div className="mondhuelle" ref={huelle}><Mond ref={mond} /></div>
      <canvas ref={land} className="ebene" aria-hidden="true" />
    </section>
    <div className="panoramatext">{children}</div>
    </>
  );
}
