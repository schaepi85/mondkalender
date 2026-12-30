/** Ein Blatt je Mondzeichen: links das Bildfeld, rechts Datum und Rat für die zwei oder drei Tage. */
import { writeFileSync } from 'node:fs';
import { besondersAm, heisst, zeitraum, type Besonders } from '../../shared/besondere.ts';
import { JAHR, jahreszeiten } from '../../shared/himmel.ts';
import { kalender, tagesrat, type Tag } from '../../shared/kalender.ts';
import { TAETIGKEITEN } from '../../shared/regeln.ts';
import { mondfrage } from '../../shared/mondnamen.ts';
import { BAUERNREGELN, FUNDE } from '../../shared/texte.ts';
import { ELEMENTE, ZEICHEN, bahn } from '../../shared/zeichen.ts';
import { MONATE, WOCHENTAGE, WT, iso, uhr, wochentag } from '../../shared/zeit.ts';
import { BLAU, ZIEGEL, bild, figur, mond, rad, seite, sterne, svg } from './gemeinsam.ts';

const k = kalender(), ZEITEN = jahreszeiten(JAHR);
const gruppen: Tag[][] = [];
for (const t of k.tage) { const l = gruppen.at(-1); if (l?.[0]!.zeichen === t.zeichen) l.push(t); else gruppen.push([t]); }

const B = 114; // Breite des Bildfelds
/** Zweite Fassung ohne Landschaften: das Muster des Elements läuft bis unten durch, Mond und Figur werden größer. */
const SCHLICHT = process.argv[2] === 'schlicht';
/** Wo im Landschaftsbild das Tier sitzt (Anteil der Breite), damit es ins Bildfeld kommt */
const BLICK = [0.6, 0.64, 0.6, 0.57, 0.6, 0.62, 0.62, 0.7, 0.6, 0.38, 0.27, 0.6];
const wt = (t: Tag) => WT[wochentag(t.datum)]!;

interface Zeile { id: string; name: string; notiz: string }
/** Fasst die Tage eines Blatts je Tätigkeit zusammen. Abweichungen stehen als „nur Di“ oder „ab Di 9:45“ dabei. */
function sammle(tage: Tag[]) {
  const best: Zeile[] = [], gut: Zeile[] = [], nicht: Zeile[] = [], rate = tage.map(tagesrat);
  for (const t of TAETIGKEITEN) {
    const zeile = (stufe: number): Zeile | undefined => {
      const r = rate.map((x) => x.filter((y) => y.t.id === t.id && y.stufe === stufe)), da = tage.filter((_, i) => r[i]!.length);
      if (!da.length) return undefined;
      const teil = (i: number) => { const x = r[i]![0]!, w = wt(tage[i]!); return x.von && x.bis ? `${w} ${uhr(x.von)}–${uhr(x.bis)}` : x.von ? `${w} ab ${uhr(x.von)}` : x.bis ? `${w} bis ${uhr(x.bis)}` : w; };
      const voll = (i: number) => r[i]!.length > 0 && !r[i]![0]!.von && !r[i]![0]!.bis;
      let notiz = '';
      if (!tage.every((_, i) => voll(i))) {
        const n = tage.map((_, i) => i).filter((i) => r[i]!.length);
        // Randtage, die nur wegen des Zeichenwechsels kürzer sind, klingen kürzer: „ab Di 9:45“
        const erster = n[0]!, letzter = n.at(-1)!, a = r[erster]![0]!, z = r[letzter]![0]!;
        if (n.length > 1 && letzter - erster + 1 === n.length && n.slice(1, -1).every(voll) && !a.bis && !z.von) {
          const von = a.von ? `ab ${wt(tage[erster]!)} ${uhr(a.von)}` : erster ? `ab ${wt(tage[erster]!)}` : '', bis = z.bis ? `bis ${wt(tage[letzter]!)} ${uhr(z.bis)}` : letzter < tage.length - 1 ? `bis ${wt(tage[letzter]!)}` : '';
          notiz = [von, bis].filter(Boolean).join(' ');
        } else notiz = n.length === 1 && voll(n[0]!) ? `nur ${wt(tage[n[0]!]!)}` : n.map(teil).join(', ');
      }
      const lang = stufe === -1 && t.id === 'lueften' ? 'Lange lüften' : t.name;
      return { id: t.id, name: lang, notiz };
    };
    const b = zeile(2), g = zeile(1), n = zeile(-1);
    if (b) best.push(b); else if (g) gut.push(g);
    if (n) nicht.push(n);
  }
  return { best, gut, nicht };
}

const phasenname = { neu: 'Neumond', erstes: 'Erstes Viertel', voll: 'Vollmond', letztes: 'Letztes Viertel' };
function ereignisse(tage: Tag[]): string[] {
  const aus: string[] = [], mit = (t: Tag, s: string) => aus.push(`<b>${wt(t)}</b> ${s}`);
  for (const t of tage) {
    if (t.feiertag) mit(t, t.feiertag);
    if (t.phase) mit(t, `${phasenname[t.phase.art]} um ${uhr(t.phase.ms)}${mondfrage(t)?.name ? `, ${mondfrage(t)!.name}` : ''}`);
    const z = ZEITEN.find((x) => x.ms >= t.start && x.ms < t.ende); if (z) mit(t, `${z.name.split(',')[0]} um ${uhr(z.ms)}`);
    if (t.iso === '2027-08-02') mit(t, 'Sonnenfinsternis, teilweise, am Vormittag. Nur mit Finsternisbrille hinsehen');
    if (t.iso === '2027-03-28') mit(t, 'Sommerzeit beginnt, Uhr eine Stunde vor');
    if (t.iso === '2027-10-31') mit(t, 'Sommerzeit endet, Uhr eine Stunde zurück');
    for (const b of besondersAm(t.datum)) { const n = heisst(b, t.datum); if (n && b.feiertag !== n && n !== t.feiertag) mit(t, `${b.name}: ${n}`); else if (!n && b.feiertag !== t.feiertag && t === tage[0]) aus.push(b.id === 'frauendreissiger' ? 'Frauendreißiger' : b.name); }
  }
  return aus;
}

const LANG = ['hundstage', 'frauendreissiger', 'schafskaelte', 'rauhnaechte'];
/** Ein Brauch bekommt sein Bild auf dem Blatt, auf dem er beginnt, kurze Bräuche auf jedem Blatt. */
const brauchVon = (tage: Tag[]): Besonders | undefined => {
  const alle = tage.flatMap((t) => besondersAm(t.datum)), kurz = alle.find((b) => !LANG.includes(b.id));
  return kurz ?? alle.find((b) => tage.some((t) => t.iso === iso(b.von))) ?? (tage[0]!.iso === `${JAHR}-01-01` ? alle[0] : undefined);
};

const zahl = new Map<number, number>();
function blatt(tage: Tag[], nr: number): string {
  const a = tage[0]!, z = tage.at(-1)!, zi = a.zeichen, s = ZEICHEN[zi]!, el = ELEMENTE[s.element], m = tage[Math.floor((tage.length - 1) / 2)]!.datum.m;
  const mitte = tage[Math.floor(tage.length / 2)]!;
  const ab = k.abschnitte.filter((x) => x.zeichen === zi && x.bis > a.start && x.von < z.ende), von = ab[0]!.von, bis = ab.at(-1)!.bis, tagVon = (ms: number) => { const i = k.tage.findIndex((t) => ms >= t.start && ms < t.ende); return i < 0 ? '' : wt(k.tage[i]!); };
  const richtung = tage.every((t) => t.zunehmend && t.phase?.art !== 'voll') ? 'Zunehmend' : tage.every((t) => !t.zunehmend && t.phase?.art !== 'neu') ? 'Abnehmend' : tage.some((t) => t.phase?.art === 'voll') ? 'Vollmond' : 'Neumond';
  // Bildfeld
  const lh = 96, lb = lh / 0.36, off = Math.max(0, Math.min(lb - B, BLICK[m - 1]! * lb - B / 2)), oben = 210 - lh + 5;
  const mx = nr % 2 ? 67 : 47;
  const links = svg(`<clipPath id="f"><rect width="${B}" height="210"/></clipPath><g clip-path="url(#f)"><image href="${bild(`muster-${s.element}.png`)}" width="297" height="210"/>${SCHLICHT ? `${sterne(nr + 3, 4, 40, B - 8, 164, 48)}${mond(mitte.mittag.phase, B / 2 + (nr % 2 ? 7 : -7), 82, 30)}${figur(zi, B / 2 - (nr % 2 ? 4 : -4), 156, 90)}` : `${sterne(nr + 3, 4, 40, B - 8, 76, 26)}
    ${mond(mitte.mittag.phase, mx, 68, 23)}${figur(zi, B - mx - (nr % 2 ? -1 : 1), 115, 60)}<image href="${bild(`l-${m}.png`)}" x="${-off}" y="${oben}" width="${lb}" height="${lh}"/>`}</g>
    <text x="10" y="28" font-family="G" font-weight="500" font-size="17" fill="#f4ead7">${s.name}</text><text x="10.500" y="35" font-family="A" font-weight="500" font-size="4.400" fill="#f4ead7">${[tagVon(von) && `ab ${tagVon(von)} ${uhr(von)}`, tagVon(bis) && `bis ${tagVon(bis)} ${uhr(bis)}`].filter(Boolean).join(' ')}</text>`);
  // Datum
  const zahlen = a.datum.m === z.datum.m ? (tage.length === 2 ? `${a.datum.t}.<i>/</i>${z.datum.t}.` : `${a.datum.t}.<i>bis</i>${z.datum.t}.`) : `${a.datum.t}.<i>${a.datum.m}.</i><i>${tage.length === 2 ? '/' : 'bis'}</i>${z.datum.t}.<i>${z.datum.m}.</i>`;
  const monat = a.datum.m === z.datum.m ? MONATE[a.datum.m - 1]! : `${MONATE[a.datum.m - 1]} / ${MONATE[z.datum.m - 1]}`;
  const namen = tage.length === 2 ? tage.map((t) => WOCHENTAGE[wochentag(t.datum)]).join(' und ') : `${WOCHENTAGE[wochentag(a.datum)]} bis ${WOCHENTAGE[wochentag(z.datum)]}`;
  const { best, gut, nicht } = sammle(tage);
  const med = (x: Zeile, art: string) => `<li><img src="${bild(`${art}-${x.id}.jpg`)}"><span>${x.name}${x.notiz ? `<em>${x.notiz}</em>` : ''}</span></li>`;
  const block = (t: string, c: string, l: Zeile[], art = 'm') => (l.length ? `<h2 class="${c}">${t}</h2><ul class="med ${c}" style="--n:${l.length}">${l.map((x) => med(x, art)).join('')}</ul>` : '');
  const n = zahl.get(zi) ?? 0; zahl.set(zi, n + 1);
  const fund = FUNDE[s.id][n % 3]!, brauch = brauchVon(tage), frage = tage.map(mondfrage).find(Boolean), regel = BAUERNREGELN[m - 1]![Math.floor((a.datum.t - 1) / 4) % 3];
  const satz = bahn(zi) === 'auf' ? 'Aufsteigend, Erntezeit' : 'Absteigend, Pflanzzeit';
  return `${links}
  <div class="r">
    <header><div class="zahl">${zahlen}</div><div class="kopf"><h1>${monat} ${JAHR}</h1><p>${namen}</p><p class="mond">${richtung === 'Zunehmend' || richtung === 'Abnehmend' ? `${richtung}er Mond` : richtung} ${s.im}. ${satz}</p></div><ul class="ereignis">${ereignisse(tage).map((x) => `<li>${x}</li>`).join('')}</ul></header>
    <p class="stimmung">${s.stimmung}</p>
    <main>${block('Besonders gut', 'best', best)}${block(best.length ? 'Auch gut' : 'Gut', 'gut', gut)}${block('Lieber nicht', 'nicht', nicht, 'x')}</main>
    <footer>
      <div class="f koerper"><img src="${bild(`f-${s.id}.jpg`)}"><p><b>${s.koerper}</b> sind empfindlich</p></div>
      <div class="f"><img src="${bild(`p-${s.element}.jpg`)}"><p><b>${el.tag}</b>${el.beispiele}</p></div>
      ${brauch ? `<div class="f breit brauch"><img src="${bild(`tk-${brauch.id}.jpg`)}"><p><b>${brauch.name}</b><em>${zeitraum(brauch, MONATE)}</em>${brauch.kurz}</p></div>` : `<div class="f breit"><img src="${bild(`a-${fund.bild}.jpg`)}"><p><b>${fund.name}</b>${fund.text}</p></div>`}
      <div class="notiz">${frage ? `<b>${frage.anlass}</b><p>${frage.frage}</p>` : `<p>${regel}</p>`}<i></i><i></i><i></i></div>
    </footer>
  </div>`;
}

/** Passt die Medaillons je Blatt ein: so groß wie möglich, so klein wie nötig. */
const PASSE = `<script>document.fonts.ready.then(()=>{const aus=[];for(const m of document.querySelectorAll('main')){let f=1.5;for(;f>.56;f-=.03){m.style.setProperty('--f',f);m.classList.toggle('gross',f>1.16);if(f<.8)m.parentElement.classList.add('eng');if(m.scrollHeight<=m.clientHeight)break}aus.push(+f.toFixed(2))}document.documentElement.dataset.passt=JSON.stringify(aus)})</script>`;

const CSS = `
.r{position:absolute;left:${B + 7}mm;right:9mm;top:11mm;bottom:8mm;display:flex;flex-direction:column}
header{display:flex;align-items:flex-end;gap:6mm} .zahl{font:500 62pt/.8 G;white-space:nowrap;padding-bottom:1.5mm} .zahl i{font:500 24pt/1 G;font-style:normal;margin:0 1.2mm;color:${ZIEGEL}}
.kopf h1{font-size:24pt} .kopf p{font-size:12pt;margin-top:.6mm} .kopf .mond{font-size:10pt} .ereignis{margin-left:auto;text-align:right;color:${ZIEGEL};font-size:9.5pt;line-height:1.22;max-width:52mm;font-weight:500}
.stimmung{font-size:10.5pt;margin-top:3mm;padding-top:4.2mm;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M0 7L7 1.600L14 7L7 12.400Z' fill='none' stroke='%23b07c22' stroke-width='1.300'/%3E%3C/svg%3E") 0 0/2.4mm 2.4mm repeat-x}
main{flex:1;min-height:0;margin-top:3.4mm;overflow:hidden;--f:1} h2{font-size:calc(9pt + 8pt*var(--f));margin:calc(2.6mm*var(--f)) 0 calc(1.5mm*var(--f))} h2:first-child{margin-top:0} h2.gut,h2.nicht{font-size:calc(8pt + 6pt*var(--f))} h2.nicht{color:${ZIEGEL}}
.med{display:flex;flex-wrap:wrap;gap:calc(1.5mm*var(--f)) 1.6mm} .med em{display:block;font-style:normal;font-weight:450;opacity:.85}
.best li{width:calc(3.4mm + 17.8mm*var(--f));text-align:center;font:550 calc(5.4pt + 3.2pt*var(--f))/1.08 A} .best img{width:calc(18.5mm*var(--f));height:calc(18.5mm*var(--f));display:block;margin:0 auto .6mm} .best em{font-size:calc(5pt + 2.6pt*var(--f))}
.gut li,.nicht li{display:flex;align-items:center;gap:1.5mm;width:39.8mm;font:500 calc(5.2pt + 3pt*var(--f))/1.08 A} .gut img{width:calc(9.4mm*var(--f));height:calc(9.4mm*var(--f));flex:none} .nicht img{width:calc(8.4mm*var(--f));height:calc(8.4mm*var(--f));flex:none} .gut em,.nicht em{font-size:calc(4.8pt + 2.6pt*var(--f))}
.gross .gut li,.gross .nicht li{width:53.8mm}
footer{display:grid;grid-template-columns:21mm 23mm 1fr 41mm;gap:4mm;align-items:end;padding-top:2.6mm;margin-top:2mm}
.f{display:flex;flex-direction:column;align-items:center;gap:1mm;font-size:8pt;line-height:1.12;text-align:center} .f b{display:block;font:550 10.5pt/1.02 G;margin-bottom:.4mm} .koerper b{font:650 8pt/1.12 A;display:inline} .f img{height:29mm;width:auto}
.breit{flex-direction:row;text-align:left;gap:3mm;align-items:center} .breit img{height:auto;width:23mm;max-height:33mm;object-fit:contain} .breit p{font-size:8.6pt;line-height:1.18} .breit b{font-size:14pt} .brauch img{width:31mm} .brauch em{display:block;font-style:normal;font-weight:650} .brauch b{color:${ZIEGEL}}
.eng header .zahl{font-size:50pt} .eng .stimmung{margin-top:2mm} .eng main{margin-top:2.4mm} .eng .f img{height:23mm} .eng .breit img{height:auto;width:19mm} .eng .brauch img{width:27mm} .eng .notiz i{height:5mm} .eng footer{padding-top:1mm} .eng .med{column-gap:1.2mm} .eng .gut li,.eng .nicht li{width:40.3mm}
.notiz b{font:700 8.5pt/1.2 A;color:${ZIEGEL}} .notiz p{font:500 12pt/1.05 G;margin-bottom:2.5mm} .notiz i{display:block;height:6mm;border-bottom:.25mm solid #8b8591}
.titel h1{position:absolute;left:16mm;top:44mm;font-size:74pt;color:#f4ead7;line-height:.86} .titel p{position:absolute;left:17mm;top:128mm;width:92mm;color:#f4ead7;font-size:13pt;line-height:1.35}`;
const titel = `${svg(`<rect width="297" height="210" fill="${BLAU}"/>${SCHLICHT ? `${sterne(9, 4, 4, 289, 202, 110)}${rad(202, 105, 86)}` : `${sterne(9, 4, 4, 289, 170, 90)}${rad(203, 96, 82)}<image href="${bild('l-6.png')}" x="0" y="140" width="297" height="107"/>`}`)}<div class="titel"><h1>Mond&shy;kalender<br>${JAHR}</h1></div>`.replace('Mond&shy;kalender', 'Mond-<br>kalender');
const inhalt = [titel, ...gruppen.map((g, i) => blatt(g, i))];
writeFileSync(`papier/blaetter${SCHLICHT ? '-schlicht' : ''}.html`, seite(`Mondkalender ${JAHR}, ein Blatt je Mondzeichen`, CSS, inhalt).replace('</body>', PASSE + '</body>'));
console.log(inhalt.length, 'Seiten');
