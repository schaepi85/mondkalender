import { mkdirSync, writeFileSync } from 'node:fs';
import { TAETIGKEITEN } from '../../shared/regeln.ts';
import type { Element } from '../../shared/zeichen.ts';
import { grund, musterpfad } from './gemeinsam.ts';
import { PFLANZENTEIL, ZONE } from '../../src/lib/orte.ts';
mkdirSync('papier', { recursive: true });
writeFileSync('papier/zonen.json', JSON.stringify({ taetigkeiten: TAETIGKEITEN.map((t) => t.id), zonen: ZONE, pflanze: PFLANZENTEIL }));
// Elementmuster als Bild: einmal gespeichert statt auf jedem Blatt neu gezeichnet, das druckt schneller
for (const e of ['feuer', 'erde', 'luft', 'wasser'] as Element[]) writeFileSync(`papier/muster-${e}.html`, `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1188" height="840" viewBox="0 0 297 210"><rect width="297" height="210" fill="${grund(e)}"/>${musterpfad(e, 0, 0, 297, 210, 0.2)}</svg>`);
