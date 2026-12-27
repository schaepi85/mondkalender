import { QUELLEN } from '../../shared/regeln.ts';
import { ELEMENTE, ZEICHEN, type Element } from '../../shared/zeichen.ts';
import { Phasenbild } from '../ui/Mond.tsx';

const PHASEN = [
  { p: 0, n: 'Neumond', t: 'Ein Tag zum Innehalten und Neubeginnen. Gewohnheiten ablegen fällt nach der Überlieferung jetzt am leichtesten.' },
  { p: 60, n: 'Zunehmend', t: 'Zeit zum Aufbauen: pflegen, nähren, einrichten, säen, was über der Erde wächst.' },
  { p: 180, n: 'Vollmond', t: 'Der Wendepunkt. Düngen ja, schneiden und größere Vorhaben lieber an einem anderen Tag.' },
  { p: 294, n: 'Abnehmend', t: 'Zeit zum Loslassen: putzen, ausmisten, jäten, reinigen, alles, was unter der Erde wächst.' },
];

export function WissenSicht() {
  return (
    <main className="wissen">
      <div className="seite">
        <h1>So liest du den Kalender</h1>
        <p className="lead">Drei Dinge bestimmen jeden Tag: wie viel Licht der Mond hat, in welchem Zeichen er steht und ob seine Bahn am Himmel gerade steigt oder sinkt.</p>
        <div className="phasen">{PHASEN.map((x) => <section key={x.n}><Phasenbild phase={x.p} /><h2>{x.n}</h2><p>{x.t}</p></section>)}</div>
      </div>
      <div className="elemente-tafel">
        {(['feuer', 'erde', 'luft', 'wasser'] as Element[]).map((e) => {
          const i = ELEMENTE[e];
          return (
            <section key={e} className={e}>
              <h2>{i.name}</h2>
              <p>{i.tag} und {i.qualitaet}. {i.satz} {i.lueften}.</p>
              <dl>{ZEICHEN.filter((z) => z.element === e).map((z) => <div key={z.id}><dt>{z.name}</dt><dd>{z.koerper}</dd></div>)}</dl>
            </section>
          );
        })}
      </div>
      <div className="seite spalten">
        <section>
          <h2>Steigen und Sinken</h2>
          <p>Unabhängig von der Phase wandert der Mond jeden Monat einmal hoch und einmal tief über den Himmel. Das ist die helle Linie im Band, gezeichnet aus seiner wirklichen Höhe über dem Himmelsäquator.</p>
          <p>Von Steinbock bis Zwillinge steigt er: Erntezeit, die Säfte ziehen nach oben. Von Krebs bis Schütze sinkt er: Pflanzzeit, alles wurzelt leichter an.</p>
          <h2>Wechsel mitten am Tag</h2>
          <p>Der Mond bleibt gut zwei Tage in einem Zeichen und wechselt zu jeder Uhrzeit. Steht hinter einer Tätigkeit „ab 9:45“, gilt sie erst ab dann. Was weniger als anderthalb wache Stunden gilt, lassen wir weg.</p>
        </section>
        <section>
          <h2>Was davon belegt ist</h2>
          <p>Die Himmelsdaten sind berechnet und auf die Minute geprüft: Mondphasen, Zeichenwechsel, Auf- und Untergänge.</p>
          <p>Die Ratschläge sind Überlieferung. Die meisten Untersuchungen fanden keinen Einfluss des Mondes auf den Verlauf von Operationen. Nimm den Kalender als Rhythmus für Haus und Garten, nicht als Rat für die Gesundheit.</p>
          <h2>Tierkreis und Sternbild</h2>
          <p>Der Kalender rechnet wie üblich mit den zwölf gleich großen Zeichen ab dem Frühlingspunkt. Am Himmel steht der Mond meist ein Sternbild weiter westlich.</p>
        </section>
        <section>
          <h2>Quellen der Regeln</h2>
          <ul className="quellen">{Object.values(QUELLEN).map((q) => <li key={q.titel}>{'url' in q ? <a href={q.url} target="_blank" rel="noreferrer">{q.titel}</a> : q.titel}</li>)}</ul>
          <p className="klein">Mondkarten: NASA, Scientific Visualization Studio, CGI Moon Kit. Sternbilder: d3-celestial, Olaf Frohn. Kräuter- und Steinbilder: mit KI erzeugt.</p>
        </section>
      </div>
    </main>
  );
}
