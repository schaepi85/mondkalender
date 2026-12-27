import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ruhig } from '../lib/leinwand.ts';
import { danach } from '../lib/vorrat.ts';
import type { HimmelsModell } from '../lib/himmelsmodell.ts';

/** Drehbares Modell: Erde, Mondbahn, Tierkreis und Sonnenrichtung für den gewählten Tag. three.js wird erst beim Heranscrollen geladen. */
export function Himmelsuhr({ ms, onTag, tag }: { ms: number; tag: number; onTag: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const modell = useRef<HimmelsModell>(undefined);
  const zeit = useRef(ms); zeit.current = ms;
  const [laeuft, setLaeuft] = useState(false);
  const jetzt = useRef(tag); jetzt.current = tag;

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

  // Einen Mondumlauf abspielen: 27 Tage
  useEffect(() => {
    if (!laeuft) return;
    let n = 0;
    const id = setInterval(() => { if (n++ >= 27 || jetzt.current >= 364) { setLaeuft(false); return; } onTag(jetzt.current + 1); }, 420);
    return () => clearInterval(id);
  }, [laeuft]);

  return (
    <section className="himmelsuhr">
      <h2 className="titel">Der Mond im Tierkreis</h2>
      <div className="uhrflaeche" ref={ref} role="img" aria-label="Drehbares Modell von Erde, Mond und Tierkreis" />
      <button className="knopf" onClick={() => setLaeuft(!laeuft)}>{laeuft ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{laeuft ? 'Anhalten' : 'Einen Umlauf abspielen'}</button>
    </section>
  );
}
