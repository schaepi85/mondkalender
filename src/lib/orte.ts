/** Lage jeder Tätigkeit auf den gemalten Bühnen. Reihenfolge der Gegenstände = TAETIGKEITEN. */
import { TAETIGKEITEN } from '../../shared/regeln.ts';
import type { ZeichenId } from '../../shared/zeichen.ts';

/** Figur: Anteile von Breite und Höhe */
export const FIGUR_SEITEN = 527 / 1121;
export const FIGUR: Record<string, [number, number]> = {
  'haare-schneiden': [0.6, 0.02], 'haare-faerben': [0.4, 0.02], dauerwelle: [0.38, 0.06], gesichtspflege: [0.58, 0.09], zahnarzt: [0.5, 0.125], eingriffe: [0.6, 0.29],
  'leicht-essen': [0.44, 0.4], hautreinigung: [0.18, 0.33], nagelpflege: [0.09, 0.57], warzen: [0.88, 0.53], 'eingewachsene-naegel': [0.38, 0.985],
};
/** Leuchtende Stellen je Zeichen: x, y, Radius (Anteil der Höhe) */
export const ZONE: Record<ZeichenId, [number, number, number][]> = {
  widder: [[0.5, 0.07, 0.11]], stier: [[0.5, 0.16, 0.075]], zwillinge: [[0.24, 0.27, 0.13], [0.76, 0.27, 0.13], [0.09, 0.54, 0.08], [0.91, 0.54, 0.08]],
  krebs: [[0.5, 0.28, 0.11]], loewe: [[0.55, 0.265, 0.085]], jungfrau: [[0.5, 0.39, 0.1]], waage: [[0.5, 0.455, 0.11]], skorpion: [[0.5, 0.52, 0.09]],
  schuetze: [[0.4, 0.62, 0.1], [0.6, 0.62, 0.1]], steinbock: [[0.4, 0.735, 0.07], [0.61, 0.735, 0.07]], wassermann: [[0.4, 0.84, 0.09], [0.62, 0.84, 0.09]], fische: [[0.38, 0.97, 0.075], [0.62, 0.97, 0.075]],
};
/** Erdbeerpflanze: Ellipsen je Pflanzenteil: x, y, rx, ry */
export const PFLANZE_SEITEN = 732 / 891;
export const PFLANZENTEIL = {
  erde: [[50, 84, 44, 24]], wasser: [[24, 26, 30, 21], [21, 58, 27, 20], [56, 37, 22, 16]], luft: [[38, 9, 21, 15], [66, 9, 24, 15]], feuer: [[87, 36, 20, 21], [84, 63, 22, 16]],
} as const;

export const gegenstand = (id: string) => TAETIGKEITEN.findIndex((t) => t.id === id);
