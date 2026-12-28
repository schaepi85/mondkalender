/** Lage jeder Tätigkeit an der Figur und an der Pflanze. Reihenfolge der Gegenstände = TAETIGKEITEN. */
import { TAETIGKEITEN } from '../../shared/regeln.ts';
import type { ZeichenId } from '../../shared/zeichen.ts';

/** Figur: Anteile von Breite und Höhe */
export const FIGUR: Record<string, [number, number]> = {
  'haare-schneiden': [0.6, 0.02], 'haare-faerben': [0.4, 0.02], dauerwelle: [0.38, 0.06], gesichtspflege: [0.58, 0.09], zahnarzt: [0.5, 0.125], eingriffe: [0.6, 0.29],
  'leicht-essen': [0.44, 0.4], hautreinigung: [0.18, 0.33], nagelpflege: [0.09, 0.57], warzen: [0.88, 0.53], 'eingewachsene-naegel': [0.38, 0.985],
};
/** Leuchtende Stellen je Zeichen: x, y, Radius (Anteil der Höhe) */
export const ZONE: Record<ZeichenId, [number, number, number][]> = {
  widder: [[0.5, 0.075, 0.1]], stier: [[0.5, 0.175, 0.06]], zwillinge: [[0.23, 0.27, 0.085], [0.77, 0.27, 0.085], [0.15, 0.42, 0.075], [0.85, 0.42, 0.075], [0.07, 0.57, 0.06], [0.93, 0.57, 0.06]],
  krebs: [[0.5, 0.25, 0.1]], loewe: [[0.5, 0.29, 0.075]], jungfrau: [[0.5, 0.44, 0.09]], waage: [[0.37, 0.56, 0.07], [0.63, 0.56, 0.07]], skorpion: [[0.5, 0.525, 0.075]],
  schuetze: [[0.38, 0.63, 0.08], [0.62, 0.63, 0.08]], steinbock: [[0.38, 0.72, 0.07], [0.62, 0.72, 0.07]], wassermann: [[0.38, 0.85, 0.08], [0.62, 0.85, 0.08]], fische: [[0.34, 0.965, 0.065], [0.66, 0.965, 0.065]],
};
/** Erdbeerpflanze: Ellipsen je Pflanzenteil: x, y, rx, ry */
export const PFLANZENTEIL = {
  erde: [[50, 86, 52, 19]], wasser: [[20, 27, 26, 18], [14, 57, 25, 19], [81, 28, 23, 19], [52, 38, 12, 10]], luft: [[43, 8, 17, 12], [67, 6, 17, 12]], feuer: [[76, 57, 24, 16], [93, 50, 13, 13]],
} as const;

export const gegenstand = (id: string) => TAETIGKEITEN.findIndex((t) => t.id === id);
