import { animate, type AnimationPlaybackControls } from 'motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TAG, kurz } from '../../shared/zeit.ts';
import { kalender } from '../../shared/kalender.ts';
import { ZEICHEN } from '../../shared/zeichen.ts';
import { phasenbild, yVon, zeichneHeld } from '../lib/band.ts';
import { ruhig, useLeinwand } from '../lib/leinwand.ts';
import { Mond, type MondGriff } from './Mond.tsx';

const mittag = (i: number) => { const t = kalender().tage[i]!; return (t.start + t.ende) / 2; };
const masse = (b: number) => ({ proTag: b < 720 ? Math.max(118, b * 0.36) : Math.min(300, b * 0.19), radius: b < 720 ? b * 0.26 : Math.min(200, b * 0.122) });
let schonGezeigt = false;

/** Das Mondband der Tagesansicht: ziehen, scrollen, Pfeiltasten. */
export function Zeitband({ tag, onTag, onRuhe }: { tag: number; onTag: (i: number) => void; onRuhe: (i: number) => void }) {
  const k = kalender();
  const t = useRef(mittag(tag));
  const mond = useRef<MondGriff>(null);
  const huelle = useRef<HTMLDivElement>(null);
  const lauf = useRef<AnimationPlaybackControls>(undefined);
  const gemeldet = useRef(tag);
  const [gezogen, setGezogen] = useState(schonGezeigt);

  const [leinwand, neu] = useLeinwand((c, b, h) => {
    const { proTag, radius } = masse(b);
    const m = zeichneHeld(c, b, h, t.current, proTag, radius);
    const el = huelle.current;
    if (el) { el.style.width = el.style.height = `${radius * 2}px`; el.style.transform = `translate(${b / 2 - radius}px, ${yVon(m, t.current) - radius}px)`; }
    mond.current?.setze(t.current);
  }, []);

  const indexVon = (ms: number) => {
    const i = Math.round((ms - mittag(0)) / TAG);
    return Math.max(0, Math.min(k.tage.length - 1, i));
  };
  const setze = (ms: number) => {
    t.current = Math.max(mittag(0) - TAG * 0.4, Math.min(mittag(364) + TAG * 0.4, ms));
    neu();
    const i = indexVon(t.current);
    if (i !== gemeldet.current) { gemeldet.current = i; onTag(i); }
  };
  const fahre = (i: number, tempo = 0, sofort = false) => {
    lauf.current?.stop();
    const ziel = mittag(i);
    if (sofort || ruhig()) { setze(ziel); onRuhe(i); return; }
    lauf.current = animate(t.current, ziel, { type: 'spring', visualDuration: 0.45, bounce: 0, velocity: tempo, restDelta: TAG / 2000, restSpeed: TAG / 200, onUpdate: setze, onComplete: () => onRuhe(i) });
  };

  // Beim ersten Öffnen läuft der Mond sechs Tage bis zum gewählten Tag: zeigt, dass das Band beweglich ist.
  useLayoutEffect(() => {
    if (schonGezeigt || ruhig()) { schonGezeigt = true; return; }
    schonGezeigt = true;
    const ziel = mittag(tag);
    t.current = ziel - 6 * TAG; neu();
    lauf.current = animate(t.current, ziel, { duration: 1.9, ease: [0.23, 1, 0.32, 1], onUpdate: (ms) => { t.current = ms; neu(); } });
    return () => { lauf.current?.stop(); t.current = ziel; };
  }, []);
  useEffect(() => { if (tag !== gemeldet.current) { gemeldet.current = tag; lauf.current?.stop(); t.current = mittag(tag); neu(); } }, [tag]);
  useEffect(() => { phasenbild.decode().then(neu).catch(() => undefined); }, []);

  // Zeigersteuerung
  const zug = useRef<{ x: number; t: number; weit: boolean; spur: [number, number][] }>(undefined);
  const msProPx = () => TAG / masse(leinwand.current!.clientWidth).proTag;
  const ab = (e: React.PointerEvent) => {
    if (e.button) return;
    lauf.current?.stop();
    zug.current = { x: e.clientX, t: t.current, weit: false, spur: [[performance.now(), e.clientX]] };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const hin = (e: React.PointerEvent) => {
    const z = zug.current;
    if (!z) return;
    const dx = e.clientX - z.x;
    if (!z.weit && Math.abs(dx) < 5) return;
    if (!z.weit) { z.weit = true; setGezogen(true); }
    z.spur.push([performance.now(), e.clientX]); if (z.spur.length > 6) z.spur.shift();
    setze(z.t - dx * msProPx());
  };
  const auf = (e: React.PointerEvent) => {
    const z = zug.current;
    zug.current = undefined;
    if (!z) return;
    if (!z.weit) {
      const r = leinwand.current!.getBoundingClientRect();
      fahre(indexVon(t.current + (e.clientX - r.left - r.width / 2) * msProPx()));
      return;
    }
    const [t0, x0] = z.spur[0]!, [t1, x1] = z.spur.at(-1)!;
    const px = performance.now() - t1 < 80 && t1 > t0 ? (x1 - x0) / (t1 - t0) : 0;
    const tempo = -px * msProPx() * 1000;
    fahre(indexVon(t.current + tempo * 0.28), tempo);
  };

  // Trackpad waagerecht
  useEffect(() => {
    const el = leinwand.current!;
    let ende: ReturnType<typeof setTimeout>;
    const rad = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); lauf.current?.stop(); setGezogen(true);
      setze(t.current + e.deltaX * msProPx());
      clearTimeout(ende); ende = setTimeout(() => fahre(indexVon(t.current)), 140);
    };
    el.addEventListener('wheel', rad, { passive: false });
    return () => { el.removeEventListener('wheel', rad); clearTimeout(ende); };
  }, []);

  const taste = (e: React.KeyboardEvent) => {
    const s = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7, Home: -400, End: 400 }[e.key];
    if (!s) return;
    e.preventDefault();
    fahre(Math.max(0, Math.min(364, tag + s)), 0, true);
  };
  const info = k.tage[tag]!;

  return (
    <section className="zeitband" aria-label="Mondband">
      <canvas
        ref={leinwand} role="slider" tabIndex={0} aria-label="Tag wählen" aria-valuemin={1} aria-valuemax={365} aria-valuenow={tag + 1}
        aria-valuetext={`${kurz(info.datum)}, Mond ${ZEICHEN[info.zeichen]!.im}, ${info.zunehmend ? 'zunehmend' : 'abnehmend'}`}
        onPointerDown={ab} onPointerMove={hin} onPointerUp={auf} onPointerCancel={auf} onKeyDown={taste}
      />
      <div className="mondhuelle" ref={huelle}><Mond ref={mond} /></div>
      <button className="pfeil links" aria-label="Einen Tag zurück" disabled={tag === 0} onClick={() => fahre(tag - 1)}><ChevronLeft /></button>
      <button className="pfeil rechts" aria-label="Einen Tag weiter" disabled={tag === 364} onClick={() => fahre(tag + 1)}><ChevronRight /></button>
      <p className="ziehhinweis" data-weg={gezogen || undefined}>Ziehen, um durch das Jahr zu gehen</p>
    </section>
  );
}
