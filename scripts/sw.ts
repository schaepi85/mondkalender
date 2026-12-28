/** Schreibt dist/sw.js mit einer Liste aller Dateien und ihrer Prüfsummen: Unverändertes bleibt nach einem Update auf dem Gerät. */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const dateien = Object.fromEntries(readdirSync(dist, { recursive: true, withFileTypes: true }).filter((e) => e.isFile())
  .map((e) => `${e.parentPath}/${e.name}`.replaceAll('//', '/').slice(dist.length)).filter((n) => n !== 'sw.js' && !n.startsWith('kalender/')).sort()
  .map((n) => [n, createHash('sha256').update(readFileSync(dist + n)).digest('hex').slice(0, 12)]));

writeFileSync(`${dist}sw.js`, `const DATEIEN = ${JSON.stringify(dateien)};
const LAGER = 'mondkalender', WURZEL = self.registration.scope;
const marke = (n) => WURZEL + n + '?h=' + DATEIEN[n];
const name = (u) => { const n = u.split(/[?#]/)[0]; return n.startsWith(WURZEL) ? n.slice(WURZEL.length) || 'index.html' : undefined; };
async function hol(n) {
  const lager = await caches.open(LAGER), da = await lager.match(marke(n));
  if (da) return da;
  const neu = await fetch(WURZEL + (n === 'index.html' ? '' : n), { cache: 'no-cache' });
  if (neu.ok) await lager.put(marke(n), neu.clone());
  return neu;
}
const KERN = Object.keys(DATEIEN).filter((n) => n === 'index.html' || /^assets\\/.*(js|css|latin-(opsz|wght)-normal.*woff2)$/.test(n));
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(Promise.all(KERN.map(hol))); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const lager = await caches.open(LAGER), gilt = new Set(Object.keys(DATEIEN).map(marke));
  for (const r of await lager.keys()) if (!gilt.has(r.url)) await lager.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const n = name(e.request.url);
  // Die Seite selbst kommt aus dem Netz, damit Änderungen sofort ankommen, und nur ohne oder bei lahmem Netz aus dem Lager
  if (e.request.mode === 'navigate' && n === 'index.html') { e.respondWith(Promise.race([fetch(e.request), new Promise((_, f) => setTimeout(f, 2500))]).catch(() => hol('index.html'))); return; }
  if (n && DATEIEN[n]) e.respondWith(hol(n));
});
self.addEventListener('message', (e) => e.waitUntil((async () => {
  const { dateien, alles, mobil } = e.data;
  const doppelt = (n) => mobil ? DATEIEN[n.replace(/^(bild|moon|tage)\\//, '$1/m/')] : n.includes('/m/');
  const liste = new Set([...dateien.filter((n) => DATEIEN[n]), ...(alles ? Object.keys(DATEIEN).filter((n) => !doppelt(n)) : [])]);
  for (const n of liste) await hol(n).catch(() => undefined);
})()));
`);
console.log(`${Object.keys(dateien).length} Dateien im Gerätespeicher-Verzeichnis`);
