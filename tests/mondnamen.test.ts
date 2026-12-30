import { expect, test } from 'vitest';
import { jahreszeiten } from '../shared/himmel.ts';
import { kalender } from '../shared/kalender.ts';
import { VOLLMONDE, mondfrage } from '../shared/mondnamen.ts';

test('jeder Neumond und Vollmond hat eine eigene Frage, sonst kein Tag', () => {
  const l = kalender().tage.map((t) => ({ t, f: mondfrage(t) })).filter((x) => x.f);
  expect(l.length).toBe(25);
  expect(new Set(l.map((x) => x.f!.frage)).size).toBe(25);
  expect(l.every((x) => x.f!.frage?.endsWith('?'))).toBe(true);
  expect(l.filter((x) => x.f!.art === 'voll').map((x) => x.f!.name)).toEqual(VOLLMONDE.map((v) => v.name));
});

test('Lenzmond ist der Ostervollmond, Herbstmond liegt dem Herbstanfang am nächsten', () => {
  const [fruehling, , herbst] = jahreszeiten(2027).map((z) => z.ms) as [number, number, number, number];
  const voll = kalender().phasen.filter((p) => p.art === 'voll').map((p) => p.ms);
  expect(new Date(voll.find((v) => v > fruehling)!).getUTCMonth()).toBe(2);
  const naechster = [...voll].sort((a, b) => Math.abs(a - herbst) - Math.abs(b - herbst))[0]!;
  expect(new Date(naechster).getUTCMonth()).toBe(8);
});
