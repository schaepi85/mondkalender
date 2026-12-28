import type { Element } from '../../shared/zeichen.ts';

/**
 * Geschnittene Muster je Element, damit die Felder auch ohne Farbe zu unterscheiden sind:
 * Feuer züngelt, Erde liegt in Rauten, Luft kringelt sich, Wasser steht in Schuppen.
 */
export const MASS: Record<Element, [number, number]> = { feuer: [44, 60], erde: [40, 40], luft: [88, 56], wasser: [56, 28] };
export const ZEICHNE: Record<Element, (c: CanvasRenderingContext2D, x: number, y: number) => void> = {
  feuer: (c, x, y) => { c.moveTo(x, y + 26); c.bezierCurveTo(x - 13, y + 14, x - 9, y + 2, x + 3, y - 9); c.bezierCurveTo(x + 1, y + 2, x + 13, y + 10, x + 4, y + 26); c.moveTo(x + 1, y + 20); c.bezierCurveTo(x - 4, y + 13, x - 2, y + 9, x + 2, y + 4); },
  erde: (c, x, y) => { c.moveTo(x - 14, y); c.lineTo(x, y - 14); c.lineTo(x + 14, y); c.lineTo(x, y + 14); c.closePath(); c.moveTo(x - 4, y); c.lineTo(x, y - 4); c.lineTo(x + 4, y); c.lineTo(x, y + 4); c.closePath(); },
  luft: (c, x, y) => { c.moveTo(x - 30, y + 8); c.bezierCurveTo(x - 12, y + 12, x + 16, y + 12, x + 18, y - 2); c.bezierCurveTo(x + 18, y - 13, x + 3, y - 12, x + 4, y - 3); c.bezierCurveTo(x + 5, y + 2, x + 11, y + 1, x + 11, y - 3); c.moveTo(x - 18, y + 15); c.bezierCurveTo(x, y + 19, x + 16, y + 17, x + 26, y + 9); },
  wasser: (c, x, y) => { for (const r of [27, 19, 11]) { c.moveTo(x - r, y); c.arc(x, y, r, Math.PI, 0); } },
};
export const STRICH: Record<Element, string> = { feuer: '#e8764f', erde: '#c2933a', luft: '#9c8ecb', wasser: '#4a9c92' };
const kacheln = new Map<string, HTMLCanvasElement>();

export function muster(c: CanvasRenderingContext2D, e: Element, fein: boolean): CanvasPattern | null {
  const f = fein ? 0.5 : 1, d = 2, [b, h] = MASS[e], name = e + f;
  let k = kacheln.get(name);
  if (!k) {
    k = document.createElement('canvas'); k.width = b * f * d; k.height = h * f * d;
    const x = k.getContext('2d')!; x.scale(f * d, f * d); x.strokeStyle = STRICH[e]; x.globalAlpha = fein ? 0.55 : 0.6; x.lineWidth = fein ? 1.7 : 1.5; x.lineCap = 'round'; x.lineJoin = 'round';
    // je eine Form in der Ecke und in der Mitte, über den Rand hinaus wiederholt; Schuppen decken sich gegenseitig
    const orte: [number, number][] = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 2; j++) orte.push([i * b, j * h], [(i + 0.5) * b, (j + 0.5) * h]);
    orte.sort((p, q) => p[1] - q[1]);
    for (const [px, py] of orte) {
      if (e === 'wasser') { x.save(); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.beginPath(); x.arc(px, py, 28, 0, 7); x.fill(); x.restore(); }
      x.beginPath(); ZEICHNE[e](x, px, py); x.stroke();
    }
    kacheln.set(name, k);
  }
  const p = c.createPattern(k, 'repeat'); p?.setTransform(new DOMMatrix().scale(1 / d)); return p;
}
