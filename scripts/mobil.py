"""Kleinere Fassungen der großen Bilder für Handy und Tablet, dazu die blassen Drucke von Figur und Pflanze.
Aufruf: python3 scripts/mobil.py"""
import os, sys, numpy as np, cv2
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
lies = lambda n: cv2.imread(f'{P}/{n}.webp', cv2.IMREAD_UNCHANGED)
def schreib(n, b, q): os.makedirs(os.path.dirname(f'{P}/{n}'), exist_ok=True); cv2.imwrite(f'{P}/{n}.webp', b, [cv2.IMWRITE_WEBP_QUALITY, q])
def klein(b, w, h):
    if b.ndim == 2 or b.shape[2] == 3: return cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA)
    v = b.astype(np.float32); v[..., :3] *= v[..., 3:] / 255; v = cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA)
    v[..., :3] = np.where(v[..., 3:] > 0, v[..., :3] * 255 / np.maximum(v[..., 3:], 1e-3), 0); return np.clip(v, 0, 255).astype(np.uint8)
for n, w, q in [('bild/objekte', 1728, 72), ('bild/tierkreis', 1600, 68), ('bild/pflanze', 560, 80)] + [(f'bild/monat-{i}', 1600, 76) for i in range(1, 13)] + [('moon/gesicht', 760, 84)]:
    b = lies(n); o, d = n.split('/'); schreib(f'{o}/m/{d}', klein(b, w, round(w * b.shape[0] / b.shape[1])), q)
# blasse Fassungen: nur der Schwarzdruck, als wäre die Farbe noch nicht aufgetragen
for n in ('figur', 'pflanze'):
    b = lies(f'bild/{n}').astype(np.float32); g = b[..., :3] @ np.array([.0722, .7152, .2126], np.float32); a = b[..., 3] / 255 * np.clip((235 - g) / 190, 0, 1)
    schreib(f'bild/{n}-matt', klein(np.dstack([np.full(g.shape + (3,), (60, 40, 44), np.float32), a * 150]).astype(np.uint8), 560, round(560 * b.shape[0] / b.shape[1])), 80)
