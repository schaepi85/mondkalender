import { createContext, useContext, useEffect, useRef, useState } from 'react';

/**
 * Notizen liegen auf dem eigenen Server (server/index.ts). Ist er nicht erreichbar, etwa auf
 * GitHub Pages, bleiben sie im Browser.
 */
type Notizen = Record<string, string>;
const SCHLUESSEL = 'mondkalender-2027-notizen';
/** Vorschau und GitHub Pages haben keinen Server */
const OHNE_SERVER = ['vorschau', 'pages'].includes(import.meta.env.MODE);
const lokal = {
  lies(): Notizen { try { return JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '{}') as Notizen; } catch { return {}; } },
  schreib(n: Notizen) { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(n)); return true; } catch { return false; } },
};
export type Stand = 'ruhe' | 'schreibt' | 'gespeichert' | 'browser' | 'fehler';

export function useNotizspeicher() {
  const [alle, setAlle] = useState<Notizen>(lokal.lies);
  const [stand, setStand] = useState<Stand>('ruhe');
  const server = useRef(false);
  const warten = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    if (OHNE_SERVER) return;
    fetch('/api/notizen').then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : Promise.reject(new Error('kein Server'))))
      .then((n: Notizen) => { server.current = true; setAlle(n); }).catch(() => undefined);
  }, []);

  const setze = (tag: string, text: string) => {
    setAlle((v) => { const n = { ...v }; if (text) n[tag] = text; else delete n[tag]; if (!server.current) lokal.schreib(n); return n; });
    if (!server.current) { setStand('browser'); return; }
    setStand('schreibt');
    clearTimeout(warten.current.get(tag));
    warten.current.set(tag, setTimeout(() => {
      fetch(`/api/notizen/${tag}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) })
        .then((r) => setStand(r.ok ? 'gespeichert' : 'fehler')).catch(() => setStand('fehler'));
    }, 450));
  };
  return { alle, setze, stand };
}
export const NotizKontext = createContext<ReturnType<typeof useNotizspeicher>>({ alle: {}, setze: () => undefined, stand: 'ruhe' });
export const useNotizen = () => useContext(NotizKontext);
