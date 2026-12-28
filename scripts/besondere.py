"""Gemälde der besonderen Tage. Aufruf: python3 scripts/besondere.py <ordner mit 1.png bis 12.png> <modell.onnx>
Schreibt public/tage: groß, mobil (m), Kachel (klein-) und Tiefenkarte (tiefe-)."""
import os, sys, re, numpy as np, cv2
hier = os.path.dirname(os.path.abspath(__file__)); Z = hier + '/../public/tage'; os.makedirs(Z + '/m', exist_ok=True)
NAMEN = 'rauhnaechte lichtmess karwoche walpurgis eisheilige schafskaelte johannistag siebenschlaefer hundstage frauendreissiger martini barbara'.split()
import onnxruntime as ort
s = ort.InferenceSession(sys.argv[2], providers=['CPUExecutionProvider']); ein = s.get_inputs()[0].name
def tiefe(b):
    x = cv2.resize(b, (14 * 57, 14 * 38), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32) / 255; x = (x - [.485, .456, .406]) / [.229, .224, .225]
    d = s.run(None, {ein: x.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze(); lo, hi = np.percentile(d, [1, 99.5]); return np.clip((d - lo) / (hi - lo), 0, 1)
def schreib(n, b, w, q): cv2.imwrite(f'{Z}/{n}.webp', cv2.resize(b, (w, round(w / 1.5)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
for i, n in enumerate(NAMEN, 1):
    b = cv2.imread(f'{sys.argv[1]}/{i}.png'); h, w = b.shape[:2]; r = round(w * .02); b = b[round(r / 1.5):h - round(r / 1.5), r:w - r]  # Papierrand weg
    schreib(n, b, 2000, 80); schreib('m/' + n, b, 1300, 76); schreib('klein-' + n, b, 600, 78); d = cv2.bilateralFilter(tiefe(b).astype(np.float32), 9, .08, 5); schreib('tiefe-' + n, (d * 255).astype(np.uint8), 1000, 86)
