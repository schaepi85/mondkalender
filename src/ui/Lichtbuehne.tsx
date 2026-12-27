import { useEffect, useMemo, useRef, useState } from 'react';
import type { Rat, Stufe } from '../../shared/kalender.ts';
import { TAETIGKEITEN, taetigkeit } from '../../shared/regeln.ts';
import { gegenstand } from '../lib/orte.ts';
import { ruhig } from '../lib/leinwand.ts';
import { danach } from '../lib/vorrat.ts';
import { Relief, blickwinkel, schleife } from '../lib/relief.ts';
import type { Geh } from '../lib/weg.ts';
import { Gegenstand } from './Gegenstand.tsx';
import { Karte, WORT, zeit } from './Karte.tsx';

/** Je Tätigkeit nur der wichtigste Eintrag: günstig schlägt ungünstig. */
export function einmal(raete: Rat[]): Map<string, Rat> {
  const m = new Map<string, Rat>();
  for (const r of raete) { const a = m.get(r.t.id); if (!a || r.stufe > a.stufe) m.set(r.t.id, r); }
  return m;
}

interface Platz { x: number; y: number; g: number; hell: number; kraft: number; sicht: number }
/** Verteilt Gegenstände mittig auf Reihen, benachbarte leicht versetzt. */
function reihen(ids: string[], breite: number, g: number, luft: number, oben: number, versatz: number, text: (id: string) => number, licht: Pick<Platz, 'hell' | 'kraft' | 'sicht'>, aus: Map<string, Platz>): number {
  if (!ids.length) return oben;
  const proReihe = Math.max(2, Math.floor((breite + luft) / (g + luft)));
  const n = Math.ceil(ids.length / proReihe), je = Math.ceil(ids.length / n);
  let y = oben;
  for (let r = 0; r < n; r++) {
    const teil = ids.slice(r * je, r * je + je), schritt = Math.min(g + luft * 2.2, breite / teil.length), v = teil.length > 2 ? versatz : 0;
    teil.forEach((id, i) => aus.set(id, { x: breite / 2 + (i - (teil.length - 1) / 2) * schritt, y: y + (i % 2 ? v : 0) + g / 2, g, ...licht }));
    y += g + Math.max(...teil.map(text)) + v;
  }
  return y;
}

/**
 * Haus und Garten als Gegenstände im Mondlicht: je günstiger, desto näher am Licht und desto größer.
 * Alle bleiben im Dokument und wandern beim Tageswechsel an ihren neuen Platz.
 */
export function Lichtbuehne({ raete, licht, tag, geh }: { raete: Rat[]; licht: number; tag: number; geh: Geh }) {
  const ref = useRef<HTMLDivElement>(null);
  const flaeche = useRef<HTMLCanvasElement>(null);
  const liste = useRef<HTMLUListElement>(null);
  const [breite, setBreite] = useState(() => Math.min(1240, innerWidth - 40));
  const [wahl, setWahl] = useState<string>();
  useEffect(() => { const ro = new ResizeObserver(([e]) => setBreite(e!.contentRect.width)); ro.observe(ref.current!); return () => ro.disconnect(); }, []);

  const ids = useMemo(() => TAETIGKEITEN.filter((t) => t.bereich !== 'koerper').map((t) => t.id), []);
  const heute = useMemo(() => einmal(raete), [raete]);
  const { plaetze, schatten, hoehe } = useMemo(() => {
    const mit = (s: Stufe) => ids.filter((id) => (heute.get(id)?.stufe ?? 0) === s);
    const m = new Map<string, Platz>(), klein = breite < 700, best = mit(2);
    // Höhe der Beschriftung aus der Wortlänge geschätzt, damit lange Namen die nächste Reihe nicht berühren
    const schrift = (g: number, px: number) => (id: string) => {
      const platz = (g + 18) / (px * 0.53); let zeilen = 1, voll = 0;
      for (const w of taetigkeit(id)!.name.split(' ')) { if (voll && voll + 1 + w.length > platz) { zeilen++; voll = w.length; } else voll += (voll ? 1 : 0) + w.length; }
      const r = heute.get(id); return 8 + zeilen * px * 1.22 + (r && zeit(r) ? 22 : 0) + (klein ? 18 : 16);
    };
    const g2 = klein ? Math.min(158, (breite - 16) / 2) : best.length > 7 ? 172 : best.length > 4 ? 204 : 244;
    let y = reihen(best, breite, g2, klein ? 12 : 26, klein ? 16 : 40, klein ? 14 : 36, schrift(g2, klein ? 18 : 21), { hell: 0.62, kraft: 0.85, sicht: 1 }, m);
    y = reihen(mit(1), breite, klein ? 88 : 122, klein ? 14 : 34, y + (klein ? 16 : 26), klein ? 0 : 14, schrift(klein ? 88 : 122, klein ? 14 : 16), { hell: 0.46, kraft: 0.55, sicht: 1 }, m);
    const schatten = y + (klein ? 26 : 34);
    const unten = reihen(mit(-1), breite, klein ? 84 : 112, klein ? 18 : 40, schatten + 64, 0, schrift(klein ? 84 : 112, klein ? 14 : 16), { hell: 0.13, kraft: 0.3, sicht: 1 }, m);
    mit(0).forEach((id, i, a) => m.set(id, { x: (breite * (i + 0.5)) / a.length, y: unten + 40, g: 50, hell: 0, kraft: 0, sicht: 0 }));
    return { plaetze: m, schatten, hoehe: mit(-1).length ? unten + 20 : schatten };
  }, [heute, breite, ids]);

  const ziel = useRef(plaetze); ziel.current = plaetze;
  const drueber = useRef<string>(undefined);
  const zeichenlicht = useRef(licht); zeichenlicht.current = licht;
  const jetzt = useRef(new Map<string, Platz>());
  const einmalig = useRef<(t: number) => void>(undefined);

  useEffect(() => {
    const el = flaeche.current!, still = ruhig();
    const relief = Relief.neu(el, () => still && einmalig.current?.(0));
    if (!relief) return;
    // Gegenstände zuerst, alles Weitere wartet darauf
    const da = relief.vorladen('bild/objekte', 'bild/tiefe-objekte'), weg = danach(() => da);
    const knoepfe = [...liste.current!.children] as HTMLElement[];
    const stand: string[] = [];
    let alt = 0;
    const mal = (t: number) => {
      const oben = el.getBoundingClientRect().top;
      const dt = alt ? Math.min(0.05, (t - alt) / 1000) : 1; alt = t;
      const [bx, by] = still ? [0, 0] : blickwinkel(t), rand = -Math.min(0, (el.clientWidth - ref.current!.clientWidth) / -2);
      const k = still ? 1 : 1 - Math.exp(-dt * 6.5);
      const quads = ids.map((id, i) => {
        const z = ziel.current.get(id)!; let p = jetzt.current.get(id);
        if (!p) jetzt.current.set(id, (p = { ...z }));
        // jeder Gegenstand folgt ein wenig später als sein Nachbar
        const f = still ? 1 : 1 - Math.exp(-dt * (5 + (i % 5) * 0.9)), dr = drueber.current === id ? 1.1 : 1;
        p.x += (z.x - p.x) * f; p.y += (z.y - p.y) * f; p.g += (z.g * dr - p.g) * f; p.hell += (z.hell + (dr > 1 ? 0.25 : 0) - p.hell) * k; p.kraft += (z.kraft - p.kraft) * k; p.sicht += (z.sicht - p.sicht) * k;
        const s = still ? 0 : Math.sin(t / 1700 + i * 1.3), y = p.y + s * p.g * 0.012;
        const ort = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`, gr = `${p.g.toFixed(1)}px`;
        if (stand[i] !== ort + gr) { const b = knoepfe[i]!; stand[i] = ort + gr; b.style.transform = ort; b.style.setProperty('--g', gr); }
        const n = gegenstand(id);
        return { r: p.hell, q: { bild: 'bild/objekte', tiefe: 'bild/tiefe-objekte', x: p.x - p.g / 2 + rand, y: y - p.g / 2, w: p.g, h: p.g, zelle: [(n % 6) / 6, Math.floor(n / 6) / 6, 1 / 6, 1 / 6] as [number, number, number, number],
          schub: [bx * 0.075 + s * 0.012, by * 0.05] as [number, number], dreh: [bx * 0.34 + s * 0.1, by * 0.16] as [number, number], licht: [el.clientWidth / 2, -60, p.g * 1.4 + 120] as [number, number, number],
          grund: p.hell, kraft: p.kraft * (0.75 + zeichenlicht.current * 0.45), form: 6, deckung: p.sicht, ton: (p.hell < 0.3 ? [0.72, 0.82, 1.1] : [1, 1, 1]) as [number, number, number] } };
      });
      if (relief.zeichne(quads.filter(({ q }) => q.deckung > 0.02 && (still || (oben + q.y < innerHeight + 80 && oben + q.y + q.h > -80))).sort((a, b) => a.r - b.r).map((q) => q.q))) ref.current!.dataset.raum = 'ja';
    };
    einmalig.current = mal;
    const stopp = schleife(el, mal, still);
    return () => { weg(); stopp(); relief.schluss(); einmalig.current = undefined; };
  }, []);
  useEffect(() => { if (ruhig()) requestAnimationFrame((t) => einmalig.current?.(t)); }, [plaetze]);

  return (
    <section className="lichtbuehne" style={{ '--licht': licht } as React.CSSProperties}>
      <div className="kegel" aria-hidden="true" />
      <h2 className="titel">Haus und Garten</h2>
      <div className="feld" ref={ref} style={{ height: hoehe }}>
        <div className="schatten" style={{ transform: `translateY(${schatten}px)` }} aria-hidden="true"><span>Lieber nicht</span></div>
        <canvas ref={flaeche} className="raum" aria-hidden="true" />
        <ul ref={liste}>
          {ids.map((id) => {
            const p = plaetze.get(id)!, r = heute.get(id), s = r?.stufe ?? 0, t = taetigkeit(id)!;
            return (
              <li key={id} data-stufe={s} style={{ transform: `translate(${p.x}px, ${p.y}px)`, '--g': `${p.g}px` } as React.CSSProperties}>
                <button disabled={s === 0} tabIndex={s === 0 ? -1 : undefined} aria-hidden={s === 0 || undefined} aria-label={`${t.name}: ${WORT[s]}${r && zeit(r) ? `, ${zeit(r)}` : ''}`}
                  onPointerEnter={() => { drueber.current = id; }} onPointerLeave={() => { drueber.current = undefined; }} onClick={() => setWahl(id)}>
                  <Gegenstand id={id} />
                  <span className="name">{s === -1 && t.statt ? 'Lange lüften' : t.name}{r && zeit(r) && <em>{zeit(r)}</em>}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {wahl && <Karte id={wahl} raete={raete} tag={tag} geh={geh} zu={() => setWahl(undefined)} />}
    </section>
  );
}
