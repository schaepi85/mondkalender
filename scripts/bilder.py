"""Erzeugt public/moon (NASA CGI Moon Kit, gemeinfrei) und public/art aus den Rohbildern.
Aufruf: python3 scripts/bilder.py <mondfarbe.jpg> <mondhoehe.jpg> <ordner-mit-motiven>"""
import sys, glob, os, numpy as np, cv2
farbe, hoehe, motive = sys.argv[1:4]
Z = os.path.join(os.path.dirname(__file__), '..', 'public')
roh = cv2.imread(farbe); h8 = cv2.GaussianBlur(cv2.imread(hoehe, 0), (0, 0), 1.2)
cv2.imwrite(f'{Z}/moon/farbe.webp', cv2.resize(roh, (3072, 1536), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
cv2.imwrite(f'{Z}/moon/hoehe.webp', cv2.resize(h8, (3072, 1536), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
col = roh.astype(np.float32) / 255; h = h8.astype(np.float32); H, W = h.shape
def scheibe(n, grad):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); m = n * .985 / 2; x = (x + .5 - n / 2) / m; y = -(y + .5 - n / 2) / m
    r2 = x * x + y * y; z = np.sqrt(np.clip(1 - r2, 0, 1)); lon = np.arctan2(x, z); lat = np.arcsin(np.clip(y, -1, 1))
    u = ((lon / (2 * np.pi) + .5) * W).astype(np.float32); v = ((.5 - lat / np.pi) * H).astype(np.float32)
    s = lambda b, a, c: cv2.remap(b, a, c, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    c = s(col, u, v); hx = s(h, u + 3, v) - s(h, u - 3, v); hy = s(h, u, v - 3) - s(h, u, v + 3)
    N = np.stack([x - .045 * hx * z, y - .045 * hy, z], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    a = np.radians(grad); L = np.array([np.sin(a), 0, -np.cos(a)], np.float32)
    nl = np.clip((N * L).sum(-1), 0, 1); roh_nl = np.clip(x * L[0] + z * L[2], 0, 1)
    tag = np.clip(roh_nl * 14, 0, 1); licht = nl / (nl + z + .05) * 1.9 * tag
    out = np.clip(c * licht[..., None] * 1.62 * np.array([.90, .985, 1.04], np.float32), 0, 1) ** .88
    rand = np.clip((1 - np.sqrt(r2)) * m + .5, 0, 1)
    return np.dstack([out, rand * np.clip(.58 + tag, 0, 1)])
S = 128; bogen = np.zeros((S * 6, S * 10, 4), np.float32)
for i in range(60):
    d = cv2.resize(scheibe(S * 3, i * 6), (S, S), interpolation=cv2.INTER_AREA); bogen[i // 10 * S:(i // 10 + 1) * S, i % 10 * S:(i % 10 + 1) * S] = d
cv2.imwrite(f'{Z}/moon/phasen.webp', (bogen * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
for p in glob.glob(f'{motive}/*.png'):
    b = cv2.imread(p, cv2.IMREAD_UNCHANGED); ys, xs = np.where(b[..., 3] > 12)
    b = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; f = 820 / max(b.shape[:2])
    b = cv2.resize(b, None, fx=min(f, 1), fy=min(f, 1), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{Z}/art/{os.path.basename(p)[:-4]}.webp', b, [cv2.IMWRITE_WEBP_QUALITY, 84])
