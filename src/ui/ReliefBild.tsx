import { useEffect, useRef } from 'react';
import { ruhig } from '../lib/leinwand.ts';
import { danach } from '../lib/vorrat.ts';
import { Relief, blickwinkel, schleife, type Quad } from '../lib/relief.ts';

/** Ein einzelnes Gemälde mit Tiefe, das sich mit dem Zeiger leicht dreht. Das normale Bild bleibt als Ersatz darunter. */
export function ReliefBild({ bild, tiefe, tzelle, seiten, name, className = '' }: { bild: string; tiefe: string; tzelle?: [number, number, number, number]; seiten: number; name: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const was = useRef({ bild, tiefe, tzelle, seiten }); was.current = { bild, tiefe, tzelle, seiten };
  const start = useRef(0);
  useEffect(() => { start.current = performance.now(); }, [bild]);
  useEffect(() => {
    const el = ref.current!; let mal: ((t: number) => void) | undefined;
    const relief = Relief.neu(el, () => mal?.(performance.now()));
    if (!relief) return;
    mal = (t) => {
      const w = was.current, [bx, by] = ruhig() ? [0, 0] : blickwinkel(t), b = el.clientWidth, h = el.clientHeight, m = 0.86;
      const bw = Math.min(b * m, h * m * w.seiten), bh = bw / w.seiten, an = ruhig() ? 1 : 1 - Math.pow(1 - Math.min(1, (t - start.current) / 900), 4);
      const q: Quad = { bild: w.bild, tiefe: w.tiefe, zelle: [0, 0, 1, 1], tzelle: w.tzelle, x: (b - bw) / 2, y: (h - bh) / 2, w: bw, h: bh, schub: [bx * 0.07, by * 0.05], dreh: [bx * 0.42 + (1 - an) * 1.1, by * 0.18], licht: [b * (0.3 - bx * 0.25), -h * 0.1, h * 0.5], grund: 0.5, kraft: 0.75, form: 5, deckung: an };
      if (relief.zeichne([q])) el.dataset.bereit = 'ja';
    };
    const weg = danach(() => relief.vorladen(was.current.bild, was.current.tiefe));
    const stopp = schleife(el, mal, ruhig());
    return () => { weg(); stopp(); relief.schluss(); };
  }, []);
  return <div className={`reliefbild ${className}`}><img src={`${import.meta.env.BASE_URL}${bild}.webp`} alt={name} /><canvas ref={ref} aria-hidden="true" /></div>;
}
