"""Sternbildlinien und Sternhelligkeiten aus d3-celestial (BSD-3) in kompakte Koordinaten 0..1."""
import json, sys, numpy as np
P = sys.argv[1]; ids = 'Ari Tau Gem Cnc Leo Vir Lib Sco Sgr Cap Aqr Psc'.split()
L = {}
for f in json.load(open(f'{P}/constellations.lines.json'))['features']:
    if f['id'] in ids: L.setdefault(f['id'], []).extend(f['geometry']['coordinates'])
S = np.array([[*f['geometry']['coordinates'], f['properties']['mag']] for f in json.load(open(f'{P}/stars.6.json'))['features']])
vec = lambda q: np.stack([np.cos(np.radians(q[:, 1])) * np.cos(np.radians(q[:, 0])), np.cos(np.radians(q[:, 1])) * np.sin(np.radians(q[:, 0])), np.sin(np.radians(q[:, 1]))], 1)
aus = []
for i in ids:
    pts = np.array([p for l in L[i] for p in l], float); v = vec(pts); c = v.mean(0); c /= np.linalg.norm(c)
    ost = np.cross([0, 0, 1], c); ost /= np.linalg.norm(ost); nord = np.cross(c, ost)
    xy = np.stack([-(v @ ost) / (v @ c), -(v @ nord) / (v @ c)], 1)
    lo, hi = xy.min(0), xy.max(0); xy = (xy - (lo + hi) / 2) / (hi - lo).max()
    mag = [float(S[np.argmax(vec(S[:, :2]) @ q), 2]) for q in v]
    sterne, key, linien, k = [], {}, [], 0
    for l in L[i]:
        idx = []
        for p in l:
            t = tuple(p)
            if t not in key: key[t] = len(sterne); sterne.append([round(float(xy[k][0]), 3), round(float(xy[k][1]), 3), round(mag[k], 1)])
            idx.append(key[t]); k += 1
        linien.append(idx)
    aus.append({'sterne': sterne, 'linien': linien})
open('src/lib/sternbilder.json', 'w').write(json.dumps(aus, separators=(',', ':')))
