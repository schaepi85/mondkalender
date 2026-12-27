import { useEffect, useRef, type RefObject } from 'react';

/** Canvas, das sich an seine Fläche anpasst. `male` bekommt CSS-Pixel. */
export function useLeinwand(male: (c: CanvasRenderingContext2D, b: number, h: number) => void, abhaengig: unknown[]): [RefObject<HTMLCanvasElement | null>, () => void] {
  const ref = useRef<HTMLCanvasElement>(null);
  const aktuell = useRef(male);
  aktuell.current = male;
  const neu = useRef(() => {
    const el = ref.current;
    if (!el) return;
    const b = el.clientWidth, h = el.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (!b || !h) return;
    if (el.width !== Math.round(b * d) || el.height !== Math.round(h * d)) { el.width = Math.round(b * d); el.height = Math.round(h * d); }
    const c = el.getContext('2d')!;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, b, h);
    aktuell.current(c, b, h);
  });
  useEffect(() => {
    const ro = new ResizeObserver(() => neu.current());
    if (ref.current) ro.observe(ref.current);
    let da = true;
    document.fonts.ready.then(() => da && neu.current());
    return () => { da = false; ro.disconnect(); };
  }, []);
  useEffect(() => neu.current(), abhaengig);
  return [ref, neu.current];
}
export const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
