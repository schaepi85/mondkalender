# Regelwerk und Quellen

Alle Regeln stehen in `shared/regeln.ts`. Formuliert sind sie neu, übernommen wurde nur der überlieferte Inhalt. Recherche: 27. Dezember 2026.

## Himmelsdaten

Berechnet mit astronomy-engine, geprüft in `tests/himmel.test.ts`:

- alle 49 Mondphasen 2027 gegen sterngucker.de, höchstens eine Minute Abweichung
- alle 14 Zeichenwechsel im Januar 2027 gegen rhythmofnature.net, höchstens zwei Minuten
- Zeichenwechsel im Dezember 2026 gegen den Papierkalender, höchstens eine Minute
- Mondaufgang am 21. Februar 2027 für vier Städte gegen starwalk.space, höchstens drei Minuten

astronomy-engine lässt bei Mondphasen die Aberration des Sonnenlichts weg. Das verschiebt jede Phase um rund 40 Sekunden und ist in `shared/himmel.ts` korrigiert.

## Tätigkeiten

| Bereich | Tätigkeit | Regel | Quellen |
|---|---|---|---|
| Haus | Fenster putzen | Bei abnehmendem Mond, am besten an Luft- und Feuertagen, dann trocknet das Glas ohne Schlieren. | hausjournal, tips, papier |
| Haus | Wäsche waschen | Bei abnehmendem Mond reicht weniger Waschmittel, Wassertage gelten als die besten Waschtage. | papier, raiffeisen, tips |
| Haus | Hausputz | Abnehmender Mond, bevorzugt an Wassertagen. Kurz vor Vollmond ist die Mühe am größten. | papier, raiffeisen, freya, wambach |
| Haus | Ausgiebig lüften | An Luft- und Feuertagen lange lüften, an Erd- und Wassertagen nur kurz. | papier, freya, tips |
| Haus | Malen und lackieren | Farbe trocknet nach der Überlieferung an Lufttagen am besten, an Wassertagen am schlechtesten. | papier, tips |
| Haus | Aufräumen und ausmisten | Der abnehmende Mond passt zu allem, was weg soll. | papier |
| Haus | Zimmer umräumen | Neues einrichten bei zunehmendem Mond. | papier |
| Haus | Brot und Kuchen backen | Bei zunehmendem Mond geht der Teig besser auf, vor allem an Lufttagen. | papier, freya, tips |
| Haus | Einkochen und einlagern | An Feuertagen, am besten im Widder. Wassertage und Jungfrautage meiden. | landwirt, papier, freya |
| Haus | Kleidung einmotten | Abnehmender Mond an Luft- oder Feuertagen. | raiffeisen |
| Haus | Schuhe imprägnieren, Reinigung | Abnehmender Mond, Kleidung aber nicht an Steinbocktagen in die Reinigung geben. | papier, raiffeisen, freya |
| Haus | Schimmel entfernen | Trockene Tage nutzen: Luft- oder Feuerzeichen, am besten bei abnehmendem Mond. | tips, hausjournal |
| Körper | Haare schneiden | Löwe und Jungfrau sind die klassischen Haartage, Krebs und Fische die ungünstigsten. | mondzahl, rhythm, freya, papier |
| Körper | Haare färben | Bei zunehmendem Mond, bevorzugt an Lufttagen und im Stier. | papier, rhythm |
| Körper | Dauerwelle | Jungfrautage, dann soll die Welle am längsten halten. | freya, rhythm, papier |
| Körper | Nagelpflege | Steinbocktage, sonst bei abnehmendem Mond. Freitagabend gilt immer als gut, Lufttage eher nicht. | rhythm, servus, papier, freya |
| Körper | Eingewachsene Nägel korrigieren | Bei zunehmendem Mond. | papier |
| Körper | Maske und aufbauende Pflege | Zunehmender Mond: Die Haut nimmt nach der Überlieferung mehr auf. | papier, rhythm |
| Körper | Peeling und Tiefenreinigung | Abnehmender Mond, besonders im Steinbock. | rhythm, tips, wambach |
| Körper | Warzen und Nagelpilz behandeln | Nach Vollmond beginnen, bis Neumond abschließen. | papier, tips, wambach |
| Körper | Zahnreinigung, Füllungen, Kronen | Abnehmender Mond, nicht im Widder oder Stier. | papier, wambach, rhythm |
| Körper | Planbare Eingriffe | Überliefert ist der abnehmende Mond, ausgenommen die Körperzone des Tages. Vollmond gilt als ungünstig. | papier, rhythm, wambach |
| Körper | Leicht essen, Sauna | Abnehmender Mond. Neumond- und Vollmondtage sind klassische Entlastungstage. | papier, servus, rhythm |
| Garten | Gießen | An Wassertagen, an Lufttagen lieber nicht. | papier, landwirt, gartenjournal, freya |
| Garten | Düngen | Bei abnehmendem Mond oder Vollmond, nicht an Lufttagen und nie im Löwen. | landwirt, papier, freya |
| Garten | Wurzelgemüse säen und setzen | Erdtage bei abnehmendem Mond. | landwirt, papier |
| Garten | Salat und Blattgemüse säen | Wassertage. Kopfsalat bei abnehmendem Mond, damit er nicht schießt. | landwirt, papier |
| Garten | Blumen und Heilkräuter säen | Lufttage, am besten bei zunehmendem Mond. | landwirt, papier |
| Garten | Tomaten, Bohnen, Beeren setzen | Feuertage, am besten bei zunehmendem Mond. | landwirt, freya |
| Garten | Umtopfen und umsetzen | Bei absteigendem Mond wurzelt es sich leichter an, am besten in der Jungfrau. | landwirt, papier, tips |
| Garten | Unkraut jäten | Abnehmender Mond, am besten im Steinbock. | landwirt, papier, servus |
| Garten | Ernten zum Lagern | Aufsteigender Mond, bevorzugt im Widder. Fische- und Krebstage meiden. | landwirt, papier |
| Garten | Obstbäume und Sträucher schneiden | Abnehmender Mond, am besten an Feuertagen. Nicht an Wassertagen und nicht bei Vollmond. | landwirt, freya, tips |
| Garten | Schädlinge abwehren | Abnehmender Mond. Wassertage gegen oberirdische, Erdtage gegen unterirdische Schädlinge. | landwirt, papier |
| Garten | Rasen mähen | Wassertage: Das Gras wächst dicht nach. | papier |
| Garten | Kräuter sammeln | Bei zunehmendem Mond, am besten im Skorpion. Trocknen bei abnehmendem Mond an Lufttagen. | landwirt |

### Pflanzentage

Wurzeltag, Blatttag, Blütentag und Fruchttag folgen dem Element des Zeichens (landwirt, topagrar.com „Gärtnern nach dem Mond“). Blatt gilt bei jedem Mond, Wurzeln besser bei abnehmendem, Blüten und Früchte besser bei zunehmendem. Die Pflanzenbeispiele in `shared/zeichen.ts` sind gängige Vertreter, nicht jede Quelle ordnet jede Art gleich ein. Kohl steht deshalb nicht dabei.

### Besondere Tage

Rauhnächte, Eisheilige, Walpurgisnacht und die übrigen Brauchtage stehen in `shared/besondere.ts`. Sie hängen nicht am Mond. Wo ein Brauch etwas ausdrücklich verbietet, geht er vor (`SPERREN`): keine Wäsche in den Rauhnächten und an Gründonnerstag und Karfreitag, keine Erdarbeit am Karfreitag, keine Tomaten und Bohnen im Freien während der Eisheiligen.

Entscheidungen bei widersprüchlichen Quellen:

- **Rauhnächte:** Gezeigt wird die häufigste Zählung vom 24. Dezember bis 6. Januar. Manche Gegenden beginnen am 21. Dezember. Die einzelnen Nächte sind nicht nummeriert, weil die Quellen verschieden zählen. Kräuter je Nacht und das Ritual der 13 Wünsche fehlen bewusst, dafür gibt es laut Sonntagsblatt keine alten Belege.
- **Eisheilige:** fünf Tage, mit Hinweis auf die Unterschiede zwischen Nord und Süd und auf die geringe Trefferquote laut Deutschem Wetterdienst.
- **Schafskälte:** 4. bis 20. Juni. **Hundstage:** 23. Juli bis 23. August. **Frauendreißiger:** 15. August bis 15. September, manche rechnen nur bis zum 12. oder 14.
- Heilversprechen zu Kräutern und Drohungen mit Unglück oder Tod sind weggelassen.

### Gartenzeit

Die Quellen nennen zu den Gartenregeln keine Jahreszeit. Damit im Dezember nicht „Rasen mähen“ erscheint, hat jede Gartentätigkeit außer Gießen und Schneiden ein Feld `zeit` mit dem ersten und letzten Monat. Das ist eine eigene Setzung nach der üblichen Gartenzeit in Mitteleuropa, keine Überlieferung. Außerhalb gibt es weder „gut“ noch „lieber nicht“.

Düngen März bis September, Wurzelgemüse März bis August, Salat Februar bis September, Blumen März bis September, Tomaten, Bohnen und Beeren April bis Oktober, Umtopfen Februar bis Oktober, Jäten März bis November, Ernten Juni bis November, Schädlinge März bis Oktober, Rasen März bis November, Kräuter April bis Oktober.

## Quellen

- **papier**: Mondkalender 2026 (Papierausgabe, fünf Blätter als Vorlage)
- **freya**: [Freya Verlag: Mondkalender Dezember 2026 und Jänner 2027](https://shop.freya.at/mondkalender_07.pdf)
- **tips**: [Tips: Mondkalender der Woche (Siegrid Hirsch)](https://www.tips.at/mondkalender)
- **landwirt**: [Landwirt: Mondkalender 2026 mit Regeltabelle](https://landwirt-media.com/wp-content/uploads/2025/12/Mondkalender_2026.pdf)
- **servus**: [Servus: Monatsblätter von Paungger und Poppe](https://servus.com/storage/pdf/2409_mondkalender.pdf)
- **raiffeisen**: [Raiffeisen Vorarlberg: Wohnen nach dem Mond](https://www.raiffeisen.at/vorarlberg/raiba-am-hofsteig/de/immobilien/wohncenter/wohnexperten/mondkalender/september-2026.html)
- **hausjournal**: [Hausjournal: Fenster putzen nach Mondkalender](https://www.hausjournal.net/mondkalender-fenster-putzen)
- **rhythm**: [Rhythm of Nature: Gesundheit und Schönheit, Januar 2027](https://de.rhythmofnature.net/mondkalender-gesundheit-und-schonheit-januar-2027)
- **mondzahl**: [Mondzahl: Mondkalender Januar 2027](https://mondzahl.de/mondkalender-januar-2027/)
- **wambach**: [Gabriele Wambach: Mond-Phasen-Hand-Buch (Leseprobe)](https://content.e-bookshelf.de/media/reading/L-15376799-ecf6aa2705.pdf)
- **gartenjournal**: [Gartenjournal: Gießen nach Mondkalender](https://www.gartenjournal.net/mondkalender)

## Wo sich Quellen widersprechen

| Thema | Quellen | Entscheidung |
|---|---|---|
| Fenster putzen | hausjournal: Luft und Feuer. Papierkalender: auch Krebs. | Luft und Feuer besonders gut, Wasser gut |
| Haare im Skorpion | rhythm und freya: ungünstig. mondzahl: nur Krebs und Fische. | alle Wasserzeichen „lieber nicht“ |
| Haare in den übrigen Zeichen | mondinfo.de empfiehlt alle Wärmetage, andere nur Löwe und Jungfrau | nur Löwe und Jungfrau besonders gut |
| Düngen | landwirt: abnehmend oder Vollmond, nie im Löwen. tips: vereinzelt auch an Lufttagen. | wie landwirt, Lufttage „lieber nicht“ |
| Nagelpflege | servus: immer Freitagabend. freya: nicht an Lufttagen. | Freitag gut, außer an Lufttagen |
| Körperzone Skorpion, Schütze | Quellen nennen teils Venen, teils Muskeln | überwiegende Nennung |

Einzelne Kalender rechnen siderisch (nach Sternbildern, etwa himmelsuhr.de) und kommen auf andere Tage. Dieser Kalender rechnet wie die Vorlage tropisch.

## Bewusst weggelassen

Aus der Papiervorlage nicht übernommen, weil jemand dadurch Schaden nehmen könnte: Impfungen meiden, stärkere Reaktion auf Medikamente, Heilwirkungen von Steinen und ätherischen Ölen, Rheumabehandlung, Entgiften. Eingriffe und Zahnarzt stehen mit Hinweis im Kalender. Untersuchungen dazu: [Wissenschaft.de zu 228 Knie- und Hüftoperationen](https://wissenschaft.de/artikel/bei-vollmond-unters-messer), [Knieprothesen im Tiroler Register](https://pubmed.ncbi.nlm.nih.gov/37306775/), [16.965 Augenoperationen](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5534307/). Eine kleinere Auswertung von 924 Bandscheibenoperationen fand bei zunehmendem Mond [mehr Komplikationen](https://link.springer.com/article/10.1007/s00701-016-2802-8).
