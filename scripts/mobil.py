"""Kleinere Fassungen der großen Bilder für Handy und Tablet, dazu fertig abgedunkelte Figuren (spart CSS-Filter) und die App-Symbole.
Aufruf: python3 scripts/mobil.py [mond.png]   (mond.png: quadratisches Mondbild mit Transparenz, 512 px oder größer)"""
import os, sys, numpy as np, cv2
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
lies = lambda n: cv2.imread(f'{P}/{n}.webp', cv2.IMREAD_UNCHANGED)
def schreib(n, b, q): os.makedirs(os.path.dirname(f'{P}/{n}'), exist_ok=True); cv2.imwrite(f'{P}/{n}.webp', b, [cv2.IMWRITE_WEBP_QUALITY, q])
def klein(b, w, h):
    if b.ndim == 2 or b.shape[2] == 3: return cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA)
    v = b.astype(np.float32); v[..., :3] *= v[..., 3:] / 255; v = cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA)
    v[..., :3] = np.where(v[..., 3:] > 0, v[..., :3] * 255 / np.maximum(v[..., 3:], 1e-3), 0); return np.clip(v, 0, 255).astype(np.uint8)
for n, w, q in [('bild/objekte', 1728, 80), ('bild/tierkreis', 1760, 78), ('bild/pflanze', 560, 80)] + [(f'bild/monat-{i}', 1600, 76) for i in range(1, 13)] + [('moon/farbe', 2048, 80), ('moon/hoehe', 2048, 80)]:
    b = lies(n); o, d = n.split('/'); schreib(f'{o}/m/{d}', klein(b, w, round(w * b.shape[0] / b.shape[1])), q)
# matte Fassungen: Helligkeit, Sättigung und Deckkraft eingerechnet
for n, hell, satt, deck in (('figur', .42, 1, .75), ('pflanze', .3, .55, 1)):
    b = lies(f'bild/{n}').astype(np.float32); f = 460 / b.shape[1]; g = b[..., :3] @ np.array([.0722, .7152, .2126], np.float32)
    b[..., :3] = (g[..., None] + (b[..., :3] - g[..., None]) * satt) * hell; b[..., 3] *= deck
    schreib(f'bild/{n}-matt', klein(np.clip(b, 0, 255).astype(np.uint8), 460, round(b.shape[0] * f)), 80)
if len(sys.argv) > 1:
    m = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED).astype(np.float32); os.makedirs(P + '/app', exist_ok=True)
    for g, anteil, n in ((192, .74, 'symbol-192'), (512, .74, 'symbol-512'), (180, .74, 'apple')):
        s = round(g * anteil); k = klein(np.clip(m, 0, 255).astype(np.uint8), s, s).astype(np.float32); a = k[..., 3:] / 255; grund = np.zeros((g, g, 3), np.float32); grund[:] = (0x56, 0x22 + 8, 0x1c)
        o = (g - s) // 2; grund[o:o + s, o:o + s] = k[..., :3] * a + grund[o:o + s, o:o + s] * (1 - a); cv2.imwrite(f'{P}/app/{n}.png', grund.astype(np.uint8))
