/** Schreibt je Tätigkeit eine Kalenderdatei nach dist/kalender/, abonnierbar auch ohne eigenen Server. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { alsIcs } from '../shared/ics.ts';
import { TAETIGKEITEN } from '../shared/regeln.ts';

const ziel = fileURLToPath(new URL('../dist/kalender/', import.meta.url));
mkdirSync(ziel, { recursive: true });
for (const t of TAETIGKEITEN) writeFileSync(`${ziel}${t.id}.ics`, alsIcs(t));
console.log(`${TAETIGKEITEN.length} Kalenderdateien geschrieben`);
