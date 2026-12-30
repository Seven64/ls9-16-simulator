/* Aufbau: Geräte, Kabel, Strom, Raum. Rechnet, was über die Kabel läuft. Kein DOM. */
'use strict';
/* Steckertypen: [Name, Farbe] */
const STECKER = { xlr: 'XLR', combo: 'XLR/Klinke-Kombi', trs: 'Klinke 6,3 mm', mini: 'Miniklinke 3,5 mm', rca: 'Cinch', spk: 'Speakon', dig: 'Digital Cinch (S/PDIF)', phones: 'Kopfhörer 6,3 mm', schuko: 'Schuko', iec: 'Kaltgerät', cee: 'CEE 32 A' };
/* Kabel je Paar Ausgang>Eingang: [Kabelname, Farbe] */
const KABEL = {
  'xlr>xlr': ['XLR-Kabel', '#6fb1ff'], 'xlr>combo': ['XLR-Kabel', '#6fb1ff'], 'xlr>rca': ['Adapterkabel XLR auf Cinch', '#c79bff'], 'trs>xlr': ['Kabel Klinke 6,3 mm auf XLR', '#7fe0d0'], 'trs>combo': ['Klinkenkabel 6,3 mm symmetrisch', '#7fe0d0'], 'trs>rca': ['Kabel Klinke 6,3 mm auf Cinch', '#c79bff'],
  'mini>xlr': ['Y-Kabel Miniklinke auf 2× XLR', '#ff9fd0'], 'mini>combo': ['Y-Kabel Miniklinke auf 2× Klinke', '#ff9fd0'], 'mini>rca': ['Y-Kabel Miniklinke auf 2× Cinch', '#ff9fd0'], 'rca>rca': ['Cinchkabel', '#c79bff'], 'rca>xlr': ['Kabel Cinch auf XLR', '#c79bff'], 'rca>combo': ['Kabel Cinch auf Klinke 6,3 mm', '#c79bff'],
  'spk>spk': ['Lautsprecherkabel Speakon 2×1,5 mm²', '#ff9a4a'], 'dig>dig': ['Digitalkabel Cinch 75 Ω', '#b8f05a'], 'phones>phones': ['Kopfhörerkabel', '#ddd'], 'schuko>iec': ['Kaltgerätekabel', '#e8c33a'], 'schuko>schuko': ['Schuko-Stecker', '#e8c33a'], 'cee>cee': ['CEE-Kabel 32 A', '#ff5a5a']
};
const istStrom = t => /^(schuko|iec|cee)$/.test(t), LAENGEN = [0.5, 1, 1.5, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 50];
const AUFBAU = { g: [], k: [], nr: 1, raum: { b: 10, t: 12, hx: 5, hy: 8 }, haus: {}, log: [], name: '' };
/* Buchsenreihe: rh(ids, typ, richtung, x, y, abstand, namen) */
const rh = (ids, t, d, x, y, dx, namen) => ids.map((id, i) => ({ id, t, d, x: x + i * dx, y, n: namen ? namen[i] : id }));
const KLANG = [['stimme', 'Gesang'], ['gitarre', 'Gitarre'], ['keys', 'Keyboard'], ['bass', 'Bass'], ['kick', 'Bassdrum'], ['snare', 'Snare'], ['track1', 'Musik: Opening'], ['track2', 'Musik: Pop Track'], ['track3', 'Musik: Einlass'], ['pink', 'Rosa Rauschen'], ['still', 'kein Ton']];
/* Geräteliste. w: Leistung in Watt, q: Tonquellen [Buchsen je Kanal], pegel in dBu (Spitze), pa: dBu bei 1 Pa für Mikrofone */
const GT = {
  pult: { n: 'Yamaha LS9-16', g: 'Pult', b: 640, h: 230, w: 95, netz: 'AC', schalter: 1, j: [...rh(folge(8, i => 'IN' + i), 'xlr', 'in', 40, 74, 46), ...rh(folge(8, i => 'IN' + (i + 8)), 'xlr', 'in', 40, 128, 46), ...rh(folge(4, i => 'OMNI' + i), 'xlr', 'out', 438, 74, 46), ...rh(folge(4, i => 'OMNI' + (i + 4)), 'xlr', 'out', 438, 128, 46), ...rh(['2TRIN', '2TROUT'], 'dig', 'in', 40, 190, 62, ['2TR IN', '2TR OUT']).map((x, i) => i ? { ...x, d: 'out' } : x), { id: 'PH', t: 'phones', d: 'out', x: 176, y: 190, n: 'PHONES' }, { id: 'AC', t: 'iec', d: 'in', x: 588, y: 190, n: 'AC IN' }] },
  dave: { n: 'DAVE 8 XS Subwoofer', g: 'Lautsprecher', b: 330, h: 300, w: 180, netz: 'AC', schalter: 1, laut: 1, regler: { main: ['MAIN LEVEL', .5], sub: ['SUB LEVEL', .5] }, phase: 1, j: [...rh(['L', 'R'], 'combo', 'in', 46, 80, 74, ['INPUT L', 'INPUT R']), ...rh(['CL', 'CR'], 'rca', 'in', 46, 142, 74, ['CINCH L', 'CINCH R']), ...rh(['SL', 'SR'], 'spk', 'out', 216, 80, 70, ['OUT LEFT', 'OUT RIGHT']), { id: 'AC', t: 'iec', d: 'in', x: 284, y: 256, n: 'NETZ' }] },
  sat: { n: 'DAVE 8 XS Satellit', g: 'Lautsprecher', b: 130, h: 200, laut: 1, j: [{ id: 'IN', t: 'spk', d: 'in', x: 65, y: 160, n: 'INPUT' }] },
  monitor: { n: 'Aktiver Monitor', g: 'Lautsprecher', b: 180, h: 160, w: 80, netz: 'AC', schalter: 1, laut: 1, regler: { main: ['LEVEL', .5] }, j: [{ id: 'IN', t: 'combo', d: 'in', x: 46, y: 116, n: 'INPUT' }, { id: 'AC', t: 'iec', d: 'in', x: 136, y: 116, n: 'NETZ' }] },
  asub: { n: 'Zusätzlicher aktiver Sub', g: 'Lautsprecher', b: 210, h: 190, w: 200, netz: 'AC', schalter: 1, laut: 1, regler: { main: ['LEVEL', .5] }, phase: 1, j: [{ id: 'IN', t: 'combo', d: 'in', x: 46, y: 146, n: 'INPUT' }, { id: 'AC', t: 'iec', d: 'in', x: 166, y: 146, n: 'NETZ' }] },
  mikdyn: { n: 'Dynamisches Mikrofon', g: 'Quellen', b: 130, h: 120, q: [['OUT']], pegel: -42, pa: -52, mik: 1, kl: 'stimme', j: [{ id: 'OUT', t: 'xlr', d: 'out', x: 65, y: 90, n: 'XLR' }] },
  mikkon: { n: 'Kondensatormikrofon', g: 'Quellen', b: 130, h: 120, q: [['OUT']], pegel: -28, pa: -38, mik: 1, v48: 1, kl: 'stimme', j: [{ id: 'OUT', t: 'xlr', d: 'out', x: 65, y: 90, n: 'XLR' }] },
  di: { n: 'Gitarre mit DI-Box', g: 'Quellen', b: 150, h: 120, q: [['OUT']], pegel: -30, kl: 'gitarre', j: [{ id: 'OUT', t: 'xlr', d: 'out', x: 75, y: 90, n: 'DI OUT' }] },
  keys: { n: 'Keyboard', g: 'Quellen', b: 250, h: 130, w: 20, netz: 'AC', q: [['L'], ['R']], pegel: -4, kl: 'keys', regler: { main: ['VOLUME', .8] }, j: [...rh(['L', 'R'], 'trs', 'out', 50, 96, 62, ['OUT L', 'OUT R']), { id: 'AC', t: 'iec', d: 'in', x: 206, y: 96, n: 'NETZ' }] },
  laptop: { n: 'Laptop / Handy', g: 'Quellen', b: 210, h: 140, q: [['L'], ['R']], pegel: -6, kl: 'track2', regler: { main: ['LAUTSTÄRKE', .9] }, j: rh(['L', 'R'], 'mini', 'out', 68, 106, 74, ['3,5 mm L', '3,5 mm R']) },
  live: { n: 'Dein Rechner: Live-Eingang', g: 'Quellen', b: 420, h: 170, q: folge(8, i => [String(i)]), pegel: 4, live: 1, regler: { main: ['TRIM', .75] }, j: rh(folge(8, i => String(i)), 'trs', 'out', 38, 134, 49, folge(8, i => 'CH ' + i)) },
  dj: { n: 'DJ-Mixer', g: 'Quellen', b: 250, h: 160, w: 30, netz: 'AC', schalter: 1, q: [['L'], ['R']], pegel: 8, kl: 'track1', regler: { main: ['MASTER', .7] }, j: [...rh(['L', 'R'], 'xlr', 'out', 50, 122, 62, ['MASTER L', 'MASTER R']), { id: 'AC', t: 'iec', d: 'in', x: 206, y: 122, n: 'NETZ' }] },
  cd: { n: 'CD-/Medienspieler', g: 'Quellen', b: 270, h: 130, w: 15, netz: 'AC', schalter: 1, q: [['L'], ['R']], pegel: 0, kl: 'track3', j: [...rh(['L', 'R'], 'rca', 'out', 44, 96, 56, ['LINE L', 'LINE R']), { id: 'D', t: 'dig', d: 'out', x: 160, y: 96, n: 'DIGITAL' }, { id: 'AC', t: 'iec', d: 'in', x: 228, y: 96, n: 'NETZ' }] },
  box: { n: 'Stagebox 8 Kanäle', g: 'Zubehör', b: 420, h: 170, j: [...rh(folge(8, i => 'I' + i), 'xlr', 'in', 38, 66, 49, folge(8, i => 'Bühne ' + i)), ...rh(folge(8, i => 'O' + i), 'xlr', 'out', 38, 128, 49, folge(8, i => 'Pult ' + i))] },
  kopf: { n: 'Kopfhörer', g: 'Zubehör', b: 130, h: 120, j: [{ id: 'IN', t: 'phones', d: 'in', x: 65, y: 90, n: 'STECKER' }] },
  dose: { n: 'Steckdose Wand', g: 'Strom', b: 170, h: 120, haus: 1, j: rh(['1', '2'], 'schuko', 'out', 50, 76, 70, ['', '']) },
  ceedose: { n: 'CEE-Dose 32 A', g: 'Strom', b: 150, h: 120, j: [{ id: '1', t: 'cee', d: 'out', x: 75, y: 76, n: '400 V' }] },
  vert: { n: 'Stromverteiler', g: 'Strom', b: 420, h: 230, netz: 'E', vert: 1, j: [{ id: 'E', t: 'cee', d: 'in', x: 44, y: 184, n: 'CEE 32 A' }, ...rh(folge(6, String), 'schuko', 'out', 114, 184, 54, ['F1 L1', 'F2 L1', 'F3 L2', 'F4 L2', 'F5 L3', 'F6 L3'])] },
  leiste: { n: 'Steckdosenleiste', g: 'Strom', b: 360, h: 110, netz: 'E', schalter: 1, j: [{ id: 'E', t: 'schuko', d: 'in', x: 36, y: 70, n: 'STECKER' }, ...rh(folge(5, String), 'schuko', 'out', 114, 70, 52, ['', '', '', '', ''])] },
  trommel: { n: 'Kabeltrommel 25 m', g: 'Strom', b: 270, h: 160, netz: 'E', j: [{ id: 'E', t: 'schuko', d: 'in', x: 36, y: 118, n: 'STECKER' }, ...rh(folge(3, String), 'schuko', 'out', 114, 118, 56, ['', '', ''])] },
  licht: { n: 'LED-Lichtset', g: 'Strom', b: 150, h: 120, w: 200, netz: 'AC', schalter: 1, j: [{ id: 'AC', t: 'schuko', d: 'in', x: 75, y: 88, n: 'STECKER' }] },
  nebel: { n: 'Nebelmaschine', g: 'Strom', b: 150, h: 120, w: 1000, netz: 'AC', schalter: 1, j: [{ id: 'AC', t: 'schuko', d: 'in', x: 75, y: 88, n: 'STECKER' }] },
  heiz: { n: 'Heizlüfter', g: 'Strom', b: 150, h: 120, w: 2000, netz: 'AC', schalter: 1, j: [{ id: 'AC', t: 'schuko', d: 'in', x: 75, y: 88, n: 'STECKER' }] }
};
const G = id => AUFBAU.g.find(g => g.id === id), buchse = ref => { const [i, ...r] = ref.split('.'), g = G(i); return g && GT[g.typ].j.find(j => j.id === r.join('.')); };
const kabelAn = ref => AUFBAU.k.find(k => k.a === ref || k.b === ref), pultG = () => AUFBAU.g.find(g => g.typ === 'pult');
function geraetNeu(typ, x, y, o = {}) {
  const t = GT[typ], g = { id: 'g' + AUFBAU.nr++, typ, x, y, n: o.n || t.n, rx: o.rx ?? 5, ry: o.ry ?? 6, an: o.an ?? false }; if (t.regler) { g.r = {}; Object.keys(t.regler).forEach(r => g.r[r] = t.regler[r][1]); } if (t.phase) g.ph = false; if (t.laut) g.w = 0; if (t.q) { g.kl = t.kl; g.spielt = true; if (t.live) g.trim = 0; }
  if (t.haus) g.kreis = 'A'; if (typ === 'vert') { g.fi = true; g.ls = Array(6).fill(true); g.heiss = Array(6).fill(0); } if (typ === 'trommel') { g.ab = false; g.heiss = 0; g.raus = false; } Object.assign(g, o); AUFBAU.g.push(g); return g;
}
/* Kabel legen: liefert Fehlertext oder das Kabel */
function pruefePaar(a, b) {
  const A = buchse(a), B2 = buchse(b); if (!A || !B2) return 'Buchse nicht gefunden.'; if (A.d === B2.d) return A.d === 'out' ? (istStrom(A.t) ? 'Zwei Steckdosen kann man nicht verbinden.' : 'Das sind zwei Ausgänge. Ein Kabel führt immer von einem Ausgang zu einem Eingang.') : 'Das sind zwei Eingänge. Ein Kabel führt immer von einem Ausgang zu einem Eingang.';
  const [o, i, ro, ri] = A.d === 'out' ? [A, B2, a, b] : [B2, A, b, a]; if (KABEL[o.t + '>' + i.t]) { if (istStrom(o.t) && haengtAn(ri.split('.')[0], ro.split('.')[0])) return 'So würde die Stromverteilung im Kreis stecken.'; return null; }
  if (istStrom(o.t) !== istStrom(i.t)) return 'Strom und Ton haben verschiedene Stecker und gehören nicht zusammen.'; if (o.t === 'cee' || i.t === 'cee') return 'CEE und Schuko passen nicht direkt. Dafür gibt es den Stromverteiler.';
  if (o.t === 'spk') return 'Ein verstärkter Lautsprecherausgang darf nie in einen Toneingang. Er würde den Eingang zerstören.'; if (i.t === 'spk') return 'Der Satellit ist passiv. Er braucht das verstärkte Signal aus dem SPEAKER OUTPUT des Subwoofers.'; if (o.t === 'dig' || i.t === 'dig') return 'Digital (S/PDIF) und analog lassen sich nicht direkt verbinden.'; if (o.t === 'phones' || i.t === 'phones') return 'Der Kopfhörer gehört an PHONES am Pult.';
  return `${STECKER[o.t]} passt nicht auf ${STECKER[i.t]}.`;
}
/* Hängt Gerät x (indirekt) an Gerät y? */
function haengtAn(y, x) { if (x === y) return true; const g = G(x), t = g && GT[g.typ]; if (!t || !t.netz) return false; const k = AUFBAU.k.find(q => q.b === `${x}.${t.netz}`); return k ? haengtAn(y, k.a.split('.')[0]) : false; }
const abstand = (a, b) => Math.hypot(a.rx - b.rx, a.ry - b.ry), brauchtM = (a, b) => abstand(a, b) * 1.2 + 1;
const kabelArt = k => KABEL[buchse(k.a).t + '>' + buchse(k.b).t];
function verbinde(a, b, o = {}) {
  const f = pruefePaar(a, b); if (f) return f; if (buchse(a).d === 'in')[a, b] = [b, a]; if (kabelAn(a) || kabelAn(b)) return 'In dieser Buchse steckt schon ein Kabel.';
  const need = brauchtM(G(a.split('.')[0]), G(b.split('.')[0])), k = { id: 'k' + AUFBAU.nr++, a, b, m: o.m || LAENGEN.find(l => l >= need) || 50, def: false }; AUFBAU.k.push(k); return k;
}
const trenne = k => AUFBAU.k = AUFBAU.k.filter(q => q !== k);
function geraetWeg(g) { AUFBAU.k = AUFBAU.k.filter(k => k.a.split('.')[0] !== g.id && k.b.split('.')[0] !== g.id); AUFBAU.g = AUFBAU.g.filter(q => q !== g); Object.keys(SLOT).forEach(s => { if (s.startsWith(g.id + ':')) delete SLOT[s]; }); }

/* ================= STROM ================= */
const STROM = { live: {}, last: {}, haus: {}, w: 0, an: {}, phase: [0, 0, 0] }, NENN = 3680;
const logge = t => { AUFBAU.log.unshift({ t, z: Date.now() }); AUFBAU.log.length = Math.min(AUFBAU.log.length, 12); melden(t); };
const hausK = k => AUFBAU.haus[k] || (AUFBAU.haus[k] = { an: true, heiss: 0 });
/* Liegt an dieser Steckdose Spannung? */
function spannung(ref, tiefe = 0) {
  if (tiefe > 20) return false; const [i, j] = ref.split('.'), g = G(i); if (!g) return false; if (g.typ === 'dose') return hausK(g.kreis).an; if (g.typ === 'ceedose') return true; const t = GT[g.typ], k = AUFBAU.k.find(q => q.b === `${i}.${t.netz}`); if (!k || k.def || !spannung(k.a, tiefe + 1)) return false;
  if (g.typ === 'vert') return g.fi && g.ls[+j - 1]; if (g.typ === 'trommel') return !g.raus; return t.schalter ? g.an : true;
}
const hatNetz = g => { const t = GT[g.typ]; if (!t.netz) return true; const k = AUFBAU.k.find(q => q.b === `${g.id}.${t.netz}`); return !!k && !k.def && spannung(k.a); };
const laeuft = g => hatNetz(g) && (!GT[g.typ].schalter || g.an);
/* Last hinter einer Steckdose in Watt */
function last(ref) { const k = AUFBAU.k.find(q => q.a === ref); if (!k) return 0; const g = G(k.b.split('.')[0]), t = GT[g.typ]; if (!laeuft(g)) return 0; return (t.w || 0) + t.j.filter(j => j.d === 'out' && istStrom(j.t)).reduce((s, j) => s + (spannung(`${g.id}.${j.id}`) ? last(`${g.id}.${j.id}`) : 0), 0); }
const waerme = (h, w, nenn, dt) => { const r = w / nenn; return klemm(h + (r > 1.13 ? (r * r - 1.1) * dt / 16 : -dt / 20), 0, 1); };
let startZeit = 0; const pultBereit = () => STROM.pult && Date.now() - startZeit > 2500, vorher = {};
function stromSchritt(dt) {
  STROM.w = 0; STROM.phase = [0, 0, 0]; const kreise = {}; AUFBAU.g.forEach(g => {
    if (g.typ === 'dose') { const w = last(g.id + '.1') + last(g.id + '.2'); kreise[g.kreis] = (kreise[g.kreis] || 0) + w; STROM.w += hausK(g.kreis).an ? w : 0; }
    if (g.typ === 'vert') { g.last = g.ls.map((_, i) => hatNetz(g) ? last(`${g.id}.${i + 1}`) : 0); g.last.forEach((w, i) => { STROM.phase[i >> 1] += w; STROM.w += w; const alt = g.heiss[i]; g.heiss[i] = waerme(alt, w, NENN, dt); if (g.heiss[i] >= 1 && g.ls[i]) { g.ls[i] = false; g.heiss[i] = .4; logge(`Verteiler: Sicherung F${i + 1} hat ausgelöst (${Math.round(w)} W, erlaubt sind 3680 W).`); } }); if (g.fi && hatNetz(g) && fehlerHinter(g.id)) { g.fi = false; logge('Der FI-Schutzschalter hat ausgelöst: Ein Kabel hat einen Isolationsfehler.'); } }
    if (g.typ === 'trommel') { g.last = hatNetz(g) ? [1, 2, 3].reduce((s, j) => s + last(`${g.id}.${j}`), 0) : 0; const mx = g.ab ? 3500 : 1000; g.heiss = waerme(g.heiss, g.last, mx, dt); if (g.heiss >= 1 && !g.raus) { g.raus = true; logge(`Kabeltrommel: Thermoschutz hat ausgelöst (${Math.round(g.last)} W, ${g.ab ? 'abgerollt 3500 W' : 'aufgerollt nur 1000 W'}).`); } }
    if (g.typ === 'leiste') g.last = laeuft(g) ? [1, 2, 3, 4, 5].reduce((s, j) => s + last(`${g.id}.${j}`), 0) : 0;
  });
  STROM.last = kreise; Object.keys(kreise).forEach(k => { const h = hausK(k); h.w = kreise[k]; h.heiss = waerme(h.heiss, h.an ? kreise[k] : 0, NENN, dt); if (h.heiss >= 1 && h.an) { h.an = false; h.heiss = .4; logge(`Hausverteiler: Die Sicherung von Stromkreis ${k} ist gefallen (${Math.round(h.w)} W, erlaubt sind 3680 W).`); } if (h.an && AUFBAU.g.some(g => g.typ === 'dose' && g.kreis === k && fehlerHinter(g.id))) { h.an = false; logge(`Hausverteiler: FI für Stromkreis ${k} hat ausgelöst. Ein Kabel hat einen Isolationsfehler.`); } });
  const p = pultG(), an = !!p && laeuft(p); if (an && !STROM.pult) startZeit = Date.now(); const lautAn = AUFBAU.g.filter(g => GT[g.typ].laut && GT[g.typ].netz && laeuft(g) && haengtAmPult(g)); if (STROM.pult !== undefined && an !== STROM.pult && lautAn.length) { STROM.plopp = { t: Date.now(), an }; logge(an ? 'Plopp! Das Pult ging an, während die Boxen schon liefen. Reihenfolge: Quellen, Pult, Boxen zuletzt.' : 'Plopp! Das Pult ging aus, während die Boxen noch liefen. Boxen immer zuerst aus.'); }
  STROM.pult = an;
}
/* Isolationsfehler: ein als defekt markiertes Stromkabel irgendwo hinter dem Gerät */
function fehlerHinter(id, tiefe = 0) { return tiefe < 20 && AUFBAU.k.some(k => k.a.split('.')[0] === id && istStrom(buchse(k.a).t) && (k.def || fehlerHinter(k.b.split('.')[0], tiefe + 1)) && (k.def ? spannung(k.a) : true)); }
const haengtAmPult = g => GT[g.typ].j.some(j => { const k = j.d === 'in' && !istStrom(j.t) && AUFBAU.k.find(q => q.b === `${g.id}.${j.id}`); return k && GT[G(k.a.split('.')[0]).typ].n === GT.pult.n; });

/* ================= TON ÜBER KABEL ================= */
const SLOT = {};
function slot(g, i) { const id = `${g.id}:${i}`; if (SLOT[id] != null) return SLOT[id]; const belegt = Object.values(SLOT); for (let s = 0; s < 20; s++) if (!belegt.includes(s)) return SLOT[id] = s; return -1; }
const reglerDb = v => v <= 0 ? -120 : v < .5 ? -10 - (.5 - v) * 80 : -10 + (v - .5) * 20; /* 12 Uhr = -10 dB */
const kabelIn = (g, j) => AUFBAU.k.find(k => k.b === `${g.id}.${j}`);
/* Signal an einem Ausgang. o.v48: liegt am Ziel Phantomspeisung an, o.digital */
function ausT(ref, o = {}, tiefe = 0) {
  if (tiefe > 6) return null; const [i, j] = ref.split('.'), g = G(i), t = g && GT[g.typ]; if (!g) return null;
  if (g.typ === 'pult') { const p = /^OMNI/.test(j) ? j : null; return !pultBereit() ? null : p ? { v: SIG.T['A:' + p], g: 15.85 } : null; } /* 0 dBFS = +24 dBu */
  if (g.typ === 'box') { const k = kabelIn(g, 'I' + j.slice(1)); return k && !k.def ? ausT(k.a, o, tiefe + 1) : null; }
  if (!t.q || !laeuft(g) || (t.v48 && !o.v48)) return null; const c = Math.max(0, t.q.findIndex(q => q.includes(j))), s = slot(g, c); if (s < 0) return null; const v = vek(`Q:${ref}`); leer(v); for (let b = 0; b < NB; b++) v[s * NB + b] = 1; return { v, g: 1, s };
}
/* Signal an einem Eingang */
function einT(g, j, o) { const k = kabelIn(g, j); return k && !k.def ? ausT(k.a, o) : null; }
SIG.buchse = p => {
  const g = pultG(); if (!g) return null; if (/^2TR/.test(p)) { const k = kabelIn(g, '2TRIN'); if (!k || k.def) return null; const q = G(k.a.split('.')[0]); if (q.typ !== 'cd' || !laeuft(q)) return null; const s = slot(q, p === '2TRR' ? 1 : 0), v = leer(vek('D:' + p)); if (s < 0) return null; for (let b = 0; b < NB; b++) v[s * NB + b] = db2a(-GT.cd.pegel - 6); return v; }
  if (!p.startsWith('IN')) return null; const x = einT(g, p, { v48: PRUEF.v48(p) }); if (!x || !x.v) return null; return x.g === 1 ? x.v : setzV(leer(vek('E:' + p)), x.v, x.g);
};
/* Pegel der Bühnenquellen füllen: quellPegel(klang, zeit, kanal) liefert 10 Bandwerte, Spitze 1 */
function buehnenQuellen(zeit) {
  for (let s = 0; s < 20 * NB; s++) SIG.src[s] = 0; for (let s = SL_PB * NB; s < SL_FX * NB; s++) SIG.src[s] = 0;
  AUFBAU.g.forEach(g => { const t = GT[g.typ]; if (!t.q || !g.spielt || !laeuft(g)) return; t.q.forEach((_, c) => { if (t.live && !kabelAn(`${g.id}.${c + 1}`)) return; const s = slot(g, c); if (s < 0) return; const e = quellPegel(t.live ? `live:${c}` : g.kl, zeit, c, t.q.length); if (!e) return; const r = db2a(t.pegel + (g.r ? reglerDb(g.r.main) + 2 : 0) + (g.trim || 0)); for (let b = 0; b < NB; b++) SIG.src[s * NB + b] = Math.max(e[b] * r, 1e-7); }); }); /* Untergrenze: Weg bleibt offen, sonst fehlt bei Live-Ton jeder Anlaut */
  if (REC.art === 'PLAY' && !REC.pause && songDa()) for (let c = 0; c < 2; c++) { const so = songDa(), e = quellPegel(so.spur || (so.aufn ? 'rec:' + so.id : 'still'), REC.t, c, 2); if (e) for (let b = 0; b < NB; b++) SIG.src[(SL_PB + c) * NB + b] = e[b] * .4; }
  for (const id in RUECK) { const r = RUECK[id], g = G(id); if (!g) { delete RUECK[id]; continue; } const s = SLOT[id + ':0']; if (s != null && r.a > 1e-6) SIG.src[s * NB + r.b] += r.a; }
}
/* ================= LAUTSPRECHER UND RAUM ================= */
const XO = 150, LP = bandG(f => biquadDb('lp', XO, .707, 0, f) + biquadDb('hp', 45, .707, 0, f)), HP = bandG(f => biquadDb('hp', XO, .707, 0, f) + (f > 14000 ? -3 : 0)), VOLL = bandG(f => biquadDb('hp', 70, .707, 0, f)), LIM = {};
const PA0 = 4.47; /* Pa in 1 m bei 0 dBu und voll aufgedrehtem MAIN LEVEL (Annahme) */
let BOXEN = [];
function boxenRechnen(dt) {
  BOXEN = []; const lim = (id, t, mx) => { const p = pegelV(t) + 94, z = LIM[id] || (LIM[id] = { g: 0 }), ziel = Math.min(0, mx - p); z.g += (ziel - z.g) * (ziel < z.g ? 1 : Math.min(1, dt * 4)); if (z.g < -.1) { const a = db2a(z.g); setzV(t, t, a); } return z.g; };
  AUFBAU.g.forEach(g => {
    if (g.typ === 'dave' && laeuft(g)) {
      const m = db2a(reglerDb(g.r.main) - 2) * PA0 * 1.6, s = [['L', 'CL'], ['R', 'CR']].map(([a, c], j) => { const t = leer(vek(`dave:${g.id}${j}`));[a, c].forEach(q => { const x = einT(g, q); if (x && x.v) plus(t, x.v, x.g * m); }); return t; });
      const u = leer(vek('daves:' + g.id)); plus(u, s[0], .7); plus(u, s[1], .7); malB(u, LP); setzV(u, u, db2a(reglerDb(g.r.sub) + 10) * (g.ph ? -1 : 1) * 1.4); g.lim = lim(g.id, u, 114); g.pegel = pegelV(u) + 94; BOXEN.push({ g, t: u, sub: 1 });
      ['SL', 'SR'].forEach((q, j) => { const k = AUFBAU.k.find(k2 => k2.a === `${g.id}.${q}`); if (!k || k.def) return; const x = G(k.b.split('.')[0]), t = setzV(leer(vek('sat:' + x.id)), s[j]); malB(t, HP); x.lim = lim(x.id, t, 112); x.pegel = pegelV(t) + 94; BOXEN.push({ g: x, t }); });
    }
    if ((g.typ === 'monitor' || g.typ === 'asub') && laeuft(g)) { const t = leer(vek('box:' + g.id)), x = einT(g, 'IN'); if (x && x.v) plus(t, x.v, x.g * db2a(reglerDb(g.r.main)) * PA0 * 1.2); malB(t, g.typ === 'asub' ? LP : VOLL); if (g.ph) setzV(t, t, -1); g.lim = lim(g.id, t, g.typ === 'asub' ? 120 : 114); g.pegel = pegelV(t) + 94; BOXEN.push({ g, t, sub: g.typ === 'asub' }); }
  });
}
/* Dämpfung je Band durch Abstand und Abstrahlwinkel (60°), dazu etwas Raumanteil */
function schall(q, x, y) { const dx = x - q.g.rx, dy = y - q.g.ry, r = Math.max(.5, Math.hypot(dx, dy)); let w = Math.abs(((Math.atan2(dx, dy) * 180 / Math.PI) - (q.g.w || 0) + 540) % 360 - 180); return BAND.map((f, b) => { const a = q.sub || b < 4 ? 0 : -Math.min(b < 6 ? 12 : 22, 6 * Math.pow(w / 30, 2) * (b < 6 ? .5 : 1)); return Math.hypot(db2a(a) / r, .07); }); }
const RUECK = {};
function raumRechnen(dt) {
  const R0 = AUFBAU.raum, e = new Float32Array(NB), ko = new Float32Array(NT);[0, 1].forEach(j => leer(SIG.ohr[j]));
  BOXEN.forEach(q => { const a = schall(q, R0.hx, R0.hy), dx = q.g.rx - R0.hx, dy = R0.hy - q.g.ry, p = q.sub ? 0 : klemm(Math.atan2(dx, Math.max(.3, Math.abs(dy))) * 1.6, -1, 1), l = Math.cos((p + 1) * Math.PI / 4), r = Math.sin((p + 1) * Math.PI / 4); for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) { const i = s * NB + b, v = q.t[i] * a[b]; SIG.ohr[0][i] += v * l; SIG.ohr[1][i] += v * r; if (b < 4) ko[i] += v; else e[b] += (v * SIG.src[i]) ** 2; } });
  for (const s of SIG.aktiv) for (let b = 0; b < 4; b++) e[b] += (ko[s * NB + b] * SIG.src[s * NB + b]) ** 2; let g = 0; for (let b = 0; b < NB; b++) { g += e[b]; SIG.splB[b] = e[b] > 1e-12 ? 94 + 10 * Math.log10(e[b]) : 0; } SIG.spl = g > 1e-10 ? 94 + 10 * Math.log10(g) : 0;
  /* Rückkopplung: Schleifenverstärkung Mikrofon -> Pult -> Box -> Mikrofon */
  AUFBAU.g.forEach(m => { const t = GT[m.typ]; if (!t.mik) return; const s = SLOT[m.id + ':0'], z = RUECK[m.id] || (RUECK[m.id] = { a: 0, b: 5, g: 0 }); if (s == null || !SIG.aktiv.includes(s)) { z.a *= .8; z.g = 0; return; } let mx = 0, mb = 5; const su = new Float32Array(NB); BOXEN.forEach(q => { const a = schall(q, m.rx, m.ry); for (let b = 0; b < NB; b++) su[b] += Math.abs(q.t[s * NB + b]) * a[b]; }); for (let b = 1; b < NB; b++) { const l = su[b] * db2a(t.pa - 6); if (l > mx) { mx = l; mb = b; } } z.g = mx; if (mx > 1) { z.b = mb; z.a = Math.min(db2a(t.pegel + 16), Math.max(z.a, 1e-5) * Math.pow(Math.min(mx, 4), dt / .08)); } else z.a *= Math.exp(-dt / .15); });
}

/* ================= VORLAGEN ================= */
function leeren() { AUFBAU.g = []; AUFBAU.k = []; AUFBAU.nr = 1; AUFBAU.haus = {}; AUFBAU.log = []; AUFBAU.raum = { b: 10, t: 12, hx: 5, hy: 9 }; Object.keys(SLOT).forEach(k => delete SLOT[k]); Object.keys(RUECK).forEach(k => delete RUECK[k]); Object.keys(LIM).forEach(k => delete LIM[k]); STROM.pult = undefined; }
const VORLAGEN = {
  dave: ['DAVE 8 XS am Main', 'Mikrofon und Laptop, Pult, DAVE-Set an OMNI 7/8, Strom über Verteiler', () => {
    const p = geraetNeu('pult', 420, 40, { an: true, rx: 5, ry: 10.5 }), s = geraetNeu('dave', 1180, 30, { an: true, rx: 5, ry: 1.6, r: { main: .5, sub: .5 } }), l = geraetNeu('sat', 1580, 30, { rx: 2.5, ry: 1.5, n: 'Satellit links', w: 15 }), r = geraetNeu('sat', 1740, 30, { rx: 7.5, ry: 1.5, n: 'Satellit rechts', w: -15 });
    const m = geraetNeu('mikdyn', 40, 40, { rx: 5, ry: .5 }), la = geraetNeu('laptop', 40, 200, { rx: 6.6, ry: 10.5 }), li = geraetNeu('live', 40, 380, { rx: 3.4, ry: 10.5 }), ko = geraetNeu('kopf', 500, 400, { rx: 5, ry: 10.8 }), c = geraetNeu('ceedose', 1380, 480, { rx: .6, ry: 3.4 }), v = geraetNeu('vert', 900, 420, { rx: .9, ry: 2.3 }), le = geraetNeu('leiste', 440, 620, { an: true, rx: 5, ry: 11.3 });
    const V = (a, x, b, y, o) => verbinde(`${a.id}.${x}`, `${b.id}.${y}`, o); V(m, 'OUT', p, 'IN1', { m: 15 }); V(la, 'L', p, 'IN9'); V(la, 'R', p, 'IN10'); V(li, '1', p, 'IN2'); V(p, 'OMNI7', s, 'L'); V(p, 'OMNI8', s, 'R'); V(s, 'SL', l, 'IN'); V(s, 'SR', r, 'IN'); V(p, 'PH', ko, 'IN'); V(c, '1', v, 'E'); V(v, '1', le, 'E'); V(le, '1', p, 'AC'); V(v, '3', s, 'AC');
  }, () => { Z = zustandNeu(); Object.assign(K('CH1'), { name: 'Gesang', hpfon: true, hpf: HPFT[naechst(HPFT, 100)], fader: dbZuP(-5) }); Z.ha.IN1.gain = -46; Object.assign(K('CH2'), { name: 'Live', fader: 0 }); Z.ha.IN2.gain = -4;[['CH9', 'Mus L', -63], ['CH10', 'Mus R', 63]].forEach((x, i) => { Object.assign(K(x[0]), { name: x[1], pan: x[2], fader: dbZuP(-10), link: 1 }); Z.ha['IN' + (9 + i)].gain = -14; }); K('STL').fader = K('STR').fader = dbZuP(-5); Z.szene.geaendert = false; }],
  matrix: ['Sub über Matrix', 'Wie „DAVE am Main“, dazu ein zusätzlicher aktiver Sub: STEREO (POST) auf Matrix 1, OMNI 1', () => {
    VORLAGEN.dave[2](); const a = geraetNeu('asub', 1580, 300, { an: true, rx: 3.5, ry: 1.2 }), p = pultG(), v = AUFBAU.g.find(g => g.typ === 'vert'); verbinde(`${p.id}.OMNI1`, `${a.id}.IN`); verbinde(`${v.id}.4`, `${a.id}.AC`);
  }, () => { VORLAGEN.dave[3]();['STL', 'STR'].forEach(k => Object.assign(K(k).sends.MT1, { on: true, l: dbZuP(k === 'STL' ? -3 : -3), pre: false })); Object.assign(K('MT1'), { name: 'Sub', fader: dbZuP(0) }); Object.assign(K('MT1').eq[3], { t: 'lpf', f: FT[naechst(FT, 100)] }); legeAus('OMNI1', 'MT1'); Z.admin.cfl[0] = 'MT1'; }],
  band: ['Kleine Band', 'Gesang, Kondensatormikrofon, Gitarre, Keyboard über Stagebox, Monitor an OMNI 1', () => {
    VORLAGEN.dave[2](); const p = pultG(), v = AUFBAU.g.find(g => g.typ === 'vert'), alt = kabelAn(p.id + '.IN1'), m = G(alt.a.split('.')[0]); trenne(kabelAn(p.id + '.IN2')); trenne(alt); const b = geraetNeu('box', 40, 800, { rx: 4, ry: 1 }), k2 = geraetNeu('mikkon', 40, 620, { rx: 6.5, ry: .8, kl: 'snare', n: 'Overhead' }), d = geraetNeu('di', 190, 620, { rx: 3.5, ry: .8 }), ky = geraetNeu('keys', 500, 800, { rx: 7, ry: .8 }), w = geraetNeu('monitor', 800, 800, { an: true, rx: 5, ry: 2.2, w: 180 });
    const V = (a, x, c, y) => verbinde(`${a.id}.${x}`, `${c.id}.${y}`); V(m, 'OUT', b, 'I1'); V(k2, 'OUT', b, 'I2'); V(d, 'OUT', b, 'I3'); V(ky, 'L', b, 'I4'); V(ky, 'R', b, 'I5'); folge(5, i => V(b, 'O' + i, p, 'IN' + i)); V(p, 'OMNI1', w, 'IN'); V(v, '5', w, 'AC'); V(v, '6', ky, 'AC');
  }, () => { VORLAGEN.dave[3](); const n = [['Gesang', -46], ['Overhd', -32], ['Gitarre', -34], ['Keys L', -8], ['Keys R', -8]]; n.forEach((x, i) => { const c = K('CH' + (i + 1)); c.name = x[0]; c.fader = dbZuP(-10); Z.ha['IN' + (i + 1)].gain = x[1]; }); Z.ha.IN2.v48 = true; Z.vmaster = true; K('CH4').pan = -63; K('CH5').pan = 63; K('CH1').sends.MX1.l = dbZuP(-10); Object.assign(K('MX1'), { name: 'Mon 1', fader: dbZuP(-10) }); }],
  leer: ['Leere Bühne', 'Alles selbst aufbauen', () => { }, () => { Z = zustandNeu(); }]
};
function vorlage(id) { leeren(); VORLAGEN[id][2](); VORLAGEN[id][3](); AUFBAU.name = id; stromSchritt(.01); startZeit = 0; }
/* Dose tauschen, Signalweg eines Schritts */
function weltSchritt(zeit) { const dt = klemm(zeit - (weltSchritt.t || 0), .001, .25); weltSchritt.t = zeit; stromSchritt(dt); rechne(zeit, () => buehnenQuellen(zeit), pultBereit()); boxenRechnen(dt); raumRechnen(dt); }
