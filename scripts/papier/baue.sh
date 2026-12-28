#!/bin/sh
# Baut die Papierkalender als PDF nach papier/: blaetter, blaetter-schlicht (ohne Landschaften), monate. Braucht Node, Python (opencv, pikepdf) und Chrome.
set -e; cd "$(dirname "$0")/../.."; C=${CHROME:-google-chrome}
node scripts/papier/zonen.ts; [ -f papier/bild/sonne.png ] || python3 scripts/papier/bilder.py
mkdir -p papier/schrift; F=node_modules/@fontsource-variable; cp $F/grenze-gotisch/files/grenze-gotisch-latin-wght-normal.woff2 papier/schrift/g.woff2; cp $F/alegreya/files/alegreya-latin-wght-normal.woff2 papier/schrift/a.woff2; cp $F/alegreya/files/alegreya-latin-ext-wght-normal.woff2 papier/schrift/ae.woff2
for e in feuer erde luft wasser; do [ -f papier/bild/muster-$e.png ] || "$C" --headless --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=2.6 --window-size=1188,840 --screenshot=papier/bild/muster-$e.png "file://$PWD/papier/muster-$e.html" 2>/dev/null; done
for n in ${1:-blaetter blaetter-schlicht monate}; do
  node scripts/papier/${n%-schlicht}.ts ${n#*-}
  "$C" --headless --no-sandbox --disable-gpu --no-pdf-header-footer --virtual-time-budget=60000 --print-to-pdf=papier/$n-roh.pdf "file://$PWD/papier/$n.html" 2>/dev/null
  [ $n != monate ] && T="Mondkalender 2027, ein Blatt je Mondzeichen" || T="Mondkalender 2027, Monatskalender"
  python3 scripts/papier/klein.py papier/$n-roh.pdf papier/$n.pdf "$T"
done
