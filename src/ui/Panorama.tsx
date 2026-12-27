import { useEffect, useRef } from 'react';
import { mondstand } from '../../shared/himmel.ts';
import { kalender, monatsTage } from '../../shared/kalender.ts';
import { Relief, blickwinkel, schleife, rgb } from '../lib/relief.ts';
import { ruhig } from '../lib/leinwand.ts';
import { Mond, type MondGriff } from './Mond.tsx';
import { Wetter } from './Wetter.tsx';

const SEITEN = 949 / 3033, DAUER = 26000;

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
      const f = ruhig() ? (voll - a) / (e - a) : ((zeit - beginn.current) % DAUER) / DAUER, ms = a + f * (e - a), r = Math.min(h * 0.22, b * 0.13, 110);
      const x = b * (0.06 + 0.88 * f), y = h * 0.47 - Math.sin(f * Math.PI) * h * 0.15, licht = (1 - Math.cos((mondstand(ms).phase * Math.PI) / 180)) / 2, rand = Math.min(1, f * 14, (1 - f) * 14);
      const s = huelle.current!.style; s.width = s.height = `${r * 2}px`; s.transform = `translate(${x - r}px, ${y - r}px)`; s.opacity = String(rand); mond.current?.setze(ms);
      const [bx, by] = ruhig() ? [0, 0] : blickwinkel(zeit), w = Math.max(b * 1.1, (h * 0.62) / SEITEN), hh = w * SEITEN;
      const ebene = (n: number, d: number) => ({ bild: `bild/monat-${n}`, tiefe: `bild/tiefe-monat-${n}`, x: -(w - b) / 2, y: h - hh * 0.93, w, h: hh, schub: [bx * 0.03, by * 0.02] as [number, number], mitte: 0.1, licht: [x, y + 20, 210] as [number, number, number], grund: 0.4 + licht * 0.2 * rand, kraft: 0.3 + licht * rand, form: 6, dunst: 0.6, nebel: rgb('#1c2238'), unten: 1, deckung: d });
      const wechsel = alt.current ? Math.min(1, (performance.now() - alt.current.t) / 600) : 1;
      if (wechsel >= 1 || ruhig()) alt.current = undefined;
      relief?.zeichne(alt.current ? [ebene(alt.current.monat, 1), ebene(m.current, wechsel)] : [ebene(m.current, 1)]);
    };
    anstoss.current = mal;
    const stopp = schleife(ref.current!, mal, ruhig());
    return () => { stopp(); relief?.schluss(); };
  }, []);
  return (
    <section className="panorama" ref={ref}>
      <div className="mondhuelle" ref={huelle}><Mond ref={mond} /></div>
      <canvas ref={land} className="ebene" aria-hidden="true" />
      <Wetter monat={monat} />
      <div className="panoramatext">{children}</div>
    </section>
  );
}
