"""Tiefenkarten mit Depth Anything V2 Small (Apache 2.0, ONNX). Aufruf: python3 scripts/tiefe.py <modell.onnx>
Hell = nah. Liest public/bild und public/art, schreibt public/bild/tiefe-*.webp."""
import sys, os, glob, numpy as np, cv2, onnxruntime as ort
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public'); B = W + '/bild'
s = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider']); ein = s.get_inputs()[0].name
def tiefe(bgra, grund=(60, 44, 34), seite=518):
    a = bgra[..., 3:].astype(np.float32) / 255; b = bgra[..., :3] * a + np.array(grund, np.float32) * (1 - a); h, w = b.shape[:2]
    f = seite / min(h, w); H, X = [max(14, round(v * f / 14) * 14) for v in (h, w)]; X = min(X, 1400)
    x = cv2.resize(b, (X, H), interpolation=cv2.INTER_AREA)[..., ::-1] / 255; x = (x - [.485, .456, .406]) / [.229, .224, .225]
    d = s.run(None, {ein: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze(); d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)
    m = a[..., 0] > .5; lo, hi = np.percentile(d[m], [1, 99.5]); d = np.clip((d - lo) / (hi - lo + 1e-6), 0, 1)
    # außerhalb der Form den nächsten Randwert fortsetzen, sonst reißt die Kante beim Verschieben
    k = (~m).astype(np.uint8); _, idx = cv2.distanceTransformWithLabels(k, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ref = np.zeros(idx.max() + 1, np.float32); ref[idx[m]] = d[m]; return np.where(m, d, ref[idx])
def schreib(n, d, w=None):
    if w: d = cv2.resize(d.astype(np.float32), (w, round(w * d.shape[0] / d.shape[1])), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{B}/tiefe-{n}.webp', (np.clip(d, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
lies = lambda p: cv2.imread(p, cv2.IMREAD_UNCHANGED)
for i in range(1, 13): schreib(f'monat-{i}', cv2.GaussianBlur(tiefe(lies(f'{B}/monat-{i}.webp')).astype(np.float32), (0, 0), 22), 600)  # weich, sonst verzieht die Verschiebung feine Linien
for n, sp in (('objekte', 6), ('tierkreis', 4)):
    b = lies(f'{B}/{n}.webp'); g = b.shape[1] // sp; d = np.zeros(b.shape[:2], np.float32)
    for r in range(b.shape[0] // g):
        for c in range(sp): d[r * g:r * g + g, c * g:c * g + g] = tiefe(b[r * g:r * g + g, c * g:c * g + g], seite=392)
    schreib(n, cv2.GaussianBlur(d, (0, 0), 1.2), b.shape[1] // 2)
# Kräuter und Steine: ein gemeinsamer Tiefenbogen 6 × 6 in alphabetischer Reihenfolge, Bild mittig in die Zelle gepasst
Z = 320; namen = sorted(os.path.basename(p)[:-5] for p in glob.glob(W + '/art/*.webp')); bogen = np.zeros((6 * Z, 6 * Z), np.float32)
for i, n in enumerate(namen):
    b = lies(f'{W}/art/{n}.webp'); h, w = b.shape[:2]; f = Z / max(h, w); d = cv2.resize(tiefe(b, seite=392).astype(np.float32), (round(w * f), round(h * f)), interpolation=cv2.INTER_AREA)
    r, c = i // 6 * Z + (Z - d.shape[0]) // 2, i % 6 * Z + (Z - d.shape[1]) // 2; bogen[r:r + d.shape[0], c:c + d.shape[1]] = d
schreib('funde', cv2.GaussianBlur(bogen, (0, 0), .8)); print(namen)
