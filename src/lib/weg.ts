import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { heuteIndex, kalender } from '../../shared/kalender.ts';
import { taetigkeit } from '../../shared/regeln.ts';
import { ruhig } from './leinwand.ts';

export type Weg = { sicht: 'tag'; tag: number } | { sicht: 'monat'; monat: number; t?: string } | { sicht: 'jahr'; t?: string } | { sicht: 'wissen' };

export function lies(hash: string): Weg {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  const k = kalender();
  if (k.index.has(h)) return { sicht: 'tag', tag: k.index.get(h)! };
  const m = /^monat-(\d{1,2})(?:-(.+))?$/.exec(h);
  if (m && +m[1]! >= 1 && +m[1]! <= 12) return { sicht: 'monat', monat: +m[1]!, t: taetigkeit(m[2] ?? '')?.id };
  const j = /^jahr(?:-(.+))?$/.exec(h);
  if (j) return { sicht: 'jahr', t: taetigkeit(j[1] ?? '')?.id };
  if (h === 'wissen') return { sicht: 'wissen' };
  return { sicht: 'tag', tag: heuteIndex() ?? 0 };
}
export const alsHash = (w: Weg): string =>
  w.sicht === 'tag' ? `#${kalender().tage[w.tag]!.iso}` : w.sicht === 'monat' ? `#monat-${w.monat}${w.t ? `-${w.t}` : ''}` : w.sicht === 'jahr' ? `#jahr${w.t ? `-${w.t}` : ''}` : '#wissen';

/** Wechsel zwischen den Ansichten laufen als View Transition: der kleine Mond wächst zum großen. */
export function useWeg() {
  const [weg, setWeg] = useState<Weg>(() => lies(location.hash));
  useEffect(() => {
    const f = () => setWeg(lies(location.hash));
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const schreib = (w: Weg, art: 'pushState' | 'replaceState') => { try { history[art](null, '', alsHash(w)); } catch { /* eingebettete Vorschau ohne eigene Adresse */ } };
  const geh = (w: Weg, von?: HTMLElement | null) => {
    const wechsel = () => { schreib(w, 'pushState'); flushSync(() => setWeg(w)); scrollTo(0, 0); };
    if (!document.startViewTransition || ruhig()) return wechsel();
    if (von) von.style.viewTransitionName = 'mond';
    const v = document.startViewTransition(() => { if (von) von.style.viewTransitionName = ''; wechsel(); });
    v.finished.catch(() => undefined);
  };
  const ersetze = (w: Weg) => { schreib(w, 'replaceState'); setWeg(w); };
  return { weg, geh, ersetze };
}
export type Geh = ReturnType<typeof useWeg>['geh'];
