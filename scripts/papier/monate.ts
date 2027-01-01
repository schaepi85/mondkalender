/** Monatskalender: je Monat eine Bildseite und ein Tagesblatt, dahinter Übersichten. Beidseitig gedruckt und oben gebunden liegt das Bild über seinem Monat. */
import { writeFileSync } from 'node:fs';
import { BESONDERE, besondersAm, heisst, zeitraum } from '../../shared/besondere.ts';
import { JAHR, deklination, jahreszeiten, mondstand } from '../../shared/himmel.ts';
import { kalender, mittagswechsel, monatsTage, tagesrat, tagesstufe, type Tag } from '../../shared/kalender.ts';
import { BEREICHE, TAETIGKEITEN, type Bereich } from '../../shared/regeln.ts';
import { VOLLMONDE } from '../../shared/mondnamen.ts';
import { BAUERNREGELN } from '../../shared/texte.ts';
import { ELEMENTE, ZEICHEN, type Element } from '../../shared/zeichen.ts';
import { MONATE, TAG, WOCHENTAGE, WT, uhr, wochentag, zuDatum } from '../../shared/zeit.ts';
import { BLAU, ZIEGEL, bild, figur, grund, mond, mondnummer, rad, seite, sterne, svg } from './gemeinsam.ts';

const k = kalender(), ZEITEN = jahreszeiten(JAHR), GOLD = '#e0aa45', HELL = '#f4ead7';
const NAME = { neu: 'Neumond', erstes: 'Erstes Viertel', voll: 'Vollmond', letztes: 'Letztes Viertel' };
/** Stück Elementfarbe mit Muster */
const feld = (e: Element, x: number, y: number, b: number, h: number, z = 1) => (b <= 0 ? '' : `<svg x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${b.toFixed(2)}" height="${h}" viewBox="0 0 ${(b / z).toFixed(2)} ${h / z}"><image href="${bild(`muster-${e}.png`)}" width="297" height="210"/></svg>`);

// ---------- Bildseite
function bildseite(m: number): string {
  const tage = monatsTage(m), v = k.phasen.find((p) => p.art === 'voll' && p.ms >= tage[0]!.start && p.ms < tage.at(-1)!.ende)!, zi = mondstand(v.ms).zeichen;
  const mx = 186, my = 74, r = 37, mm = 62, x = (ms: number) => mx + ((ms - v.ms) / TAG) * mm; // Millimeter je Tag
  const felder: { z: number; a: number; b: number }[] = [];
  for (const a of k.abschnitte) { const l = felder.at(-1); if (l?.z === a.zeichen) l.b = x(a.bis); else felder.push({ z: a.zeichen, a: x(a.von), b: x(a.bis) }); }
  const da = felder.filter((f) => f.b > 0 && f.a < 297).map((f) => ({ ...f, a: Math.max(0, f.a), b: Math.min(297, f.b) }));
  const g = 74, bilder = da.map((f) => {
    if (f.z !== zi) return f.b - f.a > 46 ? figur(f.z, f.a < 1 ? Math.min((f.a + f.b) / 2, f.b - g * 0.42) : (f.a + f.b) / 2, 92, g) : '';
    const links = mx - r - f.a, rechts = f.b - mx - r; return figur(f.z, links > rechts ? Math.max(f.a + g * 0.42, mx - r - g * 0.36) : Math.min(f.b - g * 0.42, mx + r + g * 0.36), 92, g);
  });
  const d = zuDatum(v.ms);
  return `${svg(`${da.map((f) => feld(ZEICHEN[f.z]!.element, f.a, 0, f.b - f.a + 0.2, 160)).join('')}${sterne(m * 7, 4, 6, 289, 92, 70)}${bilder.join('')}${mond(180, mx, my, r)}<image href="${bild(`l-${m}.png`)}" x="0" y="${210 - 106.5}" width="297" height="107"/>`)}
  <div class="bildtext"><h1>${MONATE[m - 1]}</h1><p>${VOLLMONDE[m - 1]!.name}, der Vollmond am ${d.t}. ${MONATE[d.m - 1]} um ${uhr(v.ms)} ${ZEICHEN[zi]!.im}</p></div>`;
}

// ---------- Tagesblatt
const KURZ: Record<string, string> = {
  'fenster-putzen': 'Fenster', 'waesche-waschen': 'Wäsche', hausputz: 'Hausputz', lueften: 'Lüften', malen: 'Malen', ausmisten: 'Ausmisten', umraeumen: 'Umräumen', backen: 'Backen', einkochen: 'Einkochen', einmotten: 'Einmotten', schuhe: 'Schuhe', schimmel: 'Schimmel',
  'haare-schneiden': 'Haarschnitt', 'haare-faerben': 'Haarfarbe', dauerwelle: 'Dauerwelle', nagelpflege: 'Nägel', 'eingewachsene-naegel': 'Eingew. Nägel', gesichtspflege: 'Maske', hautreinigung: 'Peeling', warzen: 'Warzen', zahnarzt: 'Zähne', eingriffe: 'Eingriffe', 'leicht-essen': 'Leicht essen',
  giessen: 'Gießen', duengen: 'Düngen', wurzelgemuese: 'Wurzelgemüse', blattgemuese: 'Salat', blumen: 'Blumen', fruchtgemuese: 'Tomaten', umtopfen: 'Umtopfen', jaeten: 'Jäten', ernten: 'Ernten', schneiden: 'Baumschnitt', schaedlinge: 'Schädlinge', rasen: 'Rasen', kraeuter: 'Kräuter',
};
const CB = 279 / 7;
function zelle(t: Tag): string {
  const r = tagesrat(t), zeit = (x: (typeof r)[number]) => x.teil ?? '';
  /** Erst was den ganzen Tag gilt, dann „vormittags“, dann „nachmittags“ */
  const gruppen = (l: typeof r) => { const g = new Map<string, typeof r>(); for (const x of l) g.set(zeit(x), [...(g.get(zeit(x)) ?? []), x]); const rang = (z: string) => ['', 'vormittags', 'nachmittags'].indexOf(z); return [...g].sort((a, b) => rang(a[0]) - rang(b[0])); };
  const best = gruppen(r.filter((x) => x.stufe === 2)).map(([z, l]) => `<ul>${z ? `<li class="um">${z}</li>` : ''}${l.map((x) => `<li><img src="${bild(`m-${x.t.id}.jpg`)}"><span>${KURZ[x.t.id]}</span></li>`).join('')}</ul>`).join('');
  const nicht = gruppen(r.filter((x) => x.stufe === -1)).map(([z, l]) => `${z ? `${z} ` : ''}${[...new Set(l.map((x) => (x.t.id === 'lueften' ? 'langes Lüften' : KURZ[x.t.id])))].join(', ')}`);
  const w: string[] = []; if (t.feiertag) w.push(t.feiertag);
  for (const b of besondersAm(t.datum)) { const n = heisst(b, t.datum), erster = b.von.t === t.datum.t && b.von.m === t.datum.m; if (b.feiertag !== t.feiertag && (n || erster)) w.push(n && (b.id === 'eisheilige' || b.id === 'karwoche') ? n : b.name); }
  if (t.phase && t.phase.art !== 'erstes' && t.phase.art !== 'letztes') w.push(NAME[t.phase.art]);
  const z = ZEITEN.find((x) => x.ms >= t.start && x.ms < t.ende); if (z) w.push(z.name.split(',')[0]!);
  if (t.iso === '2027-08-02') w.push('Sonnenfinsternis'); if (t.iso === '2027-03-28') w.push('Uhr vor'); if (t.iso === '2027-10-31') w.push('Uhr zurück');
  // Ein Zeichen je Tag. Nur wenn der Mond mitten am Tag wechselt, steht „nachmittags“ dabei
  const gestern = k.tage[k.index.get(t.iso)! - 1], halb = mittagswechsel(t), alt = gestern && (mittagswechsel(gestern)?.zeichen ?? gestern.zeichen), erster = t.datum.t === 1 || wochentag(t.datum) === 0;
  const morgens = halb ? t.lagen[0]!.abschnitt.zeichen : t.zeichen;
  const zeichen = [...(erster || morgens !== alt ? [ZEICHEN[morgens]!.name] : []), ...(halb ? [`nachmittags ${ZEICHEN[halb.zeichen]!.name}`] : [])].join(', ');
  return `<div class="z${wochentag(t.datum) === 6 ? ' so' : ''}"><b class="nr">${t.datum.t}</b><div class="in"><div class="passt">${zeichen ? `<p class="zeichen">${zeichen}</p>` : ''}${w.length ? `<p class="fest">${w.join(', ')}</p>` : ''}${best}${nicht.length ? `<p class="nein"><b>Nicht</b> ${nicht.join('; ')}</p>` : ''}</div></div></div>`;
}
function tagesblatt(m: number): string {
  const tage = monatsTage(m), vor = wochentag(tage[0]!.datum), n = Math.ceil((vor + tage.length) / 7), BH = n > 5 ? 8.4 : 11, md = BH - 2.2, zellen = tage.map(zelle);
  // Volle Wochen bekommen mehr Höhe als leere
  const voll = Array.from({ length: n }, (_, w) => 45 + Math.max(...zellen.map((z, i) => (Math.floor((i + vor) / 7) === w ? z.replace(/<img[^>]*>/g, '   ').replace(/<[^>]*>/g, '').length : 0))));
  const hoch = voll.map((v) => BH + ((166 - n * BH) * v) / voll.reduce((a, b) => a + b, 0)), oben = (w: number) => hoch.slice(0, w).reduce((a, b) => a + b, 0);
  const band = (w: number) => {
    const teil = tage.map((t, i) => ({ t, s: i + vor })).filter((x) => Math.floor(x.s / 7) === w); let aus = '', linie = '';
    for (const { t, s } of teil) { const x0 = (s % 7) * CB, dauer = t.ende - t.start; for (const a of t.abschnitte) aus += feld(ZEICHEN[a.zeichen]!.element, x0 + ((a.von - t.start) / dauer) * CB, 0, ((a.bis - a.von) / dauer) * CB + 0.1, BH, 0.62); }
    teil.forEach(({ t, s }, i) => { for (let j = 0; j <= 8; j++) linie += `${i || j ? 'L' : 'M'}${(((s % 7) + j / 8) * CB).toFixed(2)} ${(BH / 2 - (deklination(t.start + (j / 8) * (t.ende - t.start)) / 29) * 1.1).toFixed(2)}`; });
    const monde = teil.map(({ t, s }) => { const y = BH / 2 - (t.mittag.deklination / 29) * 1.1; return `<image href="${bild(`k-mond-${mondnummer(t.mittag.phase)}.png`)}" x="${((s % 7) + 0.5) * CB - md / 2}" y="${y - md / 2}" width="${md}" height="${md}"/>`; }).join('');
    return `<svg class="band" style="top:${oben(w).toFixed(2)}mm" width="279mm" height="${BH}mm" viewBox="0 0 279 ${BH}">${aus}<path d="${linie}" fill="none" stroke="${GOLD}" stroke-width=".35"/>${monde}</svg>`;
  };
  const leer = `<div class="leer"></div>`, rest = n * 7 - vor - tage.length;
  const p = k.phasen.filter((x) => x.ms >= tage[0]!.start && x.ms < tage.at(-1)!.ende), g = { neu: 0, erstes: 15, voll: 30, letztes: 45 };
  return `<div class="blatt"><header><h1>${MONATE[m - 1]} <span>${JAHR}</span></h1><ul>${p.map((x) => { const d = zuDatum(x.ms); return `<li><img src="${bild(`k-mond-${g[x.art]}.png`)}"><span><b>${NAME[x.art]}</b>${WT[wochentag(d)]} ${d.t}.${d.m}. ${uhr(x.ms)}</span></li>`; }).join('')}</ul><blockquote>${p.length > 4 ? [...BAUERNREGELN[m - 1]!].sort((a, b) => a.length - b.length)[0] : BAUERNREGELN[m - 1]![m % 3]}</blockquote></header>
  <div class="wt">${WOCHENTAGE.map((x) => `<b>${x}</b>`).join('')}</div><div class="gitter" style="--bh:${BH}mm">${Array.from({ length: n }, (_, w) => band(w)).join('')}<div class="zellen" style="--reihen:${hoch.map((h) => `${h.toFixed(2)}mm`).join(' ')}">${leer.repeat(vor)}${zellen.join('')}${leer.repeat(rest)}</div></div></div>`;
}

// ---------- Übersichten
function jahr(): string {
  const x0 = 36, zb = (288 - x0) / 31, h = 14.2; let s = '';
  for (let m = 1; m <= 12; m++) {
    const y = 30 + (m - 1) * h; s += `<text x="9" y="${y + 8}" font-family="G" font-weight="550" font-size="6" fill="#1f1b2c">${MONATE[m - 1]}</text>`;
    monatsTage(m).forEach((t, i) => {
      const x = x0 + i * zb, d = t.ende - t.start; for (const a of t.abschnitte) s += feld(ZEICHEN[a.zeichen]!.element, x + ((a.von - t.start) / d) * zb, y, ((a.bis - a.von) / d) * zb + 0.05, h - 1.4, 0.4);
      const so = wochentag(t.datum) === 6; s += `<image href="${bild(`k-mond-${mondnummer(t.mittag.phase)}.png`)}" x="${x + zb / 2 - 3.3}" y="${y + 0.7}" width="6.600" height="6.600"/><text x="${x + zb / 2}" y="${y + 11.2}" text-anchor="middle" font-family="A" font-weight="${so ? 850 : 550}" font-size="3" fill="${HELL}">${WT[wochentag(t.datum)]} ${t.datum.t}</text>`;
    });
  }
  return `${svg(s)}<div class="kopfzeile"><h1>Das Jahr ${JAHR}</h1><p>${(['feuer', 'erde', 'luft', 'wasser'] as Element[]).map((e) => `<i style="background:${grund(e)}"></i>${ELEMENTE[e].name}, ${ELEMENTE[e].tag}`).join('')}</p></div>`;
}
const spannen = (l: number[]) => { const a: string[] = []; for (let i = 0; i < l.length; i++) { let j = i; while (l[j + 1] === l[j]! + 1) j++; a.push(j - i > 1 ? `${l[i]}–${l[j]}` : l.slice(i, j + 1).join(', ')); i = j; } return a.join(', '); };
function guteTage(b: Bereich): string {
  const alle = TAETIGKEITEN.filter((t) => t.bereich === b);
  const zeilen = alle.map((t) => { const hoch = k.tage.some((x) => tagesstufe(x, t) === 2) ? 2 : 1; return `<tr><th><img src="${bild(`m-${t.id}.jpg`)}"><span>${t.name}</span></th>${Array.from({ length: 12 }, (_, i) => `<td>${spannen(monatsTage(i + 1).filter((x) => tagesstufe(x, t) === hoch).map((x) => x.datum.t))}</td>`).join('')}</tr>`; });
  return `<div class="blatt tafel"><header><h1>Gute Tage: ${BEREICHE[b]}</h1><p>Die jeweils besten Tage. Passt ein Tag nur vormittags oder nachmittags, steht das im Monatsblatt.</p></header><table style="--n:${alle.length}"><thead><tr><th></th>${MONATE.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${zeilen.join('')}</tbody></table></div>`;
}
const braeuche = (l: typeof BESONDERE) => `<div class="blatt"><header><h1>Besondere Tage</h1></header><ul class="brauch">${l.map((b) => `<li><img src="${bild(`tk-${b.id}.jpg`)}"><h2>${b.name}</h2><b>${zeitraum(b, MONATE)}</b><p>${b.kurz}${b.tun.length ? ` <i>Das gehört dazu:</i> ${b.tun.join('. ')}.` : ''}${b.lassen.length ? ` <i>Das lässt man:</i> ${b.lassen.join('. ')}.` : ''}</p></li>`).join('')}</ul></div>`;
const kunde = () => `<div class="kunde">${(['feuer', 'erde', 'luft', 'wasser'] as Element[]).map((e) => { const el = ELEMENTE[e]; return `<section style="background-image:url(${bild(`muster-${e}.png`)})"><h2>${el.name}</h2><p>${el.tag} und ${el.qualitaet}. Gut für ${el.beispiele}.</p>${ZEICHEN.filter((z) => z.element === e).map((z) => `<figure><img src="${bild(`z-${z.id}.png`)}"><figcaption><b>${z.name}</b>${z.koerper}</figcaption></figure>`).join('')}</section>`; }).join('')}
  <footer><p><b>So liest du die Monatsblätter.</b> Der farbige Streifen zeigt das Element des Zeichens, in dem der Mond steht. Die Goldlinie ist seine Höhe am Himmel: Steigt sie, ist Erntezeit, sinkt sie, ist Pflanzzeit. Die Medaillons sind das, was an diesem Tag besonders gut passt.</p><p>Himmelsdaten berechnet für Mitteleuropa, alle Zeiten in Ortszeit. Die Ratschläge sind Überlieferung und wissenschaftlich nicht belegt, für die Gesundheit sind sie kein Maßstab.</p></footer></div>`;

const CSS = `
.bildtext{position:absolute;left:13mm;top:15mm;color:${HELL}} .bildtext h1{font-size:92pt;line-height:.8} .bildtext p{font-size:13pt;margin-top:7mm;font-weight:500}
.titel h1{position:absolute;left:16mm;top:44mm;font-size:74pt;color:${HELL};line-height:.86}
.blatt{position:absolute;inset:10mm 9mm 8mm;display:flex;flex-direction:column} .blatt>header{display:flex;align-items:center;gap:9mm;height:14mm;margin-bottom:2mm;flex:none} .blatt h1{font-size:44pt;white-space:nowrap} .blatt h1 span{color:${ZIEGEL}}
.blatt>header ul{display:flex;gap:6mm} .blatt>header li{display:flex;align-items:center;gap:1.6mm;font-size:8.4pt;line-height:1.15;white-space:nowrap} .blatt>header li img{width:8.5mm} .blatt>header li b{display:block;font-weight:700} blockquote{margin-left:auto;font:500 12.5pt/1.02 G;text-align:right;max-width:52mm}
.wt{display:grid;grid-template-columns:repeat(7,1fr);height:6mm;align-items:end;padding-bottom:1mm;flex:none} .wt b{font:550 12pt/1 G;padding-left:1mm}
.gitter{position:relative;flex:1} .band{position:absolute;left:0} .zellen{position:absolute;inset:0;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:var(--reihen)}
.z{position:relative;border-right:.2mm solid #cfc7bd;overflow:hidden} .z:nth-child(7n){border-right:0} .so{background:linear-gradient(transparent var(--bh),#fbeee8 0)} .z .nr{position:absolute;left:1.6mm;top:0;height:var(--bh);display:flex;align-items:center;font:550 19pt/1 G;color:${HELL}}
.in{position:absolute;inset:calc(var(--bh) + .7mm) 1mm .6mm 1.2mm;overflow:hidden;--f:1} .zeichen{font:700 calc(4.4pt + 2.8pt*var(--f))/1.12 A} .fest{font:700 calc(4.4pt + 2.8pt*var(--f))/1.12 A;color:${ZIEGEL}}
.z ul{display:flex;flex-wrap:wrap;align-items:center;gap:calc(.45mm*var(--f)) 1.3mm;margin:calc(.5mm*var(--f)) 0} .z li{display:flex;align-items:center;gap:.8mm;font:550 calc(4.2pt + 2.9pt*var(--f))/1 A} .z li img{width:calc(5.2mm*var(--f));height:calc(5.2mm*var(--f));flex:none} .z li.um{font-weight:750;white-space:nowrap}
.nein{font:450 calc(4.2pt + 2.2pt*var(--f))/1.08 A;color:#5b5566} .nein b{color:${ZIEGEL};font-weight:700}
.dicht ul{display:block;margin:0;font:600 calc(4.4pt + 2.4pt*var(--f))/1.13 A} .dicht li{display:inline;font:inherit} .dicht li img{display:none} .dicht li:not(.um):not(:last-child)::after{content:', '} .dicht li.um{font-weight:800} .dicht li.um::after{content:' '} .dicht .nein{font-size:calc(4.4pt + 2.1pt*var(--f));margin-top:.4mm} .dicht .zeichen,.dicht .fest{display:inline-block;margin-right:1.2mm;vertical-align:top}
.kopfzeile{position:absolute;left:9mm;right:9mm;top:10mm;display:flex;align-items:baseline;justify-content:space-between} .kopfzeile h1{font-size:40pt} .kopfzeile p{font-size:10.5pt} .kopfzeile i{display:inline-block;width:6mm;height:3.4mm;margin:0 1.6mm 0 5mm}
.tafel>header p{font-size:10.5pt} table{border-collapse:collapse;width:100%;flex:1;margin-top:1mm} .tafel td,.tafel th{vertical-align:middle;padding:.4mm 1mm;border-top:.2mm solid #cfc7bd;text-align:left} thead th{border:0;font:550 11pt/1 G;padding-bottom:1mm} tbody th{width:47mm;font:600 9pt/1.08 A} tbody th img{width:10.4mm;height:10.4mm;vertical-align:middle;margin-right:1.6mm} tbody th span{display:inline-block;width:31mm;vertical-align:middle} td{font:480 8.2pt/1.14 A;width:19.3mm} tbody td:nth-child(odd){background:#fbf5e9}
.brauch{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm 7mm;flex:1;margin-top:2mm} .brauch img{width:100%;height:42mm;object-fit:cover;object-position:center 60%;display:block} .brauch h2{font-size:17pt;margin-top:1.8mm} .brauch b{font-size:9pt} .brauch p{font-size:8.7pt;line-height:1.2;margin-top:.6mm} .brauch i{font-style:normal;font-weight:700;color:${ZIEGEL}}
.kunde{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:1fr 32mm} .kunde section{background-size:297mm 210mm;color:${HELL};padding:12mm 8mm 4mm 9mm} .kunde h2{font-size:36pt} .kunde section p{font-size:10pt;margin-top:1.5mm;min-height:13mm} .kunde figure{display:flex;align-items:center;gap:2mm;height:43mm} .kunde figure img{width:31mm;margin-left:-2mm} .kunde figcaption{font-size:9.2pt;line-height:1.15} .kunde figcaption b{display:block;font:550 16pt/1 G;margin-bottom:.8mm} .kunde footer{grid-column:1/5;padding:5mm 9mm;display:grid;grid-template-columns:3fr 2fr;gap:9mm;font-size:9.6pt;line-height:1.25}`;
/** Verkleinert den Inhalt einer Tageszelle nur, wenn er sonst nicht passt. */
const PASSE = `<script>document.fonts.ready.then(()=>{
const passe=m=>{const p=m.firstElementChild;let f=1.12,ok=false;m.classList.remove('dicht');const passt=()=>(m.style.setProperty('--f',f),p.offsetHeight<=m.clientHeight&&p.scrollWidth<=m.clientWidth);
for(;f>.78&&!(ok=passt());f-=.04);if(!ok){m.classList.add('dicht');for(f=1.12;f>.4&&!passt();f-=.04);}return ok?f+1:f};
const aus=[];for(const g of document.querySelectorAll('.gitter')){const z=g.querySelector('.zellen'),h=z.style.getPropertyValue('--reihen').split(' ').map(parseFloat),b=[...g.querySelectorAll('.band')],reihe=w=>[...z.children].slice(w*7,w*7+7).map(c=>c.querySelector('.in')).filter(Boolean);
const setze=()=>{z.style.setProperty('--reihen',h.map(x=>x+'mm').join(' '));let o=0;b.forEach((x,i)=>{x.style.top=o+'mm';o+=h[i]})};let werte=h.map((_,w)=>reihe(w).map(passe));
for(let i=0;i<40;i++){const e=werte.map(r=>Math.min(...r)),arm=e.indexOf(Math.min(...e)),reich=e.indexOf(Math.max(...e));if(e[arm]>.92||e[reich]-e[arm]<.1)break;h[arm]+=.6;h[reich]-=.6;setze();for(const w of [arm,reich])werte[w]=reihe(w).map(passe)}aus.push(...werte.flat().map(x=>+x.toFixed(2)))}
document.documentElement.dataset.passt=JSON.stringify(aus)})</script>`;
const titel = `${svg(`<rect width="297" height="210" fill="${BLAU}"/>${sterne(9, 4, 4, 289, 170, 90)}${rad(203, 96, 82)}<image href="${bild('l-6.png')}" x="0" y="140" width="297" height="107"/>`)}<div class="titel"><h1>Mond-<br>kalender<br>${JAHR}</h1></div>`;
const inhalt = [titel, ...Array.from({ length: 12 }, (_, i) => [bildseite(i + 1), tagesblatt(i + 1)]).flat(), jahr(), ...(['haus', 'koerper', 'garten'] as Bereich[]).map(guteTage), braeuche(BESONDERE.slice(0, 6)), braeuche(BESONDERE.slice(6)), kunde()];
writeFileSync('papier/monate.html', seite(`Mondkalender ${JAHR}, Monatskalender`, CSS, inhalt).replace('</body>', PASSE + '</body>'));
console.log(inhalt.length, 'Seiten');
