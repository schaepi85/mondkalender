# Mondkalender 2027

Ein digitaler Mondkalender zum Anfassen, gestaltet wie ein Almanach aus farbigen Linolschnitten: Mondphasen, Zeichenwechsel und überlieferte günstige Tage für Haus, Körper und Garten.

**Ansehen: https://schaepi85.github.io/mondkalender/** (ohne Anmeldung, auch auf Handy und Tablet)

![Tagesansicht mit Mond, Tierkreisfiguren und Landschaft](docs/bild/tag.webp)

| Was heute passt | Himmelsuhr in 3D | Monat |
|---|---|---|
| ![Medaillons für Haus und Garten](docs/bild/gegenstaende.webp) | ![Erde, Mondbahn und Tierkreis](docs/bild/himmelsuhr.webp) | ![Oktober](docs/bild/monat.webp) |

## Was drin ist

- **Tag**: Himmel und Landschaft ziehen oder mit Pfeiltasten bewegen. Darunter Medaillons für alles, was heute passt, die drehbare Himmelsuhr, Körperzone, Wurzel-, Blatt-, Blüten- oder Fruchttag, Kraut oder Stein, Auf- und Untergang, Bauernregel und Notiz.
- **Monat**: Kopfbild mit wanderndem Mond, Wochenraster mit Feiertagen und Mondterminen.
- **Jahr**: 365 Monde auf einen Blick. „Gute Tage für …“ hebt passende Tage für 36 Tätigkeiten hervor, zum Herunterladen oder Abonnieren im eigenen Kalender.
- **Besondere Tage**: Rauhnächte, Eisheilige, Walpurgisnacht und neun weitere mit eigenem Druck, was dazugehört, was man lässt und was dahinter steckt.
- **Tage statt Minuten**: Jede Tätigkeit bekommt ein Urteil für den ganzen Tag. Nur wenn der Mond mitten am Tag das Zeichen wechselt, steht „vormittags“ oder „nachmittags“ dabei.
- **Vollmondnamen und Mondfragen**: Eismond, Lenzmond, Heumond und die anderen alten Namen, dazu an jedem Neumond und Vollmond eine Frage zum Beantworten.
- **Wissen**: Erklärung, Belege und Quellen.

Die Himmelsdaten sind berechnet und gegen veröffentlichte Werte geprüft. Die Ratschläge sind Überlieferung und wissenschaftlich nicht belegt, für die Gesundheit sind sie kein Maßstab.

### Als App auf dem Startbildschirm

Auf iPhone und iPad in Safari „Teilen“, dann „Zum Home-Bildschirm“. So geöffnet lädt der Kalender alle Bilder einmal (rund 20 MB) und läuft danach auch ohne Netz.

## Technik

React, TypeScript und Vite, dazu ein kleiner Node-Server mit Fastify. Mond und Drucke zeichnen eigene WebGL-Shader, die Himmelsuhr three.js, gerechnet wird mit astronomy-engine.

## Starten

Braucht Node 22.18 oder neuer.

```bash
npm install
npm run dev      # Entwicklung: http://localhost:5173
npm run build && npm start   # Betrieb: http://127.0.0.1:2027
npm test
```

Notizen liegen in `data/notizen.json` (nicht im Repo). Der Server hat keine Anmeldung und hört deshalb nur auf dem eigenen Rechner. Mit `HOST=0.0.0.0` ist er im Heimnetz erreichbar, dann kann dort jeder die Notizen lesen und ändern. `PORT` und `NOTIZEN_DATEI` sind ebenfalls einstellbar.

## GitHub Pages

Jeder Push auf `main` testet, baut und aktualisiert https://schaepi85.github.io/mondkalender/ (`.github/workflows/pages.yml`). Dort läuft kein Server: Notizen bleiben im jeweiligen Browser, die Schnittstelle unten entfällt. Die Kalender zum Abonnieren liegen fertig unter `kalender/<tätigkeit>.ics`.

## Schnittstelle

| Adresse | Inhalt |
|---|---|
| `GET /api/tag/2027-08-02` | Mondstand und Empfehlungen eines Tages |
| `GET /api/taetigkeiten` | alle Tätigkeiten mit Regel |
| `GET /api/kalender/haare-schneiden.ics` | abonnierbarer Kalender je Tätigkeit |
| `GET /api/notizen`, `PUT /api/notizen/:tag` | Notizen |

## Aufbau

- `shared/`: Astronomie, Regelwerk, Kalendermodell, Texte. Läuft in Browser und Server.
- `src/`: React-Oberfläche. `src/lib/band.ts` zeichnet das Band, `muster.ts` die Muster der Elemente, `relief.ts` die Drucke mit Tiefe und Goldschimmer, `himmelsmodell.ts` die Himmelsuhr.
- `server/`: Fastify.
- `scripts/`: `druck.py`, `besondere.py`, `tiefe.py` und `mobil.py` erzeugen aus den Rohdrucken Mond, Bildbögen, Tiefenkarten und kleinere Fassungen für Mobilgeräte. `kalender.ts` und `sw.ts` laufen bei jedem Bau und schreiben Kalenderdateien und Gerätespeicher.
- `tests/`: Himmelsdaten und Regelwerk gegen veröffentlichte Werte.
- `docs/REGELN.md`: Regeln, Quellen, Widersprüche. `docs/DESIGN.md`: Gestaltung.

Ein anderes Jahr: `JAHR` in `shared/himmel.ts` ändern. Die festen Hinweise zu Finsternis und Zeitumstellung in `src/views/Tag.tsx` und die Prüfwerte in `tests/` gelten nur für 2027.

## Papierkalender

Aus denselben Daten entstehen drei druckfertige PDFs in A4 quer: `blaetter.pdf` mit einem Blatt je Mondzeichen (161 Seiten) und `blaetter-schlicht.pdf` als Fassung ohne Landschaften und `monate.pdf` mit einem ganzseitigen Bild und einem Tagesblatt je Monat, dazu Übersichten (32 Seiten).

```bash
scripts/papier/baue.sh            # alle nach papier/
scripts/papier/baue.sh monate     # nur den Monatskalender
```

Gebraucht werden Chrome oder Chromium und Python mit `pikepdf`, `opencv-python` und `numpy`. Der Ordner `papier/` wird nicht eingecheckt.

## Herkunft und Rechte

Fremde Inhalte stehen in [DRITTANBIETER.md](DRITTANBIETER.md), Quellen der Regeln in [docs/REGELN.md](docs/REGELN.md). Die Drucke sind mit KI erzeugt.
