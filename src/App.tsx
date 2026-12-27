import { useEffect, useState } from 'react';
import { ORTE, type Ort } from '../shared/himmel.ts';
import { heuteIndex, kalender } from '../shared/kalender.ts';
import { NotizKontext, useNotizspeicher } from './lib/notizen.ts';
import { useWeg, type Weg } from './lib/weg.ts';
import { JahrSicht } from './views/Jahr.tsx';
import { MonatSicht } from './views/Monat.tsx';
import { TagSicht } from './views/Tag.tsx';
import { WissenSicht } from './views/Wissen.tsx';

const ORT = 'mondkalender-2027-ort';
const liesOrt = () => { try { return ORTE.find((o) => o.name === localStorage.getItem(ORT)) ?? ORTE[0]!; } catch { return ORTE[0]!; } };

export function App() {
  const { weg, geh, ersetze } = useWeg();
  const notizen = useNotizspeicher();
  const [ort, setOrtRoh] = useState<Ort>(liesOrt);
  const setOrt = (o: Ort) => { setOrtRoh(o); try { localStorage.setItem(ORT, o.name); } catch { /* nur Komfort */ } };
  const [zuletzt, setZuletzt] = useState(() => (weg.sicht === 'tag' ? weg.tag : heuteIndex() ?? 0));
  useEffect(() => { if (weg.sicht === 'tag') setZuletzt(weg.tag); else document.documentElement.dataset.element = weg.sicht; }, [weg]);

  const monat = weg.sicht === 'monat' ? weg.monat : kalender().tage[zuletzt]!.datum.m;
  const heute = heuteIndex();
  const punkte: { n: string; w: Weg }[] = [
    { n: 'Tag', w: { sicht: 'tag', tag: zuletzt } }, { n: 'Monat', w: { sicht: 'monat', monat } }, { n: 'Jahr', w: { sicht: 'jahr' } }, { n: 'Wissen', w: { sicht: 'wissen' } },
  ];
  return (
    <NotizKontext value={notizen}>
      <header>
        <button className="marke" onClick={() => geh({ sicht: 'tag', tag: heute ?? zuletzt })}>Mondkalender 2027</button>
        <nav aria-label="Ansichten">
          {punkte.map(({ n, w }) => <button key={n} aria-current={w.sicht === weg.sicht ? 'page' : undefined} onClick={() => geh(w)}>{n}</button>)}
          {heute !== undefined && !(weg.sicht === 'tag' && weg.tag === heute) && <button className="heute" onClick={() => geh({ sicht: 'tag', tag: heute })}>Heute</button>}
        </nav>
      </header>
      {weg.sicht === 'tag' && <TagSicht tag={weg.tag} geh={geh} ersetze={(i) => ersetze({ sicht: 'tag', tag: i })} ort={ort} setOrt={setOrt} />}
      {weg.sicht === 'monat' && <MonatSicht monat={weg.monat} filter={weg.t} geh={geh} ersetze={ersetze} ort={ort} />}
      {weg.sicht === 'jahr' && <JahrSicht filter={weg.t} geh={geh} ersetze={ersetze} />}
      {weg.sicht === 'wissen' && <WissenSicht />}
      <footer><p>Himmelsdaten berechnet für Mitteleuropa. Ratschläge nach Überlieferung.</p></footer>
    </NotizKontext>
  );
}
