"""Baut public/bild aus den Rohbildern (0..35 Gegenstände in Reihenfolge von TAETIGKEITEN, 36..47 Tierkreis,
48..59 Landschaften Januar bis Dezember, e-figur, e-pflanze).
Aufruf: python3 scripts/buehne.py <ordner>"""
import sys, os, numpy as np, cv2
Q = sys.argv[1]; Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'bild'); os.makedirs(Z, exist_ok=True)
lies = lambda n: cv2.imread(f'{Q}/{n}.png', cv2.IMREAD_UNCHANGED)
def klein(b, w, h):
    v = b.astype(np.float32); v[..., :3] *= v[..., 3:] / 255; v = cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA)
    v[..., :3] = np.where(v[..., 3:] > 0, v[..., :3] * 255 / np.maximum(v[..., 3:], 1e-3), 0); return np.clip(v, 0, 255).astype(np.uint8)
def rahmen(b): return cv2.boundingRect((b[..., 3] > 14).astype(np.uint8))
def schreib(n, b, q): cv2.imwrite(f'{Z}/{n}.webp', b, [cv2.IMWRITE_WEBP_QUALITY, q])
def bogen(nummern, spalten, g, luft):
    aus = np.zeros((-(-len(nummern) // spalten) * g, spalten * g, 4), np.uint8)
    for i, n in enumerate(nummern):
        b = lies(n); x, y, w, h = rahmen(b); f = (g - 2 * luft) / max(w, h); k = klein(b[y:y + h, x:x + w], round(w * f), round(h * f))
        r, c = i // spalten * g + (g - k.shape[0]) // 2, i % spalten * g + (g - k.shape[1]) // 2; aus[r:r + k.shape[0], c:c + k.shape[1]] = k
    return aus
schreib('objekte', bogen(range(36), 6, 380, 8), 86)
schreib('tierkreis', bogen(range(36, 48), 4, 640, 10), 84)
l = [lies(i) for i in range(48, 60)]; oben = min(rahmen(b)[1] for b in l); H, W = l[0].shape[:2]; rand = 14
for i, b in enumerate(l): t = b[oben:H - rand, rand:W - rand]; schreib(f'monat-{i + 1}', klein(t, 2400, round(2400 * t.shape[0] / t.shape[1])), 82)
for i in range(1, 13): b = cv2.imread(f'{Z}/monat-{i}.webp', cv2.IMREAD_UNCHANGED); schreib(f'klein-monat-{i}', klein(b, 720, round(720 * b.shape[0] / b.shape[1])), 80)
for n in ('figur', 'pflanze'):
    b = lies('e-' + n); x, y, w, h = rahmen(b); f = min(1, 1200 / h); schreib(n, klein(b[y:y + h, x:x + w], round(w * f), round(h * f)), 88); print(n, w, h)
