import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ORTE, aufUndUnter, beleuchtung, libration, sonnenfinsternis, type Ort } from '../../shared/himmel.ts';
import { kalender, tagesrat, type Rat, type Tag as Kalendertag } from '../../shared/kalender.ts';
import { BEREICHE, HINWEISE, type Bereich } from '../../shared/regeln.ts';
import { BAUERNREGELN, FUNDE } from '../../shared/texte.ts';
import { ELEMENTE, ZEICHEN, bahn } from '../../shared/zeichen.ts';
import { MONATE, WOCHENTAGE, uhr, wochentag } from '../../shared/zeit.ts';
import { useNotizen } from '../lib/notizen.ts';
import type { Geh } from '../lib/weg.ts';
import { Ersatz, ZEICHNUNG } from '../ui/icons.ts';
import { Zeitband } from '../ui/Zeitband.tsx';

const zeit = (r: Rat) => (r.von && r.bis ? `${uhr(r.von)} bis ${uhr(r.bis)}` : r.von ? `ab ${uhr(r.von)}` : r.bis ? `bis ${uhr(r.bis)}` : '');

export function ereignisse(t: Kalendertag, ort: Ort): string[] {
  const aus: string[] = [];
  if (t.feiertag) aus.push(t.feiertag);
  if (t.phase) {
    const name = { neu: 'Neumond', erstes: 'Erstes Viertel', voll: 'Vollmond', letztes: 'Letztes Viertel' }[t.phase.art];
    const mehr = t.iso === '2027-01-22' ? ', der erdnächste des Jahres' : t.iso === '2027-07-18' ? ', der erdfernste des Jahres' : '';
    aus.push(`${name} um ${uhr(t.phase.ms)} Uhr${mehr}`);
  }
  if (t.iso === '2027-08-02') {
    const f = sonnenfinsternis(ort);
    aus.push(`Partielle Sonnenfinsternis von ${uhr(f.beginn)} bis ${uhr(f.ende)} Uhr, um ${uhr(f.hoehe)} Uhr sind ${Math.round(f.bedeckt * 100)} % der Sonne bedeckt. Nur mit Finsternisbrille hinsehen.`);
  }
  if (t.iso === '2027-02-21') aus.push('Halbschatten-Mondfinsternis kurz nach Mitternacht, mit bloßem Auge kaum zu erkennen');
  if (t.iso === '2027-03-28') aus.push('Beginn der Sommerzeit, die Uhr springt von 2 auf 3 Uhr');
  if (t.iso === '2027-10-31') aus.push('Ende der Sommerzeit, die Uhr geht von 3 auf 2 Uhr zurück');
  if (t.apside) aus.push(`Mond in Erd${t.apside.nah ? 'nähe' : 'ferne'}, ${(Math.round(t.apside.km / 100) * 100).toLocaleString('de-DE')} km entfernt`);
  return aus;
}

function Liste({ raete, geh }: { raete: Rat[]; geh: Geh }) {
  return raete.map((r) => {
    const Z = ZEICHNUNG[r.t.id] ?? Ersatz;
    return (
      <li key={r.t.id + r.stufe + (r.von ?? '')}>
        <button onClick={() => geh({ sicht: 'jahr', t: r.t.id })} title={r.t.regel}>
          <Z aria-hidden="true" /><span>{r.stufe < 0 && r.t.statt ? r.t.statt : r.t.name}{zeit(r) && <em>{zeit(r)}</em>}</span>
        </button>
      </li>
    );
  });
}

function Bereichsspalte({ b, raete, geh }: { b: Bereich; raete: Rat[]; geh: Geh }) {
  const best = raete.filter((r) => r.stufe === 2), gut = raete.filter((r) => r.stufe === 1), nicht = raete.filter((r) => r.stufe === -1);
  return (
    <section className="bereich">
      <h2>{BEREICHE[b]}</h2>
      {best.length > 0 && <><h3>Besonders gut</h3><ul className="best"><Liste raete={best} geh={geh} /></ul></>}
      {gut.length > 0 && <><h3>Gut</h3><ul className="gut"><Liste raete={gut} geh={geh} /></ul></>}
      {nicht.length > 0 && <><h3>Lieber nicht</h3><ul className="nicht"><Liste raete={nicht} geh={geh} /></ul></>}
      {!raete.length && <p>Der Tag ist neutral.</p>}
    </section>
  );
}

function Notiz({ tag }: { tag: Kalendertag }) {
  const { alle, setze, stand } = useNotizen();
  return (
    <div className="notiz">
      <label htmlFor="notiz">Notiz</label>
      <textarea id="notiz" rows={5} maxLength={4000} placeholder="Was war heute?" value={alle[tag.iso] ?? ''} onChange={(e) => setze(tag.iso, e.target.value)} />
      <p role="status">{{ ruhe: '', schreibt: 'Speichert …', gespeichert: 'Gespeichert', browser: 'In diesem Browser gespeichert', fehler: 'Nicht gespeichert. Läuft der Server noch?' }[stand]}</p>
    </div>
  );
}

export function TagSicht({ tag, geh, ersetze, ort, setOrt }: { tag: number; geh: Geh; ersetze: (i: number) => void; ort: Ort; setOrt: (o: Ort) => void }) {
  const [schau, setSchau] = useState(tag);
  useEffect(() => setSchau(tag), [tag]);
  const i = useDeferredValue(schau);
  const k = kalender();
  const kopf = k.tage[schau]!;
  const t = k.tage[i]!;
  const z = ZEICHEN[t.zeichen]!, el = ELEMENTE[z.element];
  const raete = useMemo(() => tagesrat(t), [t]);

  useEffect(() => { document.documentElement.dataset.element = ZEICHEN[kopf.zeichen]!.element; }, [kopf]);

  const fund = useMemo(() => {
    // Wievielter Durchgang des Mondes durch dieses Zeichen: so wechseln Kraut, Stein, Kraut
    const n = k.wechsel.filter((w) => w.zeichen === t.zeichen && w.ms < t.ende).length;
    return FUNDE[z.id][n % 3]!;
  }, [t]);
  const himmel = useMemo(() => {
    const m = aufUndUnter('mond', t.start, t.ende, ort);
    const mitte = (t.start + t.ende) / 2;
    return { ...m, licht: Math.round(beleuchtung(mitte) * 100), km: Math.round(libration(mitte).km / 1000) };
  }, [t, ort]);
  const weiter = k.wechsel.find((w) => w.ms >= t.start + 1 && w.ms > (t.wechsel.length ? t.start : t.ende - 1));
  const kz = ZEICHEN[kopf.zeichen]!;

  return (
    <main>
      <Zeitband tag={schau} onTag={setSchau} onRuhe={ersetze} />
      <div className="tagkopf">
        <div>
          <h1 aria-live="polite">{WOCHENTAGE[wochentag(kopf.datum)]}, {kopf.datum.t}. {MONATE[kopf.datum.m - 1]}</h1>
          <p className="stand">{kopf.phase?.art === 'voll' ? 'Vollmond' : kopf.phase?.art === 'neu' ? 'Neumond' : kopf.zunehmend ? 'Zunehmender Mond' : 'Abnehmender Mond'} {kz.im}, {bahn(kopf.zeichen) === 'auf' ? 'aufsteigend' : 'absteigend'}</p>
          {ereignisse(t, ort).map((e) => <p className="ereignis" key={e}>{e}</p>)}
        </div>
        <div className="stimmung">
          <p>{z.stimmung} {el.wetter}</p>
          {weiter && <p className="leise">{t.wechsel.length ? 'Heute um' : `Am ${kopfDatum(weiter.ms)} um`} {uhr(weiter.ms)} Uhr zieht der Mond {ZEICHEN[weiter.zeichen]!.inDen}.</p>}
        </div>
      </div>

      <div className="bereiche">
        {(Object.keys(BEREICHE) as Bereich[]).map((b) => <Bereichsspalte key={b} b={b} raete={raete.filter((r) => r.t.bereich === b)} geh={geh} />)}
      </div>
      {raete.some((r) => r.t.hinweis === 'gesundheit') && <p className="fussnote">Zahnarzt und Eingriffe: {HINWEISE.gesundheit}</p>}
      {t.datum.m >= 3 && t.datum.m <= 9 && raete.some((r) => r.t.id === 'schneiden' && r.stufe > 0) && <p className="fussnote">{HINWEISE.schnittverbot}</p>}

      <section className="fund">
        <figure key={fund.bild}><img src={`${import.meta.env.BASE_URL}art/${fund.bild}.webp`} alt={`Gemälde: ${fund.name}`} data-art={fund.art} /></figure>
        <div className="fundtext">
          <h2>{fund.name}</h2>
          <p>{fund.text}</p>
          <blockquote>{BAUERNREGELN[t.datum.m - 1]![Math.floor((t.datum.t - 1) / 4) % 3]}</blockquote>
        </div>
        <div className="fakten">
          <dl>
            <div><dt>Tagesart</dt><dd>{el.tag}, {el.qualitaet}</dd></div>
            <div><dt>Bahn</dt><dd>{bahn(t.zeichen) === 'auf' ? 'aufsteigend, Erntezeit' : 'absteigend, Pflanzzeit'}</dd></div>
            <div><dt>Nahrung</dt><dd>{el.nahrung}</dd></div>
            <div><dt>Körperzone</dt><dd>{z.koerper}</dd></div>
            <div><dt>Mondaufgang</dt><dd>{himmel.auf ? `${uhr(himmel.auf)} Uhr` : 'heute keiner'}</dd></div>
            <div><dt>Monduntergang</dt><dd>{himmel.unter ? `${uhr(himmel.unter)} Uhr` : 'heute keiner'}</dd></div>
            <div><dt>Beleuchtet</dt><dd>{himmel.licht} %</dd></div>
            <div><dt>Entfernung</dt><dd>{himmel.km}.000 km</dd></div>
          </dl>
          <label className="ort">Auf- und Untergang für{' '}
            <select value={ort.name} onChange={(e) => setOrt(ORTE.find((o) => o.name === e.target.value)!)}>{ORTE.map((o) => <option key={o.name}>{o.name}</option>)}</select>
          </label>
        </div>
        <Notiz tag={t} />
      </section>
    </main>
  );
}
const kopfDatum = (ms: number) => { const d = kalender().tage.find((t) => ms >= t.start && ms < t.ende)?.datum; return d ? `${WOCHENTAGE[wochentag(d)]}` : '1. Januar 2028'; };
