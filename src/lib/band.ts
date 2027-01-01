import { ZEICHEN, type Element } from '../../shared/zeichen.ts';
import { TAG, WT, tageszeit, versatz, wochentag, zuDatum } from '../../shared/zeit.ts';
import { deklination } from '../../shared/himmel.ts';
import { kalender, type Tag } from '../../shared/kalender.ts';
import { sperre } from '../../shared/besondere.ts';
import { bewerte, type Stufe, type Taetigkeit } from '../../shared/regeln.ts';
import { GOLD, GRUND, KNOCHEN, PAPIER, TUSCHE } from './farben.ts';
import { muster } from './muster.ts';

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

export function zeichneFelder(c: CanvasRenderingContext2D, m: Bandmass, fein: boolean) {
  const bis = m.von + m.breite * m.msProPx;
  for (const a of kalender().abschnitte) {
    if (a.bis <= m.von || a.von >= bis) continue;
    const x = Math.floor(xVon(m, a.von));
    const e: Element = ZEICHEN[a.zeichen]!.element, b = Math.ceil(xVon(m, a.bis)) - x + 1, p = muster(c, e, fein);
    c.fillStyle = GRUND[e]; c.fillRect(x, 0, b, m.hoehe);
    // Das Muster wandert mit der Zeit, nicht mit dem Bildschirm
    if (p) { const x0 = xVon(m, a.von); c.save(); c.beginPath(); c.rect(x, 0, b, m.hoehe); c.clip(); c.translate(x0, 0); c.fillStyle = p; c.fillRect(x - x0, 0, b, m.hoehe); c.restore(); }
  }
}

export function zeichneWelle(c: CanvasRenderingContext2D, m: Bandmass, staerke: number, deckung: number) {
  c.beginPath();
  for (let x = 0; x <= m.breite + 4; x += 4) {
    const y = yVon(m, m.von + x * m.msProPx);
    if (x) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.globalAlpha = deckung; c.strokeStyle = GOLD; c.lineWidth = staerke; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
}

export interface Feld { zeichen: number; x0: number; x1: number }

/** Feste Sterne je Tag, damit der Himmel beim Ziehen mitwandert. */
const stern = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Himmel der Tagesansicht: Farbfelder, Sterne, Mondbahn, Namen. Figuren, Mond und Landschaft liegen als eigene Flächen darüber. */
export function zeichneHimmel(c: CanvasRenderingContext2D, breite: number, hoch: number, t: number, proTag: number, radius: number): { masse: Bandmass; felder: Feld[] } {
  const msProPx = TAG / proTag;
  const klein = breite < 720;
  const m: Bandmass = { breite, hoehe: hoch, von: t - (breite / 2) * msProPx, msProPx, mitte: hoch * (klein ? 0.465 : 0.42), ausschlag: hoch * 0.055 };
  const bis = m.von + breite * msProPx;
  zeichneFelder(c, m, false);
  // Geschnitzte Sterne: acht Zacken bei den großen, Punkte bei den kleinen
  for (let d = Math.floor(m.von / TAG) - 1; d < bis / TAG + 1; d++) for (let i = 0; i < 16; i++) {
    const x = (d * TAG + stern(d, i) * TAG - m.von) / msProPx, y = 74 + stern(d, i + 40) * hoch * 0.5, s = stern(d, i + 80);
    c.fillStyle = stern(d, i + 120) > 0.55 ? GOLD : KNOCHEN; c.globalAlpha = 0.95;
    if (s < 0.72) { c.beginPath(); c.arc(x, y, 0.9 + s * 0.9, 0, 7); c.fill(); continue; }
    const r = 4 + (s - 0.72) * 34; c.beginPath();
    for (let z = 0; z < 16; z++) { const w = (z * Math.PI) / 8, l = z % 2 ? r * 0.17 : z % 4 ? r * 0.42 : r; c.lineTo(x + Math.sin(w) * l, y - Math.cos(w) * l * 1.15); }
    c.fill();
  }
  c.globalAlpha = 1;

  const k = kalender();
  const roh: { zeichen: number; von: number; bis: number }[] = [];
  for (const a of k.abschnitte) {
    if (a.bis <= m.von - 4 * TAG || a.von >= bis + 4 * TAG) continue;
    const l = roh.at(-1);
    if (l && l.zeichen === a.zeichen) l.bis = a.bis; else roh.push({ zeichen: a.zeichen, von: a.von, bis: a.bis });
  }
  const rand = klein ? 20 : 48;
  const gross = klein ? 40 : Math.min(76, breite * 0.052);
  const felder: Feld[] = [];
  for (const f of roh) {
    const x0 = (f.von - m.von) / msProPx, x1 = (f.bis - m.von) / msProPx;
    if (x1 < -200 || x0 > breite + 200) continue;
    felder.push({ zeichen: f.zeichen, x0, x1 });
    c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0 - 6, hoch); c.clip();
    c.fillStyle = KNOCHEN; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.font = `500 ${gross}px "Grenze Gotisch Variable", serif`;
    const name = ZEICHEN[f.zeichen]!.name, bn = c.measureText(name).width;
    let x = Math.min(Math.max(x0 + (klein ? 14 : 28), rand), x1 - bn - (klein ? 14 : 28));
    if (!klein) {
      const l = breite / 2 - radius - 26, r = breite / 2 + radius + 26;
      if (x + bn > l && x < r && r + bn + 10 <= x1) { const s = Math.min(1, (x + bn - l) / 70); x += (r - x) * s * s * (3 - 2 * s); }
    }
    const y = klein ? 92 : 104 + gross * 0.42;
    c.fillText(name, x, y);
    c.font = `500 ${klein ? 16 : 19}px "Alegreya Variable", serif`;
    const beginn = zuDatum(f.von);
    c.fillText(`ab ${WT[wochentag(beginn)]} ${tageszeit(f.von)}`, x + 2, y + (klein ? 20 : 27)); c.restore();
  }

  zeichneWelle(c, m, 2, 0.95);
  const erster = Math.floor((m.von - TAG) / TAG) * TAG, nebenmond = klein ? 30 : 50;
  for (let s = erster; s < bis + TAG; s += TAG) {
    const mittag = s + TAG / 2 - versatz(s + TAG / 2), x = (mittag - m.von) / msProPx;
    const sicht = Math.min(1, Math.max(0, (Math.abs(x - breite / 2) - radius - nebenmond * 0.2) / (nebenmond * 0.9)));
    if (sicht > 0 && phasenbild.complete && phasenbild.naturalWidth) {
      const i = bildnummer(phaseGrob(mittag)), y = yVon(m, mittag);
      c.globalAlpha = sicht; const g = phasenbild.naturalWidth / 10; c.drawImage(phasenbild, (i % 10) * g, Math.floor(i / 10) * g, g, g, x - nebenmond / 2, y - nebenmond / 2, nebenmond, nebenmond); c.globalAlpha = 1;
    }
  }
  return { masse: m, felder };
}

/** Tageslineal am unteren Rand, liegt vor der Landschaft. */
export function zeichneLineal(c: CanvasRenderingContext2D, breite: number, hoch: number, t: number, proTag: number) {
  const msProPx = TAG / proTag, von = t - (breite / 2) * msProPx, bis = von + breite * msProPx, klein = breite < 720;
  c.fillStyle = TUSCHE; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (let s = Math.floor((von - TAG) / TAG) * TAG; s < bis + TAG; s += TAG) {
    const mittag = s + TAG / 2 - versatz(s + TAG / 2), x = (mittag - von) / msProPx, d = zuDatum(mittag);
    const nah = Math.max(0, 1 - Math.abs(x - breite / 2) / (proTag * 0.6));
    c.globalAlpha = 0.8 + nah * 0.2; c.font = `${450 + Math.round(nah * 350)} ${klein ? 16 : 18}px "Alegreya Variable", serif`;
    c.fillText(`${WT[wochentag(d)]} ${d.t}.`, x, hoch - 13);
    c.globalAlpha = 0.55; c.fillRect(Math.round(x - proTag / 2), 0, 1.5, 16);
  }
  c.globalAlpha = 1;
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

/** Was nicht passt, verblasst zu Papier */
const SCHLEIER: Record<Stufe, number> = { 2: 0, 1: 0.42, 0: 0.88, [-1]: 0.88 };

/** Eine Reihe aus aufeinanderfolgenden Tagen für Monat und Jahr. */
export function zeichneReihe(c: CanvasRenderingContext2D, breite: number, hoch: number, tage: (Tag | null)[], filter: Taetigkeit | undefined, mix: number, namen: boolean) {
  const erster = tage.findIndex(Boolean);
  if (erster < 0) return;
  const zelle = breite / tage.length;
  const msProPx = TAG / zelle;
  const m: Bandmass = { breite, hoehe: hoch, von: tage[erster]!.start - erster * TAG, msProPx, mitte: hoch * (!namen ? 0.36 : zelle < 90 ? 0.48 : 0.4), ausschlag: hoch * (!namen ? 0.16 : zelle < 90 ? 0.1 : 0.15), ort: true };
  zeichneFelder(c, m, true);
  zeichneWelle(c, m, 1.4, 0.9);
  if (filter && mix > 0) {
    tage.forEach((t) => t?.lagen.forEach(({ abschnitt, lage }) => {
      const stufe = filter.zeit && (t.datum.m < filter.zeit[0] || t.datum.m > filter.zeit[1]) ? 0 : sperre(t.datum, filter.id) ? -1 : bewerte(filter, lage);
      const x0 = Math.floor(xVon(m, abschnitt.von)), x1 = Math.floor(xVon(m, abschnitt.bis));
      c.fillStyle = `rgba(${PAPIER}, ${SCHLEIER[stufe] * mix})`; c.fillRect(x0, 0, x1 - x0, hoch);
      if (stufe === -1) {
        c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, hoch); c.clip(); c.strokeStyle = TUSCHE; c.globalAlpha = 0.3 * mix; c.lineWidth = 1; c.beginPath();
        for (let x = Math.floor(x0 / 9) * 9 - hoch; x < x1; x += 9) { c.moveTo(x, hoch); c.lineTo(x + hoch, 0); }
        c.stroke(); c.restore();
      }
    }));
  }
  tage.forEach((t, i) => { if (!t) c.clearRect(Math.round(i * zelle), 0, Math.ceil(zelle), hoch); });
  if (namen) {
    c.fillStyle = mix > 0.5 ? TUSCHE : KNOCHEN; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const klein = zelle < 90;
    const ende = m.von + breite * msProPx, letzte = (tage.findLastIndex(Boolean) + 1) * zelle;
    const w = kalender().wechsel;
    const marken = [{ ms: tage[erster]!.start, zeichen: [...w].reverse().find((x) => x.ms <= tage[erster]!.start)?.zeichen ?? 0, uhr: false }, ...w.filter((x) => x.ms > tage[erster]!.start && x.ms < ende).map((x) => ({ ...x, uhr: true }))];
    marken.forEach((x, i) => {
      const px = i === 0 ? Math.max(0, erster * zelle) : xVon(m, x.ms);
      if (x.uhr && px < erster * zelle) return;
      c.font = `550 ${klein ? 15 : 22}px "Grenze Gotisch Variable", serif`;
      if (Math.min(letzte, marken[i + 1] ? xVon(m, marken[i + 1]!.ms) : letzte) - px < c.measureText(ZEICHEN[x.zeichen]!.name).width + (klein ? 6 : 16)) return;
      const tagDazu = tage[Math.floor(px / zelle + 0.001)];
      if (!tagDazu && x.uhr) return;
      if (!tage[Math.min(tage.length - 1, Math.floor((px + 30) / zelle))]) return;
      c.fillText(ZEICHEN[x.zeichen]!.name, px + (klein ? 4 : 10), hoch - (klein ? 7 : 11));
    });
  }
}
