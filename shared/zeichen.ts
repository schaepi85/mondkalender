export type Element = 'feuer' | 'erde' | 'luft' | 'wasser';
export type ZeichenId =
  | 'widder' | 'stier' | 'zwillinge' | 'krebs' | 'loewe' | 'jungfrau'
  | 'waage' | 'skorpion' | 'schuetze' | 'steinbock' | 'wassermann' | 'fische';

export interface Zeichen {
  id: ZeichenId;
  name: string;
  /** „im Widder“, „in der Jungfrau“ */
  im: string;
  /** „in den Widder“, „in die Jungfrau“ */
  inDen: string;
  element: Element;
  koerper: string;
  /** Grundton des Tages in eigenen Worten */
  stimmung: string;
}

/** Reihenfolge = ekliptikale Länge in 30°-Schritten ab Frühlingspunkt. */
export const ZEICHEN: Zeichen[] = [
  { id: 'widder', name: 'Widder', im: 'im Widder', inDen: 'in den Widder', element: 'feuer', koerper: 'Kopf, Augen, Ohren', stimmung: 'Viel Schwung, wenig Geduld. Ein Tag, um Dinge anzufangen und kurze Wege zu gehen.' },
  { id: 'stier', name: 'Stier', im: 'im Stier', inDen: 'in den Stier', element: 'erde', koerper: 'Hals, Nacken, Kiefer, Zähne', stimmung: 'Ruhig und beständig. Geld, Vorräte und gutes Essen haben jetzt ihren Platz.' },
  { id: 'zwillinge', name: 'Zwillinge', im: 'in den Zwillingen', inDen: 'in die Zwillinge', element: 'luft', koerper: 'Schultern, Arme, Hände, Lunge', stimmung: 'Gesprächig und neugierig. Lesen, lernen, telefonieren und Leute treffen fällt leicht.' },
  { id: 'krebs', name: 'Krebs', im: 'im Krebs', inDen: 'in den Krebs', element: 'wasser', koerper: 'Brust, Magen, Leber, Galle', stimmung: 'Häuslich und empfindsam. Zeit für Familie, wichtige Verträge haben Zeit bis morgen.' },
  { id: 'loewe', name: 'Löwe', im: 'im Löwen', inDen: 'in den Löwen', element: 'feuer', koerper: 'Herz, Kreislauf, Rücken', stimmung: 'Großzügig und gesellig. Feiern und Auftritte gelingen, Kraftakte lieber dosieren.' },
  { id: 'jungfrau', name: 'Jungfrau', im: 'in der Jungfrau', inDen: 'in die Jungfrau', element: 'erde', koerper: 'Verdauung, Bauch, Nerven', stimmung: 'Sorgfältig und nüchtern. Ordnung, Papierkram und genaue Handarbeit gehen gut voran.' },
  { id: 'waage', name: 'Waage', im: 'in der Waage', inDen: 'in die Waage', element: 'luft', koerper: 'Hüfte, Nieren, Blase', stimmung: 'Ausgleichend und schönheitsliebend. Gut für Verhandlungen, Einladungen und Gestaltung.' },
  { id: 'skorpion', name: 'Skorpion', im: 'im Skorpion', inDen: 'in den Skorpion', element: 'wasser', koerper: 'Beckenorgane, Harnwege', stimmung: 'Tief und beharrlich. Dingen auf den Grund gehen passt besser als leichter Plausch.' },
  { id: 'schuetze', name: 'Schütze', im: 'im Schützen', inDen: 'in den Schützen', element: 'feuer', koerper: 'Oberschenkel, Venen', stimmung: 'Weitblick und Bewegungsdrang. Reisen planen, Neues lernen, raus an die Luft.' },
  { id: 'steinbock', name: 'Steinbock', im: 'im Steinbock', inDen: 'in den Steinbock', element: 'erde', koerper: 'Knie, Gelenke, Knochen, Haut', stimmung: 'Ernst und ausdauernd. Lange aufgeschobene Aufgaben lassen sich jetzt durchziehen.' },
  { id: 'wassermann', name: 'Wassermann', im: 'im Wassermann', inDen: 'in den Wassermann', element: 'luft', koerper: 'Unterschenkel, Knöchel, Venen', stimmung: 'Ideenreich und eigensinnig. Raum für Freunde, Technik und ungewöhnliche Lösungen.' },
  { id: 'fische', name: 'Fische', im: 'in den Fischen', inDen: 'in die Fische', element: 'wasser', koerper: 'Füße, Zehen', stimmung: 'Verträumt und mitfühlend. Musik, Ruhe und warme Füße statt voller Terminliste.' },
];

export const zeichenIndex = (id: ZeichenId) => ZEICHEN.findIndex((z) => z.id === id);

export interface ElementInfo {
  id: Element; name: string; tag: string; nutzen: string; beispiele: string; pflanze: string; nahrung: string;
  qualitaet: string; satz: string; wetter: string; lueften: string;
}

export const ELEMENTE: Record<Element, ElementInfo> = {
  feuer: { id: 'feuer', name: 'Feuer', tag: 'Fruchttag', nutzen: 'Früchte', beispiele: 'Tomaten, Kürbis, Bohnen, Beeren', pflanze: 'Frucht und Samen', nahrung: 'Eiweiß', qualitaet: 'Wärmetag', satz: 'Bei Pflanzen zählen Früchte und Samen, beim Essen Eiweiß.', wetter: 'Wirkt eher warm und trocken.', lueften: 'Ausgiebig lüften' },
  erde: { id: 'erde', name: 'Erde', tag: 'Wurzeltag', nutzen: 'Wurzeln', beispiele: 'Möhren, Radieschen, Rote Bete', pflanze: 'Wurzel', nahrung: 'Salz', qualitaet: 'Kältetag', satz: 'Bei Pflanzen zählt die Wurzel, beim Essen Salz.', wetter: 'Fühlt sich kühler an, eine Schicht mehr schadet nicht.', lueften: 'Nur kurz lüften, dafür öfter' },
  luft: { id: 'luft', name: 'Luft', tag: 'Blütentag', nutzen: 'Blüten', beispiele: 'Sommerblumen, Stauden, Kamille', pflanze: 'Blüte', nahrung: 'Fett', qualitaet: 'Lichttag', satz: 'Bei Pflanzen zählt die Blüte, beim Essen Fett.', wetter: 'Hell und zugig, die Augen sind empfindlicher.', lueften: 'Ausgiebig lüften' },
  wasser: { id: 'wasser', name: 'Wasser', tag: 'Blatttag', nutzen: 'Blätter', beispiele: 'Salat, Spinat, Mangold', pflanze: 'Blatt', nahrung: 'Kohlenhydrate', qualitaet: 'Wassertag', satz: 'Bei Pflanzen zählt das Blatt, beim Essen zählen Kohlenhydrate.', wetter: 'Fühlt sich feuchter an, der Boden bleibt klamm.', lueften: 'Nur kurz lüften, dafür öfter' },
};

/** Krebs bis Schütze: absteigend (Pflanzzeit). Steinbock bis Zwillinge: aufsteigend (Erntezeit). */
export const bahn = (zi: number): 'auf' | 'ab' => (zi >= 3 && zi <= 8 ? 'ab' : 'auf');
