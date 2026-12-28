# Gestaltung

**Idee:** ein Almanach aus farbigen Linolschnitten, durch den man die Zeit schiebt. Bilder tragen die Aussage, Text steht kurz daneben oder erst auf der Karte hinter einem Medaillon. Haus- oder Raumansichten gibt es bewusst nicht.

**Bildsprache:** kräftige schwarze Schnittlinien, große Farbflächen, feine Goldornamente. Die Vorbilder sind Techniken und Haltungen, keine einzelnen Werke: Linolschnitt, Kupferstich, Jugendstilgrafik, gedruckte Hexen- und Märchenbücher. Alle Motive sind eigene.

- **Mond:** ein schlafendes Gesicht. Die Phase ist berechnet, die Schattengrenze folgt den Schnitten im Druck, die dunkle Seite zeigt dasselbe Gesicht als Negativ in Blau und Gold. Es dreht sich leicht zum Zeiger.
- **Tierkreis:** Goldlinien auf dunklen Körpern, wie Schmuck auf farbigem Himmel.
- **Medaillons** für die 36 Tätigkeiten, Grund nach Bereich: Haus Blau, Körper Rot, Garten Grün. So sind sie auf jedem Papier lesbar.
- **Landschaften:** zwölf Monate mit Tier und Pflanzen der Jahreszeit. **Besondere Tage:** zwölf ganzseitige Szenen.
- **Figur und Pflanze:** der Schwarzdruck ist immer da, die Farbe wird nur dort aufgetragen, wo der Mond heute steht.

**Farbe:** Papier `#f3e8d3`, Tusche `#1f1b2c`, Gold `#e0aa45`. Elemente: Feuer Ziegel `#b5402c`, Erde Ocker `#8a641b`, Luft Flieder `#6b5c9d`, Wasser Petrol `#1f6a66`. Jeder Abschnitt der Tagesansicht hat ein eigenes farbiges Papier: Rosa, Tusche, Nachtblau, Papier, Salbei, Mais, Flieder. Die Elemente unterscheiden sich zusätzlich durch geschnittene Muster (`src/lib/muster.ts`): Flammen, Rauten, Windkringel, Schuppen. Bewertung zeigen Reihenfolge, Größe und Beschriftung, nie nur Farbe. In Monat und Jahr verblasst zu Papier, was nicht passt.

**Schrift:** Grenze Gotisch für Überschriften, eine Mischung aus gebrochener Schrift und Antiqua, gut lesbar und nah an alten Kalendern. Alegreya für Text. Beide liegen im Paket, es wird nichts nachgeladen.

**Zierrat:** Rautenketten trennen oder begleiten Text, Abschnitte stoßen mit geschnittener Kante aneinander. Sonst keine Rahmen und Schatten.

**Räumlichkeit:** Alle Drucke haben eine Tiefenkarte. `src/lib/relief.ts` verschiebt nahe Teile stärker als ferne und lässt Goldfarbe mit dem Blick schimmern. Die Tiefenkarten der Landschaften sind weichgezeichnet und die Wege klein, sonst verziehen sich die Schnittlinien. In der Himmelsuhr (`src/lib/himmelsmodell.ts`) sind Mond- und Sonnenlänge, Bahnneigung und Knoten berechnet, Größen und Abstände nicht maßstäblich.

**Bewegung:** Der Mond folgt dem Finger und läuft mit Feder aus, sein Strahlenkranz dreht sich langsam. Beim ersten Öffnen läuft er sieben Tage, um zu zeigen, dass das Band beweglich ist. Beim Zoomen wächst der kleine Mond zum großen (View Transition). Pfeiltasten springen ohne Animation. `prefers-reduced-motion` schaltet alles ab.

**Leistung:** Zuerst lädt die Szene, danach die Medaillons, dann im Leerlauf Himmelsuhr und Kraut (`src/lib/vorrat.ts`), damit beim Scrollen nichts nachkommt. Handy und Tablet bekommen kleinere Bilder. Bildschleifen laufen nur, solange ihr Abschnitt zu sehen ist. Zeichnet ein Gerät dauerhaft unter 26 Bilder je Sekunde, sinkt die Auflösung. Ein Service Worker (`scripts/sw.ts`) hält Gesehenes auf dem Gerät, geänderte Dateien erkennt er an der Prüfsumme.
