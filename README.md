# Mondkalender 2027

Digitaler Mondkalender für das Jahr 2027: Mondphasen, Zeichenwechsel und überlieferte günstige Tage für Haus, Körper und Garten.

- **Tag**: Himmel und Landschaft ziehen, scrollen oder mit Pfeiltasten bewegen. Darunter die Gegenstände des Tages im Mondlicht, die drehbare Himmelsuhr in 3D, Körperzone, Pflanze, Kraut oder Stein, Mondbahn, Bauernregel und Notiz.
- **Monat**: Kopfbild mit wanderndem Mond, Wochenraster mit Feiertagen und Mondterminen.
- **Jahr**: 365 Monde auf einen Blick. „Gute Tage für …“ hebt passende Tage hervor.
- **Wissen**: Erklärung, Belege und Quellen.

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
- `src/`: React-Oberfläche. `src/lib/band.ts` zeichnet das Band, `relief.ts` die Gemälde mit Tiefe, `himmelsmodell.ts` die Himmelsuhr.
- `server/`: Fastify.
- `scripts/`: erzeugen Mondkarten, Phasenbogen, Bildbögen und Tiefenkarten aus den Rohdaten.
- `docs/REGELN.md`: Regeln, Quellen, Widersprüche. `docs/DESIGN.md`: Gestaltung.

Ein anderes Jahr: `JAHR` in `shared/himmel.ts` ändern. Die festen Hinweise zu Finsternis und Zeitumstellung in `src/views/Tag.tsx` und die Prüfwerte in `tests/` gelten nur für 2027.
