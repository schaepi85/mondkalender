import { animate, type AnimationPlaybackControls } from 'motion';
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { TAG, kurz, tageImMonat } from '../../shared/zeit.ts';
import { kalender } from '../../shared/kalender.ts';
import { ZEICHEN } from '../../shared/zeichen.ts';
import { mondstand } from '../../shared/himmel.ts';
import { phasenbild, yVon, zeichneHimmel, zeichneLineal, type Feld } from '../lib/band.ts';
import { GRUND } from '../lib/farben.ts';
import { ruhig, useLeinwand } from '../lib/leinwand.ts';
import { Relief, blickwinkel, rgb, schleife, type Quad } from '../lib/relief.ts';
import { oeffne } from '../lib/vorrat.ts';
import { Mond, type MondGriff } from './Mond.tsx';

const mittag = (i: number) => { const t = kalender().tage[i]!; return (t.start + t.ende) / 2; };
const masse = (b: number, h: number) => ({ proTag: b < 720 ? Math.max(118, b * 0.36) : Math.min(300, b * 0.19), radius: Math.min(h * 0.235, b < 720 ? b * 0.25 : 190) });
const SEITEN = 949 / 3033;
let schonGezeigt = false;

export interface BandGriff { fahre(i: number): void }

/** Die Szene der Tagesansicht: Himmel, Tierkreisfiguren als Relief, Mond, Landschaft mit Tiefe. Ziehen bewegt die Zeit. */
export function Zeitband({ tag, onTag, onRuhe, ref, children }: { tag: number; onTag: (i: number) => void; onRuhe: (i: number) => void; ref: Ref<BandGriff>; children?: React.ReactNode }) {
  const k = kalender();
  const t = useRef(mittag(tag));
  const mond = useRef<MondGriff>(null);
  const huelle = useRef<HTMLDivElement>(null);
  const szene = useRef<HTMLElement>(null);
  const figuren = useRef<HTMLCanvasElement>(null);
  const land = useRef<HTMLCanvasElement>(null);
  const lauf = useRef<AnimationPlaybackControls>(undefined);
  const gemeldet = useRef(tag);
  const stand = useRef({ felder: [] as Feld[], mx: 0, my: 0, radius: 100, licht: 0.5 });
  const [gezogen, setGezogen] = useState(schonGezeigt);

  const [lineal, neuLineal] = useLeinwand((c, b, h) => zeichneLineal(c, b, h, t.current, masse(b, innerHeight).proTag), []);
  const [leinwand, neuHimmel] = useLeinwand((c, b, h) => {
    const { proTag, radius } = masse(b, h);
    const { masse: m, felder } = zeichneHimmel(c, b, h, t.current, proTag, radius);
    const y = yVon(m, t.current), el = huelle.current;
    stand.current = { felder, mx: b / 2, my: y, radius, licht: (1 - Math.cos((mondstand(t.current).phase * Math.PI) / 180)) / 2 };
    if (el) { el.style.width = el.style.height = `${radius * 2}px`; el.style.transform = `translate(${b / 2 - radius}px, ${y - radius}px)`; }
    mond.current?.setze(t.current);
  }, []);
  const neu = () => { neuHimmel(); neuLineal(); };

  // Räumliche Ebenen
  useEffect(() => {
    let malRef: ((zeit: number) => void) | undefined;
    const anstoss = () => malRef?.(performance.now());
    const fig = Relief.neu(figuren.current!, anstoss), lan = Relief.neu(land.current!, anstoss);
    let farbe: [number, number, number] | undefined;
    const mal = (zeit: number) => {
      const el = szene.current!, b = el.clientWidth, h = el.clientHeight, s = stand.current;
      const [bx, by] = ruhig() ? [0, 0] : blickwinkel(zeit);
      const licht = 0.35 + s.licht * 0.65;
      // Figuren beginnen unter Zeichenname und Uhrzeit, siehe zeichneHimmel
      const unterNamen = b < 720 ? 116 : 140 + Math.min(62, b * 0.043) * 0.42;
      const figDa = fig?.zeichne(s.felder.map(({ zeichen: z, x0, x1 }): Quad => {
        const g = Math.min((x1 - x0) * 0.86, h * (b < 720 ? 0.4 : 0.5)), halb = g * 0.42;
        let cx = (x0 + x1) / 2;
        const weg = s.radius + halb * 0.72, dx = cx - s.mx;
        if (Math.abs(dx) < weg) { const seite = dx >= 0 ? 1 : -1, platz = seite > 0 ? x1 - halb - cx : cx - halb - x0; cx += seite * Math.max(0, Math.min(weg - Math.abs(dx), platz + halb * 0.3)); }
        const zelle: [number, number, number, number] = [(z % 4) / 4, Math.floor(z / 4) / 3, 1 / 4, 1 / 3];
        return { bild: 'bild/tierkreis', tiefe: 'bild/tiefe-tierkreis', x: cx - g / 2, y: Math.max(h * (b < 720 ? 0.41 : 0.45) - g / 2, unterNamen), w: g, h: g, zelle, schub: [bx * 0.05, by * 0.04], dreh: [bx * 0.3, by * 0.12],
          licht: [s.mx, s.my, 190], grund: 0.2, kraft: 0.95 * licht + 0.15, form: 7, deckung: 0.78, dunst: 0.55, nebel: rgb(GRUND[ZEICHEN[z]!.element]) };
      }));
      const d = new Date(t.current + TAG / 24), m = d.getUTCMonth(), tg = d.getUTCDate() - 1 + d.getUTCHours() / 24, len = tageImMonat(k.jahr, m + 1);
      const mitte = s.felder.find((f) => f.x0 <= s.mx && f.x1 > s.mx), ziel = rgb(GRUND[ZEICHEN[mitte?.zeichen ?? 0]!.element]);
      farbe = farbe ? (farbe.map((v, i) => v + (ziel[i]! - v) * 0.08) as [number, number, number]) : ziel;
      const w = Math.max(b * 1.14, (h * 0.5) / SEITEN), hh = w * SEITEN;
      const ebene = (monat: number, f: number, deckung: number): Quad => ({ bild: `bild/monat-${monat + 1}`, tiefe: `bild/tiefe-monat-${monat + 1}`, x: -(w - b) * Math.max(0, Math.min(1, f)), y: Math.max(h - hh + 2, h * 0.34), w, h: hh,
        schub: [bx * 0.014 + (f - 0.5) * 0.075, by * 0.018], mitte: 0.1, licht: [s.mx, s.my + 30, 240], grund: 0.42 + s.licht * 0.2, kraft: 0.5 + s.licht * 0.75, form: 5, dunst: 0.62, nebel: farbe!.map((v) => v * 1.15) as [number, number, number], unten: 1, deckung });
      const q = [ebene(m, tg / len, 1)];
      const rest = len - tg;
      if (rest < 0.6 && m < 11) q.unshift({ ...ebene(m + 1, 0, 1) }), (q[1]!.deckung = rest / 0.6);
      if (figDa) figuren.current!.dataset.bereit = 'ja';
      if (lan?.zeichne(q) && !land.current!.dataset.bereit) { land.current!.dataset.bereit = 'ja'; oeffne(); }
      if (rest < 6 && m < 11) lan?.vorladen(`bild/monat-${m + 2}`, `bild/tiefe-monat-${m + 2}`);
    };
    malRef = mal;
    const stopp = schleife(szene.current!, mal, ruhig());
    return () => { stopp(); malRef = undefined; fig?.schluss(); lan?.schluss(); };
  }, []);

  const indexVon = (ms: number) => Math.max(0, Math.min(k.tage.length - 1, Math.round((ms - mittag(0)) / TAG)));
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
    lauf.current = animate(t.current, ziel, { type: 'spring', visualDuration: 0.5, bounce: 0, velocity: tempo, restDelta: TAG / 2000, restSpeed: TAG / 200, onUpdate: setze, onComplete: () => onRuhe(i) });
  };
  useImperativeHandle(ref, () => ({ fahre: (i) => fahre(Math.max(0, Math.min(364, i))) }));

  // Beim ersten Öffnen läuft der Mond eine Woche bis zum gewählten Tag
  useLayoutEffect(() => {
    if (schonGezeigt || ruhig()) { schonGezeigt = true; return; }
    schonGezeigt = true;
    const ziel = mittag(tag);
    t.current = ziel - 7 * TAG; neu();
    lauf.current = animate(t.current, ziel, { duration: 2.4, ease: [0.23, 1, 0.32, 1], onUpdate: (ms) => { t.current = ms; neu(); } });
    return () => { lauf.current?.stop(); t.current = ziel; };
  }, []);
  useEffect(() => { if (tag !== gemeldet.current) { gemeldet.current = tag; lauf.current?.stop(); t.current = mittag(tag); neu(); } }, [tag]);
  useEffect(() => { phasenbild.decode().then(neu).catch(() => undefined); }, []);

  const zug = useRef<{ x: number; t: number; weit: boolean; spur: [number, number][] }>(undefined);
  const msProPx = () => TAG / masse(leinwand.current!.clientWidth, leinwand.current!.clientHeight).proTag;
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
  useEffect(() => {
    const el = szene.current!;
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
    <section className="szene" aria-label="Mond, Himmel und Landschaft" ref={szene}>
      <canvas ref={leinwand} className="ebene" aria-hidden="true" />
      <canvas ref={figuren} className="ebene bild" aria-hidden="true" />
      <div className="mondhuelle" ref={huelle}><Mond ref={mond} /></div>
      <canvas ref={land} className="ebene bild" aria-hidden="true" />
      <div
        className="griff" role="slider" tabIndex={0} aria-label="Tag wählen" aria-valuemin={1} aria-valuemax={365} aria-valuenow={tag + 1}
        aria-valuetext={`${kurz(info.datum)}, Mond ${ZEICHEN[info.zeichen]!.im}, ${info.zunehmend ? 'zunehmend' : 'abnehmend'}`}
        onPointerDown={ab} onPointerMove={hin} onPointerUp={auf} onPointerCancel={auf} onKeyDown={taste}
      />
      <div className="szenentext">{children}<p className="ziehhinweis" data-weg={gezogen || undefined}>Ziehen, um durch das Jahr zu gehen</p></div>
      <canvas ref={lineal} className="lineal" aria-hidden="true" />
    </section>
  );
}
