# Gestaltung

**Idee:** ein durchgehendes Mondband in drei Zoomstufen. Tag, Monat und Jahr sind dieselbe Zeichnung (`src/lib/band.ts`) in anderem Maßstab. Die Farbe ist das Element des Tages, die helle Linie die wirkliche Deklination des Mondes, also „aufsteigend“ und „absteigend“.

**Farbe:** vier Pigmente, dazu Mondlicht und Nacht. Feuer Krapp `#6e1f2a`, Erde Umbra `#4b3416`, Luft Smalte `#2f4488`, Wasser Petrol `#0f4f49`, Schrift `#f2ecdd`, neutraler Grund `#1c2238`. Keine Akzentfarbe: Bewertung zeigen Reihenfolge, Größe und Beschriftung, nie nur Farbe.

**Schrift:** Texturina für Überschriften, eine Antiqua mit den Spitzen alter Kalenderschriften. Schibsted Grotesk für Text. Beide liegen im Paket, es wird nichts nachgeladen.

**Bewegung:** Der Mond folgt dem Finger und läuft mit Feder aus. Beim ersten Öffnen läuft er sechs Tage, um zu zeigen, dass das Band beweglich ist. Beim Zoomen wächst der kleine Mond zum großen (View Transition). Pfeiltasten springen ohne Animation. `prefers-reduced-motion` schaltet alles ab.

**Mond:** WebGL-Kugel mit NASA-Farb- und Höhenkarte, echter Phase und Libration. Ohne WebGL springt der vorgerenderte Phasenbogen ein.
