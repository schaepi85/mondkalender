import { BRAUCHQUELLEN } from '../../shared/besondere.ts';
import { NAMENSQUELLEN } from '../../shared/mondnamen.ts';
import { QUELLEN } from '../../shared/regeln.ts';
import { ELEMENTE, ZEICHEN, type Element } from '../../shared/zeichen.ts';
import { Phasenbild } from '../ui/Mond.tsx';

const PHASEN = [
  { p: 0, n: 'Neumond', t: 'Innehalten und neu beginnen.' },
  { p: 60, n: 'Zunehmend', t: 'Aufbauen: pflegen, nähren, säen, was über der Erde wächst.' },
  { p: 90, n: 'Erstes Viertel', t: 'Dranbleiben und nachbessern.' },
  { p: 180, n: 'Vollmond', t: 'Wendepunkt. Düngen ja, schneiden lieber nicht.' },
  { p: 236, n: 'Abnehmend', t: 'Loslassen: putzen, ausmisten, jäten, säen, was unter der Erde wächst.' },
  { p: 270, n: 'Letztes Viertel', t: 'Zurückblicken und aussortieren.' },
];

export function WissenSicht() {
  return (
    <main className="wissen">
      <div className="seite">
        <h1>So liest du den Kalender</h1>
        <p className="lead">Licht, Zeichen und Bahn des Mondes bestimmen jeden Tag.</p>
        <div className="phasen">{PHASEN.map((x) => <section key={x.n}><Phasenbild phase={x.p} /><h2>{x.n}</h2><p>{x.t}</p></section>)}</div>
      </div>
      <div className="elemente-tafel">
        {(['feuer', 'erde', 'luft', 'wasser'] as Element[]).map((e) => {
          const i = ELEMENTE[e];
          return (
            <section key={e} className={e}>
              <h2>{i.name}</h2>
              <p>{i.tag} und {i.qualitaet}. Gut für {i.beispiele}.</p>
              <dl>{ZEICHEN.map((z, n) => ({ z, n })).filter(({ z }) => z.element === e).map(({ z, n }) => <div key={z.id}><i className="tierkreisfigur" aria-hidden="true" style={{ backgroundPosition: `${((n % 4) / 3) * 100}% ${Math.floor(n / 4) * 50}%` }} /><dt>{z.name}</dt><dd>{z.koerper}</dd></div>)}</dl>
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
          <p>Der Mond bleibt gut zwei Tage in einem Zeichen und wechselt zu jeder Uhrzeit. Auf die Minute plant aber niemand, deshalb zählt, was zwischen 8 und 20 Uhr die meiste Zeit gilt. Nur wenn der Wechsel mitten in den Tag fällt, steht „vormittags“ oder „nachmittags“ dabei.</p>
        </section>
        <section>
          <h2>Was davon belegt ist</h2>
          <p>Die Himmelsdaten sind berechnet und auf die Minute geprüft: Mondphasen, Zeichenwechsel, Auf- und Untergänge.</p>
          <p>Die Ratschläge sind Überlieferung. Die meisten Untersuchungen fanden keinen Einfluss des Mondes auf den Verlauf von Operationen. Nimm den Kalender als Rhythmus für Haus und Garten, nicht als Rat für die Gesundheit.</p>
          <h2>Tierkreis und Sternbild</h2>
          <p>Der Kalender rechnet wie üblich mit den zwölf gleich großen Zeichen ab dem Frühlingspunkt. Am Himmel steht der Mond meist ein Sternbild weiter westlich.</p>
        </section>
        <section>
          <h2>Besondere Tage</h2>
          <p>Rauhnächte, Eisheilige oder Walpurgisnacht kommen aus Volksglauben und Bauernjahr, nicht vom Mond. Wo ein Brauch etwas verbietet, etwa Wäsche in den Rauhnächten, steht die Tätigkeit an diesen Tagen unter „Lieber nicht“.</p>
          <h2>Namen und Fragen</h2>
          <p>Jeder Vollmond trägt einen alten Namen aus Wetter und Feldarbeit. Zu Neumond und Vollmond gibt es eine Frage, die du direkt im Tag beantworten kannst.</p>
          <h2>Quellen der Bräuche und Namen</h2>
          <ul className="quellen">{[...BRAUCHQUELLEN, ...NAMENSQUELLEN].map((q) => <li key={q.url}><a href={q.url} target="_blank" rel="noreferrer">{q.titel}</a></li>)}</ul>
        </section>
        <section>
          <h2>Quellen der Regeln</h2>
          <ul className="quellen">{Object.values(QUELLEN).map((q) => <li key={q.titel}>{'url' in q ? <a href={q.url} target="_blank" rel="noreferrer">{q.titel}</a> : q.titel}</li>)}</ul>
          <p className="klein">Erdkarten: NASA. Drucke: eigene Motive, mit KI erzeugt. Tiefenkarten mit Depth Anything V2 berechnet.</p>
        </section>
      </div>
    </main>
  );
}
