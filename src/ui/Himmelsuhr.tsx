import { useEffect, useRef } from 'react';
import { ruhig } from '../lib/leinwand.ts';
import { danach } from '../lib/vorrat.ts';
import type { HimmelsModell } from '../lib/himmelsmodell.ts';

/** Drehbares Modell: Erde, Mondbahn, Tierkreis und Sonnenrichtung für den gewählten Tag. three.js wird erst beim Heranscrollen geladen. */
export function Himmelsuhr({ ms }: { ms: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const modell = useRef<HimmelsModell>(undefined);
  const zeit = useRef(ms); zeit.current = ms;

  useEffect(() => {
    const el = ref.current!; let da = true, sichtbar = false, bau: Promise<void> | undefined;
    // Gebaut wird im Leerlauf nach dem ersten Bild, spätestens beim Heranscrollen
    const baue = () => (bau ??= import('../lib/himmelsmodell.ts').then(async ({ HimmelsModell }) => {
      if (!da) return;
      const m = (modell.current = new HimmelsModell(el, ruhig())); m.setze(zeit.current, true);
      await m.bereit; if (!da) return;
      el.dataset.bereit = 'ja'; m.laufe(sichtbar);
    }).catch(() => { el.dataset.ohne = 'ja'; }));
    const weg = danach(baue);
    const io = new IntersectionObserver(([e]) => { sichtbar = e!.isIntersecting; if (sichtbar) void baue(); if (el.dataset.bereit) modell.current?.laufe(sichtbar); }, { rootMargin: '200px' });
    io.observe(el);
    return () => { da = false; weg(); io.disconnect(); modell.current?.schluss(); modell.current = undefined; };
  }, []);
  useEffect(() => { modell.current?.setze(ms, false); }, [ms]);

  return (
    <section className="himmelsuhr">
      <h2 className="titel">Der Mond im Tierkreis</h2>
      <div className="uhrflaeche" ref={ref} role="img" aria-label="Drehbares Modell von Erde, Mond und Tierkreis" />
    </section>
  );
}
