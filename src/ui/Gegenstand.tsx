import { gegenstand } from '../lib/orte.ts';

/** Gedrucktes Medaillon aus dem Bogen public/bild/objekte.webp (6 × 6). */
export function Gegenstand({ id, className = '' }: { id: string; className?: string }) {
  const i = gegenstand(id);
  return <span aria-hidden="true" className={`gegenstand ${className}`} style={{ backgroundPosition: `${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%` }} />;
}
