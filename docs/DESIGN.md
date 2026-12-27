# Gestaltung

**Idee:** ein Himmel, durch den man die Zeit schiebt. Bilder tragen die Aussage, Text steht erst auf der Karte hinter einem Gegenstand. Die Farbe ist das Element des Tages, die helle Linie die wirkliche Deklination des Mondes, also „aufsteigend“ und „absteigend“. Haus- oder Raumansichten gibt es bewusst nicht.

**Räumlichkeit:** Alle Gemälde haben eine Tiefenkarte. `src/lib/relief.ts` verschiebt nahe Teile stärker als ferne und beleuchtet die Oberfläche vom Mond her. Die Landschaft wechselt mit dem Monat.

**Tag:** Szene, Gegenstände im Mondlicht (je günstiger, desto größer und heller, „Lieber nicht“ liegt im Schatten), Himmelsuhr (`src/lib/himmelsmodell.ts`: Mond- und Sonnenlänge, Bahnneigung und Knoten sind berechnet, Größen und Abstände nicht maßstäblich), Körperzone, Pflanzenteil, Kraut oder Stein, Mondbahn.

**Monat und Jahr:** dieselbe Bandzeichnung (`src/lib/band.ts`), im Monat mit Tierkreisfiguren. Im Kopfbild zieht der Mond einmal durch alle Phasen des Monats.

**Farbe:** vier Pigmente, dazu Mondlicht und Nacht. Feuer Krapp `#6e1f2a`, Erde Umbra `#4b3416`, Luft Smalte `#2f4488`, Wasser Petrol `#0f4f49`, Schrift `#f2ecdd`, neutraler Grund `#1c2238`. Keine Akzentfarbe: Bewertung zeigen Reihenfolge, Größe und Beschriftung, nie nur Farbe.

**Schrift:** Texturina für Überschriften, eine Antiqua mit den Spitzen alter Kalenderschriften. Schibsted Grotesk für Text. Beide liegen im Paket, es wird nichts nachgeladen.

**Bewegung:** Der Mond folgt dem Finger und läuft mit Feder aus. Beim ersten Öffnen läuft er sieben Tage, um zu zeigen, dass das Band beweglich ist. Beim Zoomen wächst der kleine Mond zum großen (View Transition). Pfeiltasten springen ohne Animation. `prefers-reduced-motion` schaltet alles ab.

**Mond:** WebGL-Kugel mit NASA-Farb- und Höhenkarte, echter Phase und Libration. Ohne WebGL springt der vorgerenderte Phasenbogen ein.

**Leistung:** Zuerst lädt die Szene, danach die Gegenstände, dann im Leerlauf Himmelsuhr und Kraut (`src/lib/vorrat.ts`), damit beim Scrollen nichts nachkommt. Handy und Tablet bekommen halb so große Bilder. Bildschleifen laufen nur, solange ihr Abschnitt zu sehen ist. Zeichnet ein Gerät dauerhaft unter 26 Bilder je Sekunde, sinkt die Auflösung der Reliefs. Ein Service Worker (`scripts/sw.ts`) hält Gesehenes auf dem Gerät, geänderte Dateien erkennt er an der Prüfsumme.
