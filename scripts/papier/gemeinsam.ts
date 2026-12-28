/** Bausteine beider Papierkalender (A4 quer, Maße in Millimetern). */
import { ZEICHEN, type Element } from '../../shared/zeichen.ts';
import { ZEICHNE, MASS, STRICH } from '../../src/lib/muster.ts';
import { GRUND, GOLD, KNOCHEN } from '../../src/lib/farben.ts';

export const TUSCHE = '#1f1b2c', ZIEGEL = '#b5402c', BLAU = '#243070';
export const bild = (n: string) => `bild/${n}`;
export const mondnummer = (phase: number) => Math.round(phase / 6) % 60;

/** Fängt die Zeichenbefehle der Bildschirmmuster als SVG-Pfad auf. */
class Stift {
  d = ''; private n(...z: number[]) { return z.map((x) => +x.toFixed(2)).join(' '); }
  moveTo(x: number, y: number) { this.d += `M${this.n(x, y)}`; } lineTo(x: number, y: number) { this.d += `L${this.n(x, y)}`; } closePath() { this.d += 'Z'; }
  bezierCurveTo(...z: number[]) { this.d += `C${this.n(...z)}`; }
  arc(x: number, y: number, r: number) { this.d += `A${this.n(r, r)} 0 0 1 ${this.n(x + r, y)}`; }
}
const zufall = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Muster eines Elements als ein Pfad über die ganze Fläche. mm = Größe eines Bildschirmpixels in Millimetern. */
export function musterpfad(e: Element, x0: number, y0: number, b: number, h: number, mm: number): string {
  const [kb, kh] = MASS[e], s = new Stift(), nx = Math.ceil(b / mm / kb) + 1, ny = Math.ceil(h / mm / kh) + 2; let d = '';
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) for (const [ox, oy] of [[0, 0], [0.5, 0.5]] as const) {
    s.d = '';
    // Schuppen: nur der sichtbare obere Teil jedes Bogens
    if (e === 'wasser') { const x = (i + ox) * kb, y = (j + oy) * kh; for (const r of [27, 19, 11]) { const w = r === 27 ? 1.04 : 0.94; s.d += `M${(x - Math.sin(w) * r).toFixed(1)} ${(y - Math.cos(w) * r).toFixed(1)}A${r} ${r} 0 0 1 ${(x + Math.sin(w) * r).toFixed(1)} ${(y - Math.cos(w) * r).toFixed(1)}`; } }
    else ZEICHNE[e](s as unknown as CanvasRenderingContext2D, (i + ox) * kb, (j + oy) * kh);
    d += s.d;
  }
  return `<g transform="translate(${x0} ${y0}) scale(${mm})"><path d="${d}" fill="none" stroke="${STRICH[e]}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></g>`;
}
export function sterne(keim: number, x0: number, y0: number, b: number, h: number, n: number): string {
  let gold = '', hell = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + zufall(keim, i) * b, y = y0 + zufall(keim, i + 50) * h, s = zufall(keim, i + 100); let d = '';
    if (s < 0.6) { const r = 0.16 + s * 0.3; d = `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
    else { const r = 0.9 + (s - 0.6) * 4; for (let z = 0; z < 16; z++) { const w = (z * Math.PI) / 8, l = z % 2 ? r * 0.17 : z % 4 ? r * 0.42 : r; d += `${z ? 'L' : 'M'}${(x + Math.sin(w) * l).toFixed(2)} ${(y - Math.cos(w) * l * 1.15).toFixed(2)}`; } d += 'Z'; }
    if (zufall(keim, i + 150) > 0.5) gold += d; else hell += d;
  }
  return `<path d="${gold}" fill="${GOLD}"/><path d="${hell}" fill="${KNOCHEN}"/>`;
}
/** Strahlenkranz um den Mond, Radius r */
export const strahlen = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) scale(${r / 74})" stroke="${GOLD}" stroke-linecap="round">${Array.from({ length: 72 }, (_, i) => `<path d="M0 ${-78}V${-(i % 6 === 0 ? 97 : i % 3 === 0 ? 90 : i % 2 ? 82 : 85)}" transform="rotate(${i * 5})" stroke-width="${i % 3 === 0 ? 1.1 : 0.8}"/>`).join('')}</g>`;
export const mond = (phase: number, x: number, y: number, r: number) => `${strahlen(x, y, r)}<image href="${bild(`mond-${mondnummer(phase)}.png`)}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"/>`;
export const figur = (z: number, x: number, y: number, g: number) => `<image href="${bild(`z-${ZEICHEN[z]!.id}.png`)}" x="${x - g / 2}" y="${y - g / 2}" width="${g}" height="${g}"/>`;
export const grund = (e: Element) => GRUND[e];
/** Geschnittene Kante, unten an einer Fläche entlang */
export function kante(b: number, y: number, farbe: string, keim = 1): string { let d = `M0 ${y + 4}V${y}`; for (let x = 0, i = 0; x < b; i++) { x = Math.min(b, x + 3 + zufall(keim, i) * 4); d += `L${x.toFixed(1)} ${(y - 1 + zufall(keim, i + 300) * 1.5).toFixed(2)}`; } return `<path d="${d}V${y + 4}Z" fill="${farbe}"/>`; }

export const STIL = `
@font-face{font-family:G;src:url(schrift/g.woff2);font-weight:100 900} @font-face{font-family:A;src:url(schrift/a.woff2);font-weight:400 900} @font-face{font-family:A;src:url(schrift/ae.woff2);font-weight:400 900;unicode-range:U+0100-02FF,U+1E00-1EFF}
@page{size:297mm 210mm;margin:0} *{box-sizing:border-box;margin:0;padding:0} html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:450 9.5pt/1.3 A;color:${TUSCHE};font-variant-numeric:lining-nums} h1,h2,h3{font-family:G;font-weight:500;line-height:1} ul{list-style:none}
.s{position:relative;width:297mm;height:210mm;overflow:hidden;break-after:page;background:#fff} .s:last-child{break-after:auto} .s>svg{position:absolute;left:0;top:0}
.kette{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M0 7L7 1.600L14 7L7 12.400Z' fill='none' stroke='%23b07c22' stroke-width='1.300'/%3E%3C/svg%3E") 0 0/2.6mm 2.6mm repeat-x;height:2.6mm}`;
export const seite = (titel: string, stil: string, inhalt: string[]) => `<!doctype html><html lang="de"><meta charset="utf-8"><title>${titel}</title><style>${STIL}${stil}</style><body>${inhalt.map((x) => `<section class="s">${x}</section>`).join('\n')}</body></html>`;
export const svg = (x: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210">${x}</svg>`;

/** Tierkreisrad mit Mondgesicht für die Titelblätter */
export function rad(cx: number, cy: number, r: number): string {
  const innen = r * 0.6, p = (w: number, q: number) => `${(cx + Math.cos(w) * q).toFixed(2)} ${(cy + Math.sin(w) * q).toFixed(2)}`;
  return `<circle cx="${cx}" cy="${cy}" r="${r + 1.6}" fill="${GOLD}"/>${ZEICHEN.map((z, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2 - Math.PI / 12, b = a + Math.PI / 6, m = (a + b) / 2, q = (r + innen) / 2, f = r * 0.36;
    return `<clipPath id="k${i}"><path d="M${p(a, innen)}L${p(a, r)}A${r} ${r} 0 0 1 ${p(b, r)}L${p(b, innen)}A${innen} ${innen} 0 0 0 ${p(a, innen)}Z"/></clipPath><g clip-path="url(#k${i})"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${GRUND[z.element]}"/>${musterpfad(z.element, cx + Math.cos(m) * q - r * 0.35, cy + Math.sin(m) * q - r * 0.35, r * 0.7, r * 0.7, 0.13)}</g><path d="M${p(a, innen)}L${p(a, r)}" stroke="${GOLD}" stroke-width=".7"/><image href="${bild(`z-${z.id}.png`)}" x="${cx + Math.cos(m) * q - f / 2}" y="${cy + Math.sin(m) * q - f / 2}" width="${f}" height="${f}"/>`;
  }).join('')}<circle cx="${cx}" cy="${cy}" r="${innen}" fill="${BLAU}" stroke="${GOLD}" stroke-width="1.1"/>${mond(180, cx, cy, innen * 0.7)}`;
}
