import { ZEICHEN } from '../../shared/zeichen.ts';
import { TAG, WT, uhr, versatz, wochentag, zuDatum } from '../../shared/zeit.ts';
import { deklination } from '../../shared/himmel.ts';
import { kalender, type Tag } from '../../shared/kalender.ts';
import { bewerte, type Stufe, type Taetigkeit } from '../../shared/regeln.ts';
import { GRUND, MOND, NACHT } from './farben.ts';
import sternbilder from './sternbilder.json';

/** Deklination vorab in 3-Stunden-Schritten, dazwischen linear: genügt für eine glatte Linie. */
const SCHRITT = TAG / 8;
let welle: Float32Array | undefined;
export function hoehe(ms: number): number {
  const k = kalender();
  if (!welle) {
    const n = Math.ceil((k.bis - k.von) / SCHRITT) + 2;
    welle = new Float32Array(n);
    for (let i = 0; i < n; i++) welle[i] = deklination(k.von + i * SCHRITT);
  }
  const f = Math.max(0, Math.min(welle.length - 2, (ms - k.von) / SCHRITT));
  const i = Math.floor(f);
  return (welle[i]! * (1 - (f - i)) + welle[i + 1]! * (f - i)) / 29;
}

export const phasenbild = new Image();
phasenbild.src = `${import.meta.env.BASE_URL}moon/phasen.webp`;
export const bildnummer = (phase: number) => Math.round(phase / 6) % 60;

export interface Bandmass {
  breite: number; hoehe: number; von: number; msProPx: number; mitte: number; ausschlag: number;
  /** Ortszeit statt Weltzeit: hält die Tageszellen auch über die Zeitumstellung gleich breit */
  ort?: boolean;
}
const xVon = (m: Bandmass, ms: number) => (ms - m.von + (m.ort ? versatz(ms) - versatz(m.von) : 0)) / m.msProPx;
export const yVon = (m: Bandmass, ms: number) => m.mitte - hoehe(ms) * m.ausschlag;

export function zeichneFelder(c: CanvasRenderingContext2D, m: Bandmass) {
  const bis = m.von + m.breite * m.msProPx;
  for (const a of kalender().abschnitte) {
    if (a.bis <= m.von || a.von >= bis) continue;
    const x = Math.floor(xVon(m, a.von));
    c.fillStyle = GRUND[ZEICHEN[a.zeichen]!.element];
    c.fillRect(x, 0, Math.ceil(xVon(m, a.bis)) - x + 1, m.hoehe);
  }
}

export function zeichneWelle(c: CanvasRenderingContext2D, m: Bandmass, staerke: number, deckung: number) {
  c.beginPath();
  for (let x = 0; x <= m.breite + 4; x += 4) {
    const y = yVon(m, m.von + x * m.msProPx);
    if (x) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.globalAlpha = deckung; c.strokeStyle = MOND; c.lineWidth = staerke; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
}

function zeichneSternbild(c: CanvasRenderingContext2D, zeichen: number, x: number, y: number, g: number, deckung: number) {
  const s = sternbilder[zeichen]!;
  c.save(); c.translate(x, y); c.strokeStyle = MOND; c.fillStyle = MOND; c.lineWidth = 1;
  c.globalAlpha = deckung * 0.34; c.beginPath();
  for (const l of s.linien) l.forEach((i, n) => { const [a, b] = s.sterne[i]! as [number, number, number]; if (n) c.lineTo(a * g, b * g); else c.moveTo(a * g, b * g); });
  c.stroke(); c.globalAlpha = deckung * 0.85;
  for (const [a, b, mag] of s.sterne as [number, number, number][]) { c.beginPath(); c.arc(a * g, b * g, Math.max(0.9, 3.6 - mag * 0.55), 0, 7); c.fill(); }
  c.restore();
}

/** Das große Band der Tagesansicht. Der Hauptmond liegt als WebGL-Fläche darüber. */
export function zeichneHeld(c: CanvasRenderingContext2D, breite: number, hoch: number, t: number, proTag: number, radius: number): Bandmass {
  const msProPx = TAG / proTag;
  const m: Bandmass = { breite, hoehe: hoch, von: t - (breite / 2) * msProPx, msProPx, mitte: hoch * 0.57, ausschlag: hoch * 0.085 };
  const bis = m.von + breite * msProPx;
  const klein = breite < 720;
  zeichneFelder(c, m);

  // Zeichenfelder: Name klebt links, solange sein Feld im Bild ist
  const k = kalender();
  const felder: { zeichen: number; von: number; bis: number }[] = [];
  for (const a of k.abschnitte) {
    if (a.bis <= m.von - 4 * TAG || a.von >= bis + 4 * TAG) continue;
    const l = felder.at(-1);
    if (l && l.zeichen === a.zeichen) l.bis = a.bis; else felder.push({ zeichen: a.zeichen, von: a.von, bis: a.bis });
  }
  const rand = klein ? 20 : 48;
  const gross = klein ? 38 : Math.min(80, breite * 0.052);
  for (const f of felder) {
    const x0 = (f.von - m.von) / msProPx, x1 = (f.bis - m.von) / msProPx;
    if (x1 < -200 || x0 > breite + 200) continue;
    zeichneSternbild(c, f.zeichen, (x0 + x1) / 2, m.mitte, Math.min((x1 - x0) * 0.78, hoch * 0.6), 0.9);
    c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0 - 6, hoch); c.clip();
    c.fillStyle = MOND; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.font = `500 ${gross}px "Texturina Variable", serif`;
    const name = ZEICHEN[f.zeichen]!.name;
    const bn = c.measureText(name).width;
    let x = Math.min(Math.max(x0 + (klein ? 14 : 28), rand), x1 - bn - (klein ? 14 : 28));
    if (!klein) {
      // Der Name weicht dem großen Mond nach rechts aus und wechselt erst dann die Seite, wenn links Platz ist
      const l = breite / 2 - radius - 26, r = breite / 2 + radius + 26;
      if (x + bn > l && x < r && r + bn + 10 <= x1) { const s = Math.min(1, (x + bn - l) / 70); x += (r - x) * s * s * (3 - 2 * s); }
    }
    const y = klein ? 96 : 108 + gross * 0.42;
    c.fillText(name, x, y);
    c.font = `450 ${klein ? 14 : 16}px "Schibsted Grotesk Variable", sans-serif`; c.globalAlpha = 0.86;
    const beginn = zuDatum(f.von);
    c.fillText(`ab ${WT[wochentag(beginn)]} ${beginn.t}.${beginn.m}., ${uhr(f.von)} Uhr`, x + 2, y + (klein ? 20 : 28)); c.restore();
  }

  zeichneWelle(c, m, 1.5, 0.55);

  // Nachbartage auf der Welle, Lineal unten
  const erster = Math.floor((m.von - TAG) / TAG) * TAG;
  const nebenmond = klein ? 34 : 58;
  c.textAlign = 'center';
  for (let s = erster; s < bis + TAG; s += TAG) {
    const mittag = s + TAG / 2 - versatz(s + TAG / 2);
    const x = (mittag - m.von) / msProPx;
    const abstand = Math.abs(x - breite / 2);
    const sicht = Math.min(1, Math.max(0, (abstand - radius - nebenmond * 0.2) / (nebenmond * 0.9)));
    const y = yVon(m, mittag);
    if (sicht > 0 && phasenbild.complete && phasenbild.naturalWidth) {
      const i = bildnummer(phaseGrob(mittag));
      c.globalAlpha = sicht; c.drawImage(phasenbild, (i % 10) * 128, Math.floor(i / 10) * 128, 128, 128, x - nebenmond / 2, y - nebenmond / 2, nebenmond, nebenmond); c.globalAlpha = 1;
    }
    const d = zuDatum(mittag);
    const nah = Math.max(0, 1 - abstand / (proTag * 0.6));
    c.fillStyle = MOND; c.globalAlpha = 0.72 + nah * 0.28;
    c.font = `${450 + Math.round(nah * 250)} ${klein ? 14 : 16}px "Schibsted Grotesk Variable", sans-serif`;
    c.fillText(`${WT[wochentag(d)]} ${d.t}.`, x, hoch - (klein ? 18 : 24));
    c.globalAlpha = 0.4; const xs = x - proTag / 2; c.fillRect(Math.round(xs), hoch - (klein ? 34 : 44), 1, klein ? 34 : 44); c.globalAlpha = 1;
  }
  return m;
}

/** Phase aus den bekannten Mondwechseln interpoliert, genau genug für kleine Bilder. */
export function phaseGrob(ms: number): number {
  const p = kalender().phasen;
  const g = { neu: 0, erstes: 90, voll: 180, letztes: 270 } as const;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i]!, b = p[i + 1]!;
    if (ms >= a.ms && ms < b.ms) return (g[a.art] + (90 * (ms - a.ms)) / (b.ms - a.ms)) % 360;
  }
  return 0;
}

const SCHLEIER: Record<Stufe, number> = { 2: 0, 1: 0.4, 0: 0.82, [-1]: 0.82 };

/** Eine Reihe aus aufeinanderfolgenden Tagen für Monat und Jahr. */
export function zeichneReihe(c: CanvasRenderingContext2D, breite: number, hoch: number, tage: (Tag | null)[], filter: Taetigkeit | undefined, mix: number, namen: boolean) {
  const erster = tage.findIndex(Boolean);
  if (erster < 0) return;
  const zelle = breite / tage.length;
  const msProPx = TAG / zelle;
  const m: Bandmass = { breite, hoehe: hoch, von: tage[erster]!.start - erster * TAG, msProPx, mitte: hoch * (!namen ? 0.36 : zelle < 90 ? 0.48 : 0.4), ausschlag: hoch * (!namen ? 0.16 : zelle < 90 ? 0.1 : 0.15), ort: true };
  zeichneFelder(c, m);
  zeichneWelle(c, m, 1, 0.5);
  if (filter && mix > 0) {
    tage.forEach((t) => t?.lagen.forEach(({ abschnitt, lage }) => {
      const stufe = bewerte(filter, lage);
      const x0 = Math.floor(xVon(m, abschnitt.von)), x1 = Math.floor(xVon(m, abschnitt.bis));
      c.fillStyle = `rgba(${NACHT}, ${SCHLEIER[stufe] * mix})`; c.fillRect(x0, 0, x1 - x0, hoch);
      if (stufe === -1) {
        c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, hoch); c.clip(); c.strokeStyle = MOND; c.globalAlpha = 0.2 * mix; c.lineWidth = 1; c.beginPath();
        for (let x = Math.floor(x0 / 9) * 9 - hoch; x < x1; x += 9) { c.moveTo(x, hoch); c.lineTo(x + hoch, 0); }
        c.stroke(); c.restore();
      }
    }));
  }
  tage.forEach((t, i) => { if (!t) c.clearRect(Math.round(i * zelle), 0, Math.ceil(zelle), hoch); });
  if (namen) {
    c.fillStyle = MOND; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const klein = zelle < 90;
    const ende = m.von + breite * msProPx;
    const w = kalender().wechsel;
    const marken = [{ ms: tage[erster]!.start, zeichen: [...w].reverse().find((x) => x.ms <= tage[erster]!.start)?.zeichen ?? 0, uhr: false }, ...w.filter((x) => x.ms > tage[erster]!.start && x.ms < ende).map((x) => ({ ...x, uhr: true }))];
    marken.forEach((x, i) => {
      const px = i === 0 ? Math.max(0, erster * zelle) : xVon(m, x.ms);
      if (x.uhr && px < erster * zelle) return;
      if ((marken[i + 1] ? xVon(m, marken[i + 1]!.ms) : breite) - px < (klein ? 46 : 96)) return;
      const tagDazu = tage[Math.floor(px / zelle + 0.001)];
      if (!tagDazu && x.uhr) return;
      if (!tage[Math.min(tage.length - 1, Math.floor((px + 30) / zelle))]) return;
      c.font = `500 ${klein ? 13 : 19}px "Texturina Variable", serif`;
      c.fillText(ZEICHEN[x.zeichen]!.name, px + (klein ? 4 : 10), hoch - (klein ? 7 : 11));
    });
  }
}
