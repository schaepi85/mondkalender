import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { besondersAm } from '../../shared/besondere.ts';
import { JAHR, ORTE, jahreszeiten, sonnenfinsternis, type Ort } from '../../shared/himmel.ts';
import { kalender, tagesrat, type Tag as Kalendertag } from '../../shared/kalender.ts';
import { mondfrage } from '../../shared/mondnamen.ts';
import { BAUERNREGELN, FUNDE } from '../../shared/texte.ts';
import { ZEICHEN } from '../../shared/zeichen.ts';
import { MONATE, WOCHENTAGE, WT, uhr, wochentag } from '../../shared/zeit.ts';
import { ruhig } from '../lib/leinwand.ts';
import { useNotizen } from '../lib/notizen.ts';
import type { Geh } from '../lib/weg.ts';
import { BesondererTag, ersterTag } from '../ui/Besonders.tsx';
import { Himmelsbogen } from '../ui/Himmelsbogen.tsx';
import { Himmelsuhr } from '../ui/Himmelsuhr.tsx';
import { Koerper, Pflanze } from '../ui/Koerper.tsx';
import { Lichtbuehne } from '../ui/Lichtbuehne.tsx';
import { Phasenbild } from '../ui/Mond.tsx';
import { ReliefBild } from '../ui/ReliefBild.tsx';
import { Zeitband, type BandGriff } from '../ui/Zeitband.tsx';

const ZEITEN = jahreszeiten(JAHR);

export function ereignisse(t: Kalendertag, ort: Ort): string[] {
  const aus: string[] = [];
  if (t.feiertag) aus.push(t.feiertag);
  if (t.phase) {
    const name = { neu: 'Neumond', erstes: 'Erstes Viertel', voll: 'Vollmond', letztes: 'Letztes Viertel' }[t.phase.art];
    const mehr = t.iso === '2027-01-22' ? ', der größte des Jahres (Supermond)' : t.iso === '2027-07-18' ? ', der kleinste des Jahres' : '';
    const alt = mondfrage(t)?.name;
    aus.push(`${alt ? `${alt}, ` : ''}${name} um ${uhr(t.phase.ms)} Uhr${mehr}`);
  }
  const z = ZEITEN.find((x) => x.ms >= t.start && x.ms < t.ende);
  if (z) aus.push(`${z.name}, um ${uhr(z.ms)} Uhr`);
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

function Notiz({ tag }: { tag: Kalendertag }) {
  const { alle, setze, stand } = useNotizen(), f = mondfrage(tag);
  return (
    <div className="notiz">
      <label htmlFor="notiz">{f ? f.anlass : 'Notiz'}</label>
      {f && <p className="frage" id="frage">{f.frage}</p>}
      <textarea id="notiz" rows={5} maxLength={4000} placeholder={f ? 'Deine Antwort' : 'Was war heute?'} aria-describedby={f ? 'frage' : undefined} value={alle[tag.iso] ?? ''} onChange={(e) => setze(tag.iso, e.target.value)} />
      <p role="status">{{ ruhe: '', schreibt: 'Speichert …', gespeichert: 'Gespeichert', browser: 'In diesem Browser gespeichert', fehler: 'Nicht gespeichert. Läuft der Server noch?' }[stand]}</p>
    </div>
  );
}

/** Bleibt beim Scrollen oben stehen, damit sich der Tag wechseln lässt, während die Gegenstände zu sehen sind. */
function Tagesleiste({ tag, fahre }: { tag: number; fahre: (i: number) => void }) {
  const t = kalender().tage[tag]!;
  const [frei, setFrei] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setFrei(!e!.isIntersecting && e!.boundingClientRect.top < 90), { rootMargin: '-80px 0px 0px' }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return (
    <>
      <div ref={ref} className="leistenmarke" />
      <div className="tagesleiste" data-frei={frei || undefined} inert={!frei}>
        <button aria-label="Einen Tag zurück" disabled={tag === 0} onClick={() => fahre(tag - 1)}><ChevronLeft /></button>
        <Phasenbild phase={t.mittag.phase} groesse={30} />
        <span>{WT[wochentag(t.datum)]}, {t.datum.t}. {MONATE[t.datum.m - 1]}</span>
        <button aria-label="Einen Tag weiter" disabled={tag === 364} onClick={() => fahre(tag + 1)}><ChevronRight /></button>
      </div>
    </>
  );
}

const FUNDNAMEN = Object.values(FUNDE).flat().map((f) => f.bild).sort();

export function TagSicht({ tag, geh, ersetze, ort, setOrt }: { tag: number; geh: Geh; ersetze: (i: number) => void; ort: Ort; setOrt: (o: Ort) => void }) {
  const [schau, setSchau] = useState(tag);
  useEffect(() => setSchau(tag), [tag]);
  const i = useDeferredValue(schau);
  const k = kalender();
  const kopf = k.tage[schau]!, kz = ZEICHEN[kopf.zeichen]!;
  const t = k.tage[i]!, z = ZEICHEN[t.zeichen]!;
  const raete = useMemo(() => tagesrat(t), [t]);
  const aussen = useMemo(() => raete.filter((r) => r.t.bereich !== 'koerper'), [raete]);
  const koerper = useMemo(() => raete.filter((r) => r.t.bereich === 'koerper'), [raete]);
  const band = useRef<BandGriff>(null);
  const fahre = (n: number) => band.current?.fahre(n);
  const mitte = (t.start + t.ende) / 2;
  // Lange Zeiten wie die Hundstage zeigen ihr Bild nur am ersten Tag, danach genügt der Verweis
  const brauch = besondersAm(kopf.datum), lang = (id: string) => ['hundstage', 'frauendreissiger', 'schafskaelte'].includes(id);
  const gezeigt = besondersAm(t.datum).filter((b) => !lang(b.id) || ersterTag(b) === i);
  const zeige = (b: (typeof brauch)[number]) => { if (lang(b.id) && ersterTag(b) !== schau) { setSchau(ersterTag(b)); ersetze(ersterTag(b)); } setTimeout(() => document.getElementById('besonders')?.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth' }), 80); };

  useEffect(() => { document.documentElement.dataset.element = kz.element; }, [kz]);

  const fund = useMemo(() => {
    // Wievielter Durchgang des Mondes durch dieses Zeichen: so wechseln Kraut, Stein, Kraut
    const n = k.wechsel.filter((w) => w.zeichen === t.zeichen && w.ms < t.ende).length;
    return FUNDE[z.id][n % 3]!;
  }, [t]);
  const fi = FUNDNAMEN.indexOf(fund.bild);
  const [seiten, setSeiten] = useState(0.7);
  useEffect(() => { let da = true; const b = new Image(); b.src = `${import.meta.env.BASE_URL}art/${fund.bild}.webp`; b.decode().then(() => da && setSeiten(b.naturalWidth / b.naturalHeight)).catch(() => undefined); return () => { da = false; }; }, [fund]);
  // Im Tiefenbogen sitzt jedes Motiv mittig in seiner quadratischen Zelle
  const bw = Math.min(1, seiten), bh = Math.min(1, 1 / seiten);
  const tz: [number, number, number, number] = [((fi % 6) + (1 - bw) / 2) / 6, (Math.floor(fi / 6) + (1 - bh) / 2) / 6, bw / 6, bh / 6];
  const phase = kopf.phase && kopf.phase.art !== 'erstes' && kopf.phase.art !== 'letztes' ? 'Mond' : kopf.zunehmend ? 'Zunehmend' : 'Abnehmend';

  return (
    <main className="tagsicht">
      <Zeitband ref={band} tag={schau} onTag={setSchau} onRuhe={ersetze}>
        <div className="datumzeile">
          <button className="pfeil" aria-label="Einen Tag zurück" disabled={schau === 0} onClick={() => fahre(schau - 1)}><ChevronLeft /></button>
          <button className="pfeil" aria-label="Einen Tag weiter" disabled={schau === 364} onClick={() => fahre(schau + 1)}><ChevronRight /></button>
          <div>
            <h1 aria-live="polite">{WOCHENTAGE[wochentag(kopf.datum)]}, {kopf.datum.t}. {MONATE[kopf.datum.m - 1]}</h1>
            <p>{phase} {kz.im}</p>
            {brauch.length > 0 && <p className="ereignis">{brauch.map((b) => <button key={b.id} className="brauchknopf" onClick={() => zeige(b)}>{b.name}</button>)}</p>}
            {ereignisse(kopf, ort).filter((e) => !e.startsWith('Mond in Erd') && !brauch.some((b) => b.feiertag === e)).map((e) => <p key={e} className="ereignis">{e}</p>)}
            {mondfrage(kopf) && <p className="ereignis"><button className="brauchknopf" onClick={() => document.querySelector('.notiz')?.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block: 'center' })}>{mondfrage(kopf)!.art === 'neu' ? 'Frage zum Neumond' : 'Frage zum Vollmond'}</button></p>}
          </div>
        </div>
      </Zeitband>
      <Tagesleiste tag={schau} fahre={fahre} />
      {gezeigt.map((b) => <BesondererTag key={b.id} b={b} tag={t} />)}
      <Lichtbuehne raete={aussen} tag={i} geh={geh} />
      <Himmelsuhr ms={mitte} />
      <div className="paar">
        <Koerper raete={koerper} zeichen={z} tag={i} geh={geh} />
        <Pflanze tag={i} fahre={(n) => { setSchau(n); ersetze(n); }} />
      </div>
      <section className="fund">
        <ReliefBild bild={`art/${fund.bild}`} tiefe="bild/tiefe-funde" tzelle={tz} seiten={seiten} name={fund.name} className={fund.art} />
        <div className="fundtext"><h2 className="titel">{fund.art} des Tages</h2><h3>{fund.name}</h3><p>{fund.text}</p></div>
      </section>
      <section className="abend">
        <div className="abendkopf">
          <h2 className="titel">Auf- und Untergang</h2>
        <label className="ort">in <select value={ort.name} onChange={(e) => setOrt(ORTE.find((o) => o.name === e.target.value)!)}>{ORTE.map((o) => <option key={o.name}>{o.name}</option>)}</select></label>
        </div>
        <Himmelsbogen tag={t} ort={ort} />
        <div className="abendzeile">
          <div>{mondfrage(t)?.name && <div className="mondname"><h2 className="titel">{mondfrage(t)!.name}</h2><p>{mondfrage(t)!.satz}</p></div>}<h2 className="titel">Bauernregel</h2><blockquote>{BAUERNREGELN[t.datum.m - 1]![Math.floor((t.datum.t - 1) / 4) % 3]}</blockquote></div>
          <Notiz tag={t} />
        </div>
      </section>
    </main>
  );
}
