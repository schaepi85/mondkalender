import { MOBIL, danach } from './vorrat.ts';

/** Legt Gesehenes dauerhaft auf dem Gerät ab. Vom Startbildschirm aus geöffnet, kommt alles dazu, dann läuft der Kalender ohne Netz. */
export function speichere() {
  if (!import.meta.env.PROD || import.meta.env.MODE === 'vorschau' || !('serviceWorker' in navigator)) return;
  const app = matchMedia('(display-mode: standalone)').matches;
  addEventListener('load', () => danach(async () => {
    await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
    const sw = (await navigator.serviceWorker.ready).active, wurzel = new URL('./', location.href).href;
    sw?.postMessage({ dateien: performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.startsWith(wurzel)).map((n) => n.slice(wurzel.length)), alles: app, mobil: MOBIL });
  }));
}
