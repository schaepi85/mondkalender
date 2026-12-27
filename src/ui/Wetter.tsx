import { useEffect, useRef } from 'react';
import { ruhig } from '../lib/leinwand.ts';

type Art = 'schnee' | 'blueten' | 'gluehen' | 'laub' | null;
export const wetterArt = (m: number): Art => (m === 12 || m <= 2 ? 'schnee' : m === 4 || m === 5 ? 'blueten' : m >= 6 && m <= 8 ? 'gluehen' : m >= 9 && m <= 11 ? 'laub' : null);

/** Leichte Bewegung in der Landschaft je Jahreszeit. Ruht außerhalb des Bildes und bei reduzierter Bewegung. */
export function Wetter({ monat }: { monat: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const art = wetterArt(monat);
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!;
    if (!art || ruhig()) { c.clearRect(0, 0, el.width, el.height); return; }
    let lauf = 0, sichtbar = true;
    const d = Math.min(devicePixelRatio || 1, 2), z = Math.random;
    const n = art === 'schnee' ? 90 : art === 'gluehen' ? 26 : 26;
    const p = Array.from({ length: n }, () => ({ x: z(), y: z(), t: 0.35 + z() * 0.65, p: z() * 6.28, f: Math.floor(z() * 3) }));
    let alt = performance.now();
    const farben = art === 'laub' ? ['#b4552a', '#c98a35', '#8e3a2c'] : ['#f6dfe2', '#fbf1ee', '#eec6cf'];
    const mal = (t: number) => {
      if (!sichtbar) return;
      lauf = requestAnimationFrame(mal);
      const dt = Math.min(0.05, (t - alt) / 1000); alt = t;
      const b = el.clientWidth, h = el.clientHeight;
      if (el.width !== Math.round(b * d) || el.height !== Math.round(h * d)) { el.width = Math.round(b * d); el.height = Math.round(h * d); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, b, h);
      for (const q of p) {
        const s = t / 1000 + q.p;
        if (art === 'gluehen') {
          const x = (q.x + Math.sin(s * 0.23) * 0.03) * b, y = h * (0.62 + q.y * 0.32) + Math.sin(s * 0.5) * 14, a = Math.max(0, Math.sin(s * 0.9)) ** 3;
          const g = c.createRadialGradient(x, y, 0, x, y, 11 * q.t); g.addColorStop(0, `rgba(240,236,150,${a})`); g.addColorStop(0.25, `rgba(214,220,110,${a * 0.5})`); g.addColorStop(1, 'rgba(214,220,110,0)');
          c.fillStyle = g; c.fillRect(x - 12, y - 12, 24, 24); continue;
        }
        const v = art === 'schnee' ? 0.045 : 0.05;
        q.y += dt * v * q.t * 1.4; q.x += dt * (Math.sin(s * 0.7) * 0.012 + (art === 'schnee' ? 0.004 : 0.016)) * q.t;
        if (q.y > 1.03) { q.y = -0.03; q.x = z(); } if (q.x > 1.03) q.x = -0.03;
        const x = q.x * b, y = q.y * h;
        if (art === 'schnee') { c.globalAlpha = 0.35 + q.t * 0.5; c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(x, y, 0.8 + q.t * 1.8, 0, 7); c.fill(); }
        else { c.save(); c.translate(x, y); c.rotate(s * 0.9); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(s * 1.3))); c.globalAlpha = 0.9; c.fillStyle = farben[q.f]!; c.beginPath(); const g = (art === 'laub' ? 6.5 : 4.4) * q.t; c.ellipse(0, 0, g, g * 0.58, 0, 0, 7); c.fill(); c.restore(); }
      }
      c.globalAlpha = 1;
    };
    const io = new IntersectionObserver(([e]) => { sichtbar = e!.isIntersecting; cancelAnimationFrame(lauf); if (sichtbar) { alt = performance.now(); lauf = requestAnimationFrame(mal); } });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(lauf); };
  }, [art]);
  return <canvas ref={ref} className="wetter" aria-hidden="true" />;
}
