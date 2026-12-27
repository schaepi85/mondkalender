import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import statisch from '@fastify/static';
import { kalender, tagesrat } from '../shared/kalender.ts';
import { TAETIGKEITEN, taetigkeit } from '../shared/regeln.ts';
import { ZEICHEN } from '../shared/zeichen.ts';
import { alsIcs } from '../shared/ics.ts';

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATEI = process.env.NOTIZEN_DATEI ?? join(WURZEL, 'data', 'notizen.json');
const PORT = Number(process.env.PORT ?? 2027);
/** Ohne Anmeldung, daher nur auf dem eigenen Rechner erreichbar, solange HOST nicht gesetzt ist. */
const HOST = process.env.HOST ?? '127.0.0.1';

const notizen: Record<string, string> = existsSync(DATEI) ? JSON.parse(await readFile(DATEI, 'utf8')) : {};
let kette = Promise.resolve();
/** Erst daneben schreiben, dann umbenennen: ein Absturz hinterlässt nie eine halbe Datei. */
const sichere = () => (kette = kette.catch(() => undefined).then(async () => {
  await mkdir(dirname(DATEI), { recursive: true });
  await writeFile(`${DATEI}.neu`, JSON.stringify(notizen, null, 2));
  await rename(`${DATEI}.neu`, DATEI);
}));

const app = Fastify({ logger: { level: 'warn' }, bodyLimit: 64 * 1024 });

app.get('/api/notizen', async () => notizen);
app.put<{ Params: { tag: string }; Body: { text: string } }>('/api/notizen/:tag', {
  schema: { body: { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 4000 } } } },
}, async (anfrage, antwort) => {
  const { tag } = anfrage.params;
  if (!kalender().index.has(tag)) return antwort.code(404).send({ fehler: 'Diesen Tag gibt es im Kalender nicht.' });
  if (anfrage.body.text) notizen[tag] = anfrage.body.text; else delete notizen[tag];
  await sichere();
  return { ok: true };
});

app.get('/api/taetigkeiten', async () => TAETIGKEITEN.map(({ id, name, bereich, regel }) => ({ id, name, bereich, regel })));
app.get<{ Params: { tag: string } }>('/api/tag/:tag', async (anfrage, antwort) => {
  const k = kalender();
  const t = k.tage[k.index.get(anfrage.params.tag) ?? -1];
  if (!t) return antwort.code(404).send({ fehler: 'Diesen Tag gibt es im Kalender nicht.' });
  const zeit = (ms?: number) => (ms ? new Date(ms).toISOString() : undefined);
  return {
    tag: t.iso, zeichen: ZEICHEN[t.zeichen]!.name, zunehmend: t.zunehmend, phase: t.phase && { art: t.phase.art, um: zeit(t.phase.ms) }, feiertag: t.feiertag,
    wechsel: t.wechsel.map((w) => ({ um: zeit(w.ms), nach: ZEICHEN[w.zeichen]!.name })),
    rat: tagesrat(t).map((r) => ({ id: r.t.id, name: r.t.name, stufe: r.stufe, ab: zeit(r.von), bis: zeit(r.bis) })),
  };
});
/** Abonnierbar in Apple-, Google- und Outlook-Kalendern: /api/kalender/haare-schneiden.ics */
app.get<{ Params: { datei: string } }>('/api/kalender/:datei', async (anfrage, antwort) => {
  const t = taetigkeit(anfrage.params.datei.replace(/\.ics$/, ''));
  if (!t) return antwort.code(404).send({ fehler: 'Diese Tätigkeit gibt es nicht.' });
  return antwort.type('text/calendar; charset=utf-8').send(alsIcs(t));
});

if (existsSync(join(WURZEL, 'dist'))) await app.register(statisch, { root: join(WURZEL, 'dist') });
await app.listen({ port: PORT, host: HOST });
console.log(`Mondkalender läuft auf http://${HOST}:${PORT}`);
