"""Verkleinert ein PDF aus Chrome: Bilder mit Transparenz liegen dort unkomprimiert, ihr Farbteil wird zu JPEG, gleiche Bilder werden nur einmal gespeichert.
Aufruf: klein.py <ein.pdf> <aus.pdf> <titel>"""
import sys, hashlib, numpy as np, cv2, pikepdf
from pikepdf import Name
p = pikepdf.open(sys.argv[1])
def rgb(o):
    c = o.get('/ColorSpace'); return c == Name.DeviceRGB or (isinstance(c, pikepdf.Array) and c[0] == Name.ICCBased and int(c[1].N) == 3)
bilder = [o for o in p.objects if isinstance(o, pikepdf.Stream) and o.get('/Subtype') == Name.Image]
for o in bilder:
    w, h = int(o.Width), int(o.Height)
    if o.get('/Filter') != Name.FlateDecode or w * h < 90000 or not rgb(o): continue
    f = np.frombuffer(o.read_bytes(), np.uint8).reshape(h, w, 3)[..., ::-1]
    o.write(cv2.imencode('.jpg', f, [cv2.IMWRITE_JPEG_QUALITY, 88])[1].tobytes(), filter=Name.DCTDecode)
    if '/DecodeParms' in o: del o['/DecodeParms']
# erst Masken zusammenlegen, dann Bilder mit gleicher Maske
def lege_zusammen(liste, mit):
    erste, ersatz = {}, {}
    for o in liste:
        k = (hashlib.md5(o.read_raw_bytes()).digest(), int(o.Width), int(o.Height), mit(o))
        if k in erste: ersatz[o.objgen] = erste[k]
        else: erste[k] = o
    return ersatz
em = lege_zusammen([o for o in bilder if o.get('/ColorSpace') == Name.DeviceGray], lambda o: 0)
for o in bilder:
    if '/SMask' in o and o.SMask.objgen in em: o.SMask = em[o.SMask.objgen]
eb = lege_zusammen(bilder, lambda o: o.SMask.objgen if '/SMask' in o else 0) | em
for o in p.objects:
    if not isinstance(o, (pikepdf.Dictionary, pikepdf.Stream)): continue
    r = o.get('/Resources'); x = r.get('/XObject') if isinstance(r, pikepdf.Dictionary) else None
    if x is None: continue
    for k in list(x.keys()):
        if x[k].objgen in eb: x[k] = eb[x[k].objgen]
with p.open_metadata() as m: m['dc:title'] = sys.argv[3]; m['dc:language'] = ['de']
p.Root.ViewerPreferences = pikepdf.Dictionary(PrintScaling=Name('/None'), Duplex=Name.DuplexFlipLongEdge if 'Monats' in sys.argv[3] else Name.Simplex)
p.docinfo['/Title'] = sys.argv[3]; p.save(sys.argv[2], object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True); print(sys.argv[2], len(p.pages), 'Seiten,', len(eb), 'doppelte Bilder entfernt')
