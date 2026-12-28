"""Druckbilder für die Papierkalender aus public/. Aufruf über scripts/papier/baue.sh, liest papier/zonen.json, schreibt papier/bild/."""
import json, os, numpy as np, cv2
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); P, Z = W + '/public', W + '/papier/bild'; os.makedirs(Z, exist_ok=True)
lies = lambda n: cv2.imread(f'{P}/{n}.webp', cv2.IMREAD_UNCHANGED)
def schreib(n, b): cv2.imwrite(f'{Z}/{n}.png', np.clip(b, 0, 255).astype(np.uint8))
def auf_weiss(b, w=None):
    a = b[..., 3:].astype(np.float32) / 255; f = b[..., :3] * a + 255 * (1 - a)
    return cv2.resize(f, (w, round(w * f.shape[0] / f.shape[1])), interpolation=cv2.INTER_AREA) if w and w < f.shape[1] else f
def jpg(n, b, q=90): cv2.imwrite(f'{Z}/{n}.jpg', np.clip(b, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])
M = json.load(open(W + '/papier/zonen.json'))
o = lies('bild/objekte')
for i, n in enumerate(M['taetigkeiten']):
    r, c = i // 6 * 380, i % 6 * 380; f = auf_weiss(o[r:r + 380, c:c + 380], 300); jpg(f'm-{n}', f)
    g = cv2.cvtColor(f.astype(np.float32) / 255, cv2.COLOR_BGR2GRAY)[..., None]; jpg(f'x-{n}', 255 * (1 - (1 - g) * .5) * np.ones(3), 86)  # „Lieber nicht“: blasser Schwarzdruck
t = lies('bild/tierkreis')
for i, n in enumerate(M['zonen']): r, c = i // 4 * 640, i % 4 * 640; schreib(f'z-{n}', t[r:r + 640, c:c + 640])
# Monde groß: wie in src/ui/Mond.tsx
g = lies('moon/gesicht').astype(np.float32) / 255
def mond(n, grad):
    y, x = (np.mgrid[0:n, 0:n].astype(np.float32) + .5 - n / 2) / (n / 2 * .985); r2 = x * x + y * y; z = np.sqrt(np.clip(1 - r2, 0, 1)); f = cv2.resize(g, (n, n), interpolation=cv2.INTER_AREA); h = f @ np.array([.11, .59, .3], np.float32)
    s = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1)); a = np.radians(grad); l = x * np.sin(a) - z * np.cos(a); tag = s(-.03, .05, l + (h - .62) * .22)[..., None]
    hell = f * (.84 + .2 * s(0, .55, l))[..., None]; strich = s(-.72, -.34, -h)[..., None] * .62; dunkel = np.array([.36, .155, .125]) * (1 - strich) + np.array([.32, .62, .80]) * strich
    return np.dstack([hell * tag + dunkel * (1 - tag), np.clip((1 - np.sqrt(r2)) * n / 2 + .5, 0, 1)]) * 255
for i in range(60): b = mond(1100, i * 6); schreib(f'mond-{i}', cv2.resize(b, (720, 720), interpolation=cv2.INTER_AREA)); schreib(f'k-mond-{i}', cv2.resize(b, (160, 160), interpolation=cv2.INTER_AREA))
# Figur und Pflanze: blasser Druck, farbig nur an der Stelle des Tages
def teil(n, masken, w):
    hell, matt = lies('bild/' + n), lies(f'bild/{n}-matt'); h, b = hell.shape[:2]; matt = auf_weiss(cv2.resize(matt, (b, h), interpolation=cv2.INTER_CUBIC)); farbe = auf_weiss(hell)
    y, x = np.mgrid[0:h, 0:b].astype(np.float32); m = np.zeros((h, b), np.float32)
    for f in masken: m = np.maximum(m, f(x, y, b, h))
    v = matt * (1 - m[..., None]) + farbe * m[..., None]; return cv2.resize(v, (w, round(w * h / b)), interpolation=cv2.INTER_AREA)
weich = lambda d, a, b: np.clip((b - d) / (b - a), 0, 1)
for n, zone in M['zonen'].items(): jpg(f'f-{n}', teil('figur', [(lambda x, y, b, h, z=z: weich(np.hypot(x - z[0] * b, y - z[1] * h), z[2] * .7 * h, z[2] * 1.05 * h)) for z in zone], 420))
for n, el in M['pflanze'].items(): jpg(f'p-{n}', teil('pflanze', [(lambda x, y, b, h, z=z: weich(np.hypot((x / b * 100 - z[0]) / z[2], (y / h * 100 - z[1]) / z[3]), .62, 1)) for z in el], 520))
for d in sorted(os.listdir(P + '/art')): b = lies('art/' + d[:-5]); jpg('a-' + d[:-5], auf_weiss(b, 520))
for m in range(1, 13): schreib(f'l-{m}', lies(f'bild/monat-{m}'))
for d in sorted(os.listdir(P + '/tage')):
    if d.endswith('.webp') and not d.startswith(('klein-', 'tiefe-')): b = lies('tage/' + d[:-5]); jpg('t-' + d[:-5], b[..., :3], 88); jpg('tk-' + d[:-5], cv2.resize(b[..., :3], (900, 600), interpolation=cv2.INTER_AREA), 86)
schreib('sonne', lies('sonne'))
