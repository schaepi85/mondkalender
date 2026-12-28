"""Baut public/bild, public/art, public/moon und public/sonne aus den Rohdrucken.
Aufruf: python3 scripts/druck.py <ordner>
Erwartet dort: 101..112 Landschaften (Himmel reines Magenta), 201..212 Tierkreis (Gold auf Schwarz),
300..308 Medaillons je 2 × 2 in Reihenfolge von TAETIGKEITEN, 400..408 Kräuter und Steine je 2 × 2, figur, 113 Pflanze, mond, 601 Sonne."""
import os, sys, numpy as np, cv2
Q = sys.argv[1]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
lies = lambda n: cv2.imread(f'{Q}/{n}.png', cv2.IMREAD_UNCHANGED)
def schreib(n, b, q): os.makedirs(os.path.dirname(f'{P}/{n}'), exist_ok=True); cv2.imwrite(f'{P}/{n}.webp', np.clip(b, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
def klein(b, w, h):
    if b.shape[2] == 3: return cv2.resize(b, (w, h), interpolation=cv2.INTER_AREA)
    v = b.astype(np.float32); v[..., :3] *= v[..., 3:] / 255; v = cv2.resize(v, (w, h), interpolation=cv2.INTER_AREA)
    v[..., :3] = np.where(v[..., 3:] > 0, v[..., :3] * 255 / np.maximum(v[..., 3:], 1e-3), 0); return np.clip(v, 0, 255).astype(np.uint8)
def rahmen(b): return cv2.boundingRect((b[..., 3] > 60).astype(np.uint8))
def viertel(b): h, w = b.shape[0] // 2, b.shape[1] // 2; return [b[r * h:r * h + h, c * w:c * w + w] for r in (0, 1) for c in (0, 1)]
def teile(b):
    """Schneidet die vier größten zusammenhängenden Formen aus, auch wenn eine über die Mitte ragt."""
    m = cv2.morphologyEx((b[..., 3] > 60).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); n, lab, st, mit = cv2.connectedComponentsWithStats(m)
    gross = sorted(range(1, n), key=lambda i: -st[i, 4])[:4]; H, W = m.shape; aus = [None] * 4
    ziel = {i: (mit[i][1] > H / 2) * 2 + (mit[i][0] > W / 2) for i in gross}
    assert len(set(ziel.values())) == 4, 'Bogen nicht in vier Teile zerlegbar'
    for i in range(1, n):  # Kleinteile der nächsten großen Form zuschlagen
        z = ziel[i] if i in ziel else ziel[min(gross, key=lambda g: np.hypot(*(mit[g] - mit[i])))]
        if aus[z] is None: aus[z] = np.zeros((H, W), bool)
        aus[z] |= lab == i
    r = []
    for a in aus: t = b.copy(); t[..., 3] = np.where(a, t[..., 3], 0); x, y, w, h = rahmen(t); r.append(t[y:y + h, x:x + w])
    return r

# Landschaften: Magenta ausstanzen, Farbsaum am Rand entfernen, alle gleich hoch beschneiden
def himmel(b):
    f = b[..., :3].astype(np.float32); mag = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; a = 1 - np.clip((mag - 60) / 130, 0, 1)
    voll = (a < .5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(voll); ok = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 40 and (st[i, 1] < 700)])
    nah = cv2.dilate(ok.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; a = np.where(nah, a, 1)
    ueber = np.where(nah, np.clip(mag, 0, None), 0); f[..., 0] -= ueber * .9; f[..., 2] -= ueber * .9
    return np.dstack([np.clip(f, 0, 255), a * 255]).astype(np.uint8)
l = [himmel(lies(i)) for i in range(101, 113)]; oben = min(rahmen(b)[1] for b in l); print('Landschaften ab Zeile', [rahmen(b)[1] for b in l])
for i, b in enumerate(l, 1):
    t = b[max(0, oben - 4):b.shape[0] - 10, 12:b.shape[1] - 12]; h = round(2400 * t.shape[0] / t.shape[1])
    schreib(f'bild/monat-{i}', klein(t, 2400, h), 84); schreib(f'bild/klein-monat-{i}', klein(t, 720, round(h * .3)), 80)
print('Landschaft', 2400, h)

# Medaillons: Grund nach Bereich umfärben (Haus Blau, Körper Rot, Garten Grün), Schnitt und Struktur bleiben
GRUND = {'haus': (112, 52, 36), 'koerper': (44, 40, 136), 'garten': (72, 88, 24)}  # BGR
def faerbe(b, ziel):
    f = b[..., :3].astype(np.float32); g = np.median(f[(b[..., 3] > 250) & (f.max(-1) < 95)], axis=0); d = np.linalg.norm(f - g, axis=-1); w = np.clip(1 - (d - 22) / 34, 0, 1)[..., None]
    neu = np.array(ziel, np.float32) + (f - g) * 1.2; b = b.copy(); b[..., :3] = np.clip(f * (1 - w) + neu * w, 0, 255); return b
bogen = np.zeros((6 * 380, 6 * 380, 4), np.uint8); alle = [t for i in range(300, 309) for t in teile(lies(i))]
for i, t in enumerate(alle):
    t = klein(faerbe(t, GRUND['haus' if i < 12 else 'koerper' if i < 23 else 'garten']), 366, 366); r, c = i // 6 * 380 + 7, i % 6 * 380 + 7; bogen[r:r + 366, c:c + 366] = t
schreib('bild/objekte', bogen, 88)

# Tierkreis: Hintergrund wird durchsichtig, der Körper bleibt als dunkle Fläche hinter den Goldlinien
bogen = np.zeros((3 * 640, 4 * 640, 4), np.uint8)
for i in range(12):
    f = lies(201 + i)[..., :3].astype(np.float32); hell = f.max(-1); a = np.clip((hell - 16) / 150, 0, 1) ** .8; f = np.clip(f / np.maximum(a[..., None], .05), 0, 255); b = np.dstack([f, a * 255]).astype(np.uint8)
    linie = (a > .3).astype(np.uint8); zu = cv2.morphologyEx(linie, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); v = np.pad(zu, 1); cv2.floodFill(v, np.zeros((v.shape[0] + 2, v.shape[1] + 2), np.uint8), (0, 0), 2)
    koerper = cv2.morphologyEx((v[1:-1, 1:-1] != 2).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45))); koerper = cv2.GaussianBlur(cv2.erode(koerper, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.2) * .9
    if i in (6, 8):  # zwischen den Ketten der Waage und im Bogen des Schützen bleibt es offen
        n, lab, st, mit = cv2.connectedComponentsWithStats(((koerper > .3) & (a < .2)).astype(np.uint8))
        frei = np.isin(lab, [j for j in range(1, n) if st[j, 4] > 5000 and (mit[j][0] < 820 or (i == 6 and mit[j][0] > 1230))]); koerper *= 1 - cv2.GaussianBlur(cv2.dilate(frei.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)
    if i == 8:  # der Oberkörper des Schützen hat keinen geschlossenen Umriss, deshalb von Hand umfahren (Rohbildpixel)
        rumpf = np.zeros(a.shape, np.uint8); cv2.fillPoly(rumpf, [np.array([(435, 495), (475, 505), (500, 515), (512, 555), (522, 565), (598, 605), (650, 640), (698, 652), (750, 670), (810, 677), (850, 665), (840, 630), (847, 605), (855, 580), (847, 555), (865, 520), (910, 500), (950, 495), (1010, 512), (1035, 550), (1055, 590), (1065, 630), (1055, 670), (1065, 710), (1050, 748), (1030, 758), (1140, 795), (1190, 815), (1217, 870), (1205, 895), (1150, 907), (1085, 895), (1070, 918), (1040, 905), (1000, 890), (1000, 915), (950, 970), (930, 1000), (940, 1025), (975, 1060), (950, 1110), (675, 1110), (680, 1050), (703, 1010), (715, 900), (735, 840), (728, 795), (675, 780), (665, 750), (680, 742), (620, 710), (550, 675), (490, 615), (455, 595), (440, 570), (412, 565), (408, 550), (415, 520)], np.int32)], 1); koerper = np.maximum(koerper, cv2.GaussianBlur(cv2.erode(rumpf, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.2) * .9)
    o = a + koerper * (1 - a); tinte = np.array([40, 24, 28], np.float32); f = (f * a[..., None] + tinte * (koerper * (1 - a))[..., None]) / np.maximum(o[..., None], 1e-3); b = np.where(o[..., None] > .03, np.dstack([f, o * 255]), 0).clip(0, 255).astype(np.uint8); x, y, w, h = rahmen(b); s = 620 / max(w, h); k = klein(b[y:y + h, x:x + w], round(w * s), round(h * s)); r, c = i // 4 * 640 + (640 - k.shape[0]) // 2, i % 4 * 640 + (640 - k.shape[1]) // 2; bogen[r:r + k.shape[0], c:c + k.shape[1]] = k
    # dieselbe Figur groß für den Papierkalender
    s = 1086 / max(w, h); k = klein(b[y:y + h, x:x + w], round(w * s), round(h * s)); d = np.zeros((1120, 1120, 4), np.uint8); r, c = (1120 - k.shape[0]) // 2, (1120 - k.shape[1]) // 2; d[r:r + k.shape[0], c:c + k.shape[1]] = k; schreib(f'../scripts/papier/figuren/{i}', d, 90)
schreib('bild/tierkreis', bogen, 86)

# Kräuter und Steine
NAMEN = 'hagebutte amethyst melisse tigerauge arnika beinwell bergkristall brennnessel citrin eibisch engelwurz enzian frauenmantel goldrute granat holunder jade jaspis kamille karneol koenigskerze lapislazuli lavendel linde loewenzahn meerrettich mondstein pfefferminze rosenquarz rosskastanie sanddorn schwarzwurzel sonnenblume spitzwegerich tuerkis weissdorn'.split()
for n, t in zip(NAMEN, [t for i in range(400, 409) for t in teile(lies(i))]): s = min(1, 860 / max(t.shape[:2])); schreib(f'art/{n}', klein(t, round(t.shape[1] * s), round(t.shape[0] * s)), 86)
for n, q in (('figur', 'figur'), ('pflanze', '113')):
    b = lies(q); x, y, w, h = rahmen(b); s = min(1, 1300 / h); schreib(f'bild/{n}', klein(b[y:y + h, x:x + w], round(w * s), round(h * s)), 88); print(n, w, h)

# Mond: Scheibe genau zuschneiden. Sechzig Phasen für kleine Monde: helle Seite Druck, dunkle Seite Negativ in Blau
def scheibe(n):
    b = lies(n)[..., :3]; m = (b.max(-1) > 40).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); x, y, w, h = cv2.boundingRect(m); return b[y:y + h, x:x + w]
g = cv2.resize(scheibe('mond'), (1200, 1200), interpolation=cv2.INTER_AREA); schreib('moon/gesicht', g, 90)
def phase(n, grad):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); m = n / 2; x = (x + .5 - m) / (m * .97); y = (y + .5 - m) / (m * .97); r2 = x * x + y * y; z = np.sqrt(np.clip(1 - r2, 0, 1))
    t = cv2.GaussianBlur(cv2.resize(g, (n, n), interpolation=cv2.INTER_AREA), (0, 0), 1.9).astype(np.float32) / 255; lum = t.mean(-1); a = np.radians(grad); l = x * np.sin(a) - z * np.cos(a)
    tag = np.clip(l * 12 + (lum - .6) * 1.4 + .3, 0, 1)[..., None]; hell = np.clip(t * 1.1 + .06, 0, 1); dunkel = np.array([.29, .15, .11]) + np.clip(.75 - lum, 0, 1)[..., None] * np.array([.22, .42, .5]) * .5
    return np.dstack([hell * tag + dunkel * (1 - tag), np.clip((1 - np.sqrt(r2)) * m + .5, 0, 1)]) * 255
S = 200; bogen = np.zeros((6 * S, 10 * S, 4), np.uint8)
for i in range(60): bogen[i // 10 * S:(i // 10 + 1) * S, i % 10 * S:(i % 10 + 1) * S] = klein(np.clip(phase(600, i * 6), 0, 255).astype(np.uint8), S, S)
schreib('moon/phasen', bogen, 86)
if os.path.exists(f'{Q}/601.png'):
    b = lies('601')[..., :3]; m = (b.max(-1) > 42).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); rand = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); v = m.copy(); cv2.floodFill(v, rand, (0, 0), 2)
    a = cv2.GaussianBlur((v != 2).astype(np.float32) * 255, (0, 0), .8); b = np.dstack([b, a]).astype(np.uint8); x, y, w, h = rahmen(b); schreib('sonne', klein(b[y:y + h, x:x + w], 720, 720), 88)
# App-Symbol: schlafender Mond auf Nachtblau
k = np.dstack([g, phase(1200, 180)[..., 3]]).astype(np.uint8); os.makedirs(P + '/app', exist_ok=True)
for gr, n in ((192, 'symbol-192'), (512, 'symbol-512'), (180, 'apple')):
    s = round(gr * .8); i = klein(k, s, s).astype(np.float32); f = np.zeros((gr, gr, 3), np.float32); f[:] = (96, 44, 34); o = (gr - s) // 2; al = i[..., 3:] / 255; f[o:o + s, o:o + s] = i[..., :3] * al + f[o:o + s, o:o + s] * (1 - al); cv2.imwrite(f'{P}/app/{n}.png', f.astype(np.uint8))
