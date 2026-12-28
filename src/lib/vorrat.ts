/** Handys und Tablets bekommen kleinere Bilder (public/…/m, erzeugt von scripts/mobil.py). Dieselbe Bedingung steht in stil.css. */
export const MOBIL = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const KLEIN = /^(bild|moon|tage)\/(objekte|tierkreis|pflanze|monat-\d+|farbe|hoehe|(?!tiefe-|klein-)(?<=tage\/)[a-z]+)$/;
export const pfad = (n: string) => `${import.meta.env.BASE_URL}${MOBIL ? n.replace(KLEIN, '$1/m/$2') : n}.webp`;

/**
 * Arbeit, die nicht zum ersten Bild gehört, aber fertig sein soll, bevor jemand hinscrollt.
 * Sie beginnt, sobald die Szene steht, läuft der Reihe nach und macht zwischen den Schritten Platz für Eingaben.
 */
const schlange: (() => unknown)[] = [];
let offen = false, laeuft = false;
const pause = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 250 }) : setTimeout(r, 40)));
async function arbeite() {
  if (!offen || laeuft) return;
  laeuft = true;
  for (let f = schlange.shift(); f; f = schlange.shift()) { await pause(); try { await f(); } catch { /* wird beim Hinscrollen erneut versucht */ } }
  laeuft = false;
}
export function danach(f: () => unknown): () => void {
  schlange.push(f); void arbeite();
  return () => { const i = schlange.indexOf(f); if (i >= 0) schlange.splice(i, 1); };
}
export function oeffne() { offen = true; void arbeite(); }
if (typeof window !== 'undefined') setTimeout(oeffne, 5000); // falls die Szene nie fertig wird, etwa ohne WebGL
