import type { ZeichenId } from './zeichen.ts';

export interface Fund { bild: string; name: string; art: 'Kraut' | 'Stein'; text: string }

/** Je Zeichen zwei Pflanzen und ein Stein. Naturkunde statt Heilversprechen. */
export const FUNDE: Record<ZeichenId, [Fund, Fund, Fund]> = {
  widder: [
    { bild: 'hagebutte', name: 'Hagebutte', art: 'Kraut', text: 'Die Früchte der Heckenrose bleiben bis weit in den Winter am Strauch. Nach dem ersten Frost werden sie weich und süß, dann lohnt sich das Mus.' },
    { bild: 'jaspis', name: 'Jaspis', art: 'Stein', text: 'Ein feinkörniger, undurchsichtiger Quarz. Das Rot stammt von Eisenoxid, also im Grunde von Rost.' },
    { bild: 'sanddorn', name: 'Sanddorn', art: 'Kraut', text: 'Die Beeren sitzen dicht zwischen langen Dornen. Wer ganze Zweige einfriert, kann sie danach einfach abschlagen.' },
  ],
  stier: [
    { bild: 'eibisch', name: 'Eibisch', art: 'Kraut', text: 'Auf Englisch heißt er Marsh Mallow. Aus dem Schleim seiner Wurzel wurde einst die Süßigkeit gerührt, die heute nur noch den Namen trägt.' },
    { bild: 'rosenquarz', name: 'Rosenquarz', art: 'Stein', text: 'Kommt fast immer als derbe, trübe Masse vor. Klar ausgebildete rosa Kristalle sind eine Seltenheit.' },
    { bild: 'meerrettich', name: 'Meerrettich', art: 'Kraut', text: 'Die unverletzte Wurzel riecht kaum. Erst beim Reiben entstehen die scharfen Senföle. Im Süden heißt er Kren.' },
  ],
  zwillinge: [
    { bild: 'koenigskerze', name: 'Königskerze', art: 'Kraut', text: 'Im ersten Jahr nur eine wollige Rosette, im zweiten ein Blütenstand bis zwei Meter Höhe. Getrocknet und in Wachs getaucht diente sie als Fackel.' },
    { bild: 'tigerauge', name: 'Tigerauge', art: 'Stein', text: 'Feine Fasern im Quarz werfen das Licht als wandernden Streifen zurück. Beim Drehen scheint er sich zu bewegen.' },
    { bild: 'linde', name: 'Winterlinde', art: 'Kraut', text: 'Im Juni und Juli summt der ganze Baum. Gesammelt wird die Blüte zusammen mit dem hellen Hochblatt, das später die Früchte davonträgt.' },
  ],
  krebs: [
    { bild: 'melisse', name: 'Zitronenmelisse', art: 'Kraut', text: 'Am kräftigsten duftet sie kurz vor der Blüte. Bienen lieben sie, daher auch der Name: Melissa ist griechisch für Honigbiene.' },
    { bild: 'mondstein', name: 'Mondstein', art: 'Stein', text: 'Ein Feldspat aus hauchdünnen Schichten. An ihnen bricht sich das Licht zu dem bläulichen Schein, der ihm den Namen gab.' },
    { bild: 'loewenzahn', name: 'Löwenzahn', art: 'Kraut', text: 'Was wie eine Blüte aussieht, sind über hundert. Junge Blätter schmecken im Frühlingssalat, später werden sie bitter.' },
  ],
  loewe: [
    { bild: 'weissdorn', name: 'Weißdorn', art: 'Kraut', text: 'Die dichte, dornige Hecke ist ein sicherer Nistplatz. Die mehligen roten Früchte sind Wintervorrat für Drosseln.' },
    { bild: 'citrin', name: 'Citrin', art: 'Stein', text: 'Natürlich gelber Quarz ist selten. Vieles, was als Citrin verkauft wird, ist erhitzter Amethyst.' },
    { bild: 'sonnenblume', name: 'Sonnenblume', art: 'Kraut', text: 'Nur junge Pflanzen folgen der Sonne. Blühende Köpfe bleiben stehen und schauen meist nach Osten.' },
  ],
  jungfrau: [
    { bild: 'engelwurz', name: 'Engelwurz', art: 'Kraut', text: 'Im hohen Norden ein altes Gemüse, kandiert eine Süßigkeit. Bitte nur aus dem Garten: Wild sieht sie giftigen Verwandten wie dem Wasserschierling ähnlich.' },
    { bild: 'karneol', name: 'Karneol', art: 'Stein', text: 'Schon in der Antike ein beliebter Siegelstein, weil Wachs nicht an ihm haften bleibt.' },
    { bild: 'enzian', name: 'Gelber Enzian', art: 'Kraut', text: 'Er braucht oft zehn Jahre bis zur ersten Blüte und kann jahrzehntealt werden. Der Schnaps kommt aus seiner Wurzel, nicht vom blauen Verwandten. Geschützt.' },
  ],
  waage: [
    { bild: 'kamille', name: 'Echte Kamille', art: 'Kraut', text: 'Aufschneiden verrät sie: Nur bei der echten ist der gelbe Blütenboden innen hohl.' },
    { bild: 'jade', name: 'Jade', art: 'Stein', text: 'Unter dem Namen stecken zwei verschiedene Minerale, Nephrit und Jadeit. Erst im 19. Jahrhundert wurden sie unterschieden.' },
    { bild: 'goldrute', name: 'Goldrute', art: 'Kraut', text: 'Sie blüht, wenn anderes schon vorbei ist, und versorgt Insekten bis in den Oktober.' },
  ],
  skorpion: [
    { bild: 'brennnessel', name: 'Brennnessel', art: 'Kraut', text: 'Kinderstube für Tagpfauenauge und Kleinen Fuchs. Als Jauche angesetzt düngt sie den Garten. Eine Ecke darf stehen bleiben.' },
    { bild: 'granat', name: 'Granat', art: 'Stein', text: 'Seine Kristalle wachsen oft als Körper mit zwölf rautenförmigen Flächen, wie von Hand geschliffen.' },
    { bild: 'frauenmantel', name: 'Frauenmantel', art: 'Kraut', text: 'Die Perlen am Blattrand sind oft kein Tau, die Pflanze presst das Wasser selbst heraus. Alchemisten sammelten es, daher Alchemilla.' },
  ],
  schuetze: [
    { bild: 'holunder', name: 'Schwarzer Holunder', art: 'Kraut', text: 'Die Beeren immer kochen, roh schlagen sie auf den Magen. Als Saft und Suppe färben sie alles tiefviolett.' },
    { bild: 'lapislazuli', name: 'Lapislazuli', art: 'Stein', text: 'Fein gemahlen war er das Ultramarin der alten Maler und zeitweise so teuer wie Gold.' },
    { bild: 'rosskastanie', name: 'Rosskastanie', art: 'Kraut', text: 'Biergärten verdanken ihr den Schatten: Sie sollte die Bierkeller darunter kühl halten. Die Früchte sind nicht essbar.' },
  ],
  steinbock: [
    { bild: 'beinwell', name: 'Beinwell', art: 'Kraut', text: 'Seine Wurzel reicht weit über einen Meter tief. Die Blätter geben eine kaliumreiche Jauche für Tomaten.' },
    { bild: 'bergkristall', name: 'Bergkristall', art: 'Stein', text: 'Völlig klarer Quarz. Die Griechen hielten ihn für Eis, das nie mehr taut, und nannten ihn krystallos.' },
    { bild: 'schwarzwurzel', name: 'Schwarzwurzel', art: 'Kraut', text: 'Winterspargel mit Tücke: Der Milchsaft färbt die Finger braun. Unter Wasser oder mit Handschuhen schälen.' },
  ],
  wassermann: [
    { bild: 'arnika', name: 'Arnika', art: 'Kraut', text: 'Sie wächst nur auf mageren, ungedüngten Bergwiesen und ist selten geworden. Streng geschützt, also anschauen und stehen lassen.' },
    { bild: 'tuerkis', name: 'Türkis', art: 'Stein', text: 'Kupfer gibt ihm die Farbe, die Händler den Namen: Er kam über die Türkei nach Europa.' },
    { bild: 'lavendel', name: 'Lavendel', art: 'Kraut', text: 'Zum Trocknen schneiden, wenn sich etwa ein Drittel der Blüten geöffnet hat. Der Name kommt vermutlich vom lateinischen lavare, waschen.' },
  ],
  fische: [
    { bild: 'spitzwegerich', name: 'Spitzwegerich', art: 'Kraut', text: 'Tritt und Mahd machen ihm nichts aus. Darum steht er am Wegrand, in jeder Wiese und zwischen Pflastersteinen.' },
    { bild: 'amethyst', name: 'Amethyst', art: 'Stein', text: 'Violett durch Spuren von Eisen. Die Griechen glaubten, er schütze vor dem Rausch: amethystos heißt nicht betrunken.' },
    { bild: 'pfefferminze', name: 'Pfefferminze', art: 'Kraut', text: 'Eine Kreuzung aus Bachminze und Grüner Minze. Samen bildet sie kaum, dafür umso mehr Ausläufer. Am besten im Topf halten.' },
  ],
};

/** Überlieferte Bauernregeln, je Monat drei. */
export const BAUERNREGELN: string[][] = [
  ['Ist der Januar hell und weiß, wird der Sommer sicher heiß.', 'Januar muss vor Kälte knacken, wenn die Ernte gut soll sacken.', 'Im Januar viel Regen und wenig Schnee tut Bergen, Tälern und Bäumen weh.'],
  ['Scheint zu Lichtmess die Sonne heiß, gibt’s noch sehr viel Schnee und Eis.', 'Ist’s im Februar zu warm, friert man zu Ostern bis in den Darm.', 'Wenn’s der Hornung gnädig macht, bringt der Lenz den Frost bei Nacht.'],
  ['Märzenschnee tut Saaten weh.', 'Märzenstaub bringt Gras und Laub.', 'Säst du im März zu früh, ist’s oft vergebne Müh.'],
  ['April, April, der macht, was er will.', 'Ist der April auch noch so gut, er schickt dem Schäfer Schnee auf den Hut.', 'Nasser April verspricht der Früchte viel.'],
  ['Ist der Mai kühl und nass, füllt’s dem Bauern Scheun und Fass.', 'Vor Nachtfrost du nie sicher bist, bis Sophie vorüber ist.', 'Mairegen bringt Segen.'],
  ['Menschensinn und Juniwind ändern sich oft sehr geschwind.', 'Das Wetter am Siebenschläfertag sieben Wochen bleiben mag.', 'Wenn kalt und nass der Juni war, verdirbt er meist das ganze Jahr.'],
  ['Im Juli warmer Sonnenschein macht alle Früchte reif und fein.', 'Was Juli und August nicht kochen, das kann der September nicht braten.', 'Juliregen nimmt den Erntesegen.'],
  ['Ist’s in der ersten Augustwoche heiß, bleibt der Winter lange weiß.', 'Nasser August macht teure Kost.', 'Der Tau ist dem August so not, wie jedermann sein täglich Brot.'],
  ['Septemberwetter warm und klar verheißt ein gutes nächstes Jahr.', 'Durch des Septembers heitern Blick schaut noch einmal der Mai zurück.', 'Septemberregen kommt der Saat gelegen.'],
  ['Ist der Oktober warm und fein, kommt ein scharfer Winter drein.', 'Bringt der Oktober viel Frost und Wind, so sind der Januar und Februar lind.', 'Sitzt im Oktober das Laub noch am Baum, fehlt ein strenger Winter kaum.'],
  ['Hat Martini einen weißen Bart, wird der Winter lang und hart.', 'Wenn’s im November donnern tut, wird das nächste Jahr gut.', 'Novemberwasser auf den Wiesen, dann wird das Gras im Lenze sprießen.'],
  ['Dezember kalt mit Schnee gibt Korn auf jeder Höh.', 'Weihnachten im Klee, Ostern im Schnee.', 'Herrscht im Advent recht strenge Kält, sie volle achtzehn Wochen hält.'],
];
