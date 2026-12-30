/* Display: Seiten, Fenster, Cursor, Werteingabe. Der Bildschirm selbst reagiert nicht auf Tippen. */
'use strict';
const SEITEN = {}, GRUPPEN = {};
/* seite(id, Gruppe der DISPLAY-ACCESS-Taste, zeichnen()) */
function seite(id, gruppe2, zeichnen, o = {}) { SEITEN[id] = { id, gruppe: gruppe2, zeichnen, ...o }; if (gruppe2) (GRUPPEN[gruppe2] = GRUPPEN[gruppe2] || []).push(id); }
const D = { seite: 'view', letzte: {}, pop: [], cur: {}, meldung: '', schmutz: true, bild: '', busy: '' };
const neu = () => { D.schmutz = true; };
const oben = () => D.pop[D.pop.length - 1];
const ort = () => oben() ? oben().id : D.seite;
const setCur = id => { D.cur[ort()] = id; neu(); };
function geheZu(id, cur) { if (Z.sperre) return; D.pop = []; if (D.seite !== id && typeof fxVerlassen === 'function') fxVerlassen(); D.seite = id; if (SEITEN[id].gruppe) D.letzte[SEITEN[id].gruppe] = id; if (cur) D.cur[id] = cur; neu(); }
/* Fenster: art Farbe der Titelzeile, inhalt() zeichnet im Fensterkoordinatensystem */
function auf(p) { p.id = p.id || p.titel; delete D.cur[p.id]; if (p.cur) D.cur[p.id] = p.cur; D.pop.push(p); neu(); }
function zu(p) { if (p) D.pop = D.pop.filter(q => q !== p); else D.pop.pop(); neu(); }
const close = (x, y, w = 60, l = 'CLOSE') => B('close', x, y, w, 17, l, 'c', () => zu());
const POPF = { grau: ['#6d6866', '#3a3634', '#fff'], gruen: ['#5f8f62', '#2e5a38', '#fff'], blau: ['#6d6866', '#2b3bab', '#fff'], gold: ['#6d6866', '#e0a81c', '#111'] };
function popBild(p, letzt) {
  const [x, y, k, w, h] = p.g, F = POPF[p.art || 'grau']; U.an = letzt; U.tx = x; U.ty = y; U.k = k;
  const s = `<g transform="translate(${x},${y}) scale(${k})">` + R(0, 0, w, h, F[0], '#fff', 2, 5) + R(3, 3, w - 6, 18, F[1]) + T(9, 17, typeof p.titel === 'function' ? p.titel() : p.titel, 18, F[2], 'start') + (p.kreuz === false ? '' : (feldAn('kreuz', w - 20, 3, 17, 18, { druck: () => p.ab ? p.ab() : zu() }), T(w - 12, 17, '✕', 15, F[2]))) + p.inhalt(p) + '</g>';
  U.tx = U.ty = 0; U.k = 1; return s;
}
function zeichneDisplay() {
  U.w = []; U.m = []; U.tx = U.ty = 0; U.k = 1; let s;
  if (Z.sperre) { U.an = true; s = SEITEN.gesperrt.zeichnen(); }
  else { U.an = !D.pop.length; s = SEITEN[D.seite].zeichnen(); D.pop.forEach((p, i) => s += popBild(p, i === D.pop.length - 1)); }
  U.an = true; let c = U.w.find(w => w.id === D.cur[ort()]);
  if (!c && U.w.length) { const v = SEITEN[D.seite].start; c = (!oben() && v && U.w.find(w => w.id === v)) || U.w.find(w => !['kreuz', 'kanal', 'szene', 'user'].includes(w.id)) || U.w[0]; D.cur[ort()] = c.id; }
  if (c) s += `<rect class="cur" x="${c.x - 4}" y="${c.y - 4}" width="${c.w + 8}" height="${c.h + 8}" rx="6" fill="none" stroke="#e05ce8" stroke-width="4"/>`;
  return s;
}
const curFeld = () => U.w.find(w => w.id === D.cur[ort()]);
/* Cursor zum nächsten Feld in Pfeilrichtung */
function cursor(r) {
  if (Z.sperre) return; const a = curFeld(); if (!a) return; const ax = a.x + a.w / 2, ay = a.y + a.h / 2, wa = r === 'left' || r === 'right', s = r === 'right' || r === 'down' ? 1 : -1; let b = null, bw = 1e9;
  U.w.forEach(w => {
    if (w === a) return; const dx = w.x + w.w / 2 - ax, dy = w.y + w.h / 2 - ay, vor = (wa ? dx : dy) * s; if (vor < 2) return;
    const lueckeQ = wa ? Math.max(0, w.y - (a.y + a.h), a.y - (w.y + w.h)) : Math.max(0, w.x - (a.x + a.w), a.x - (w.x + w.w)), quer = Math.abs(wa ? dy : dx), kosten = vor + lueckeQ * 4 + quer * (wa ? 1.2 : .6); if (wa && lueckeQ > 12) return;
    if (kosten < bw) { bw = kosten; b = w; }
  });
  if (b) { const p = oben(); if (p && p.wandern) p.wandern(b.id, a.id); setCur(b.id); }
}
function enter() { if (Z.sperre) { entsperren(); return; } const f = curFeld(); if (f && f.druck) { f.druck(); neu(); } }
/* Wählrad und DEC/INC. Ohne drehbares Feld scrollt die Liste der Seite. */
function dreh(n) { if (Z.sperre) return; const f = curFeld(), p = oben(); if (f && f.dreh) f.dreh(n); else if (p && p.dreh) p.dreh(n); else if (!p && SEITEN[D.seite].dreh) SEITEN[D.seite].dreh(n); else return; neu(); }

/* ---------- Kopfzeile ---------- */
const chFarbe = k => FARBEN[K(k).farbe];
const chName = k => K(k).name;
const naechsterKanal = (k, n) => ALLE[(ALLE.indexOf(k) + n + ALLE.length) % ALLE.length];
function kopf() {
  const k = Z.sel, sz = Z.szenen[Z.szene.nr] || { titel: '' }, tb = Z.tb.on, os = Z.osc.on, a = D.busy || (tb ? 'TALKBACK' : os ? 'OSC' : (typeof REC !== 'undefined' && REC.art) || Z.nutzer.name.toUpperCase().replace('ADMINISTRATOR', 'ADMIN'));
  feldAn('kanal', 3, 3, 126, 37, { dreh: n => waehle(naechsterKanal(Z.sel, Math.sign(n))) }); feldAn('szene', 150, 4, 60, 34, { dreh: n => D.kopfsz = klemm((D.kopfsz ?? Z.szene.nr) + n, 0, 299), druck: () => { const nr = D.kopfsz ?? Z.szene.nr; if (Z.szenen[nr]) szeneLadenFrage(nr); D.kopfsz = null; } });
  const nr = D.kopfsz ?? Z.szene.nr;
  let s = R(0, 0, 564, 424, '#000') + R(0, 0, 132, 43, chFarbe(k)) + T(5, 17, titel(k), 20, '#fff', 'start') + TF(5, 38, chName(k), 88, 26, '#fff', 'start') + symbol(K(k).sym, 114, 21);
  s += R(134, 0, 266, 43, '#2a2422') + T(182, 35, String(nr).padStart(3, '0'), 40, D.kopfsz != null && D.kopfsz !== Z.szene.nr ? '#ffd21f' : '#fff') + TF(226, 18, (Z.szenen[nr] || { titel: '--------' }).titel, 172, 23, '#fff', 'start') + (sz.schutz === 'R' ? T(226, 38, 'R', 19, '#fff', 'start') : sz.schutz ? schloss(231, 32) : '') + (Z.szene.geaendert ? R(238, 26, 13, 14, '#f2d21c') + T(244.5, 38, 'E', 17, '#000') : '');
  s += B('user', 300, 24, 98, 18, a, D.busy ? 'r' : tb || os ? 'y' : a === 'PLAY' ? 'n' : a === 'REC' ? 'r' : 'g', () => anmelden()) + R(402, 0, 162, 43, '#3a3432');
  for (let i = 0; i < 4; i++) { const x = 427 + i * 37; s += T(x, 14, 'ST' + (i + 1), 16) + dial('', x, 29, 11, '#8d8885', K('SI' + (i + 1) + 'L').fader); }
  return s;
}
/* ---------- Allgemeine Fenster ---------- */
function frageFenster(titel2, text, ja, o = {}) {
  auf({ id: 'dlg', titel: titel2, art: 'gruen', g: [88, 136, 1.1, 360, 140], cur: 'ok', ab: () => { zu(); if (o.nein) o.nein(); }, inhalt: () => frage(28, 60, text, o.text2, 290) + (ja ? B('cancel', 90, 104, 80, 22, o.neinT || 'CANCEL', 'c', () => { zu(); if (o.nein) o.nein(); }) : '') + B('ok', ja ? 190 : 140, 104, 80, 22, ja ? o.jaT || 'OK' : 'CLOSE', 'c', () => { zu(); if (ja) ja(); }) });
}
const hinweis = (t, a, b) => frageFenster(t, a, null, { text2: b });
const bestaetige = (an, t, text, ja) => an ? frageFenster(t, text, ja) : ja();
/* Bildschirmtastatur */
const TAST = ["'1234567890-=\\", 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'], TASTG = ['"!@#$%^&*()_+|', 'QWERTYUIOP{}', 'ASDFGHJKL:"', 'ZXCVBNM<>?'];
let textpuffer = '';
const tippe = { // arbeitet auf {wert, pos, max, gross}
  ein(p, z) { if (p.wert.length < p.max) { p.wert = p.wert.slice(0, p.pos) + z + p.wert.slice(p.pos); p.pos++; } }, BS(p) { if (p.pos) { p.wert = p.wert.slice(0, p.pos - 1) + p.wert.slice(p.pos); p.pos--; } }, DEL(p) { p.wert = p.wert.slice(0, p.pos) + p.wert.slice(p.pos + 1); }, CLEAR(p) { p.wert = ''; p.pos = 0; },
  '←'(p) { p.pos = Math.max(0, p.pos - 1); }, '→'(p) { p.pos = Math.min(p.wert.length, p.pos + 1); }, INS(p) { tippe.ein(p, ' '); }, COPY(p) { textpuffer = p.wert; }, PASTE(p) { p.wert = textpuffer.slice(0, p.max); p.pos = p.wert.length; }
};
function tastenfeld(p, y) {
  let c = ''; const nach = () => p.nach && p.nach(); ['COPY', 'PASTE', 'CLEAR', '←', '→', 'INS', 'DEL', 'BS'].forEach((l, i) => c += B('k' + l, 14 + i * 56, y, 50, 19, l, 'c', () => { tippe[l](p); nach(); }, 16));
  (p.gross ? TASTG : TAST).forEach((z, j) => [...z].forEach((k, i) => c += B('t' + j + '_' + i, 14 + i * 32 + j * 9, y + 25 + j * 27, 28, 23, k, 'g', () => { tippe.ein(p, k); nach(); }, 19)));
  return c + B('kshift', 14, y + 135, 88, 20, 'SHIFT LOCK', p.gross ? 'w' : 'c', () => p.gross = !p.gross, 16) + B('kspace', 130, y + 135, 200, 20, 'SPACE', 'g', () => { tippe.ein(p, ' '); nach(); }, 17);
}
const textFeld = (p, x, y, w, h) => R(x, y, w, h, '#000', '#ddd') + TF(x + 6, y + h / 2 + 6, (p.geheim ? '*'.repeat(p.wert.length) : p.wert.slice(0, p.pos)) + '|' + (p.geheim ? '' : p.wert.slice(p.pos)), w - 6, 18, '#fff', 'start');
function tastatur(titel2, label, wert, max, fertig, o = {}) {
  auf({ id: 'tast', titel: titel2, art: 'gruen', g: [12, 60, 1.15, 470, 272], wert, pos: wert.length, max, gross: false, tippt: true, geheim: o.geheim, cur: 't1_4', fertig() { const w = this.wert; if (o.pflicht && !w.trim()) return; zu(this); fertig(w); },
    inhalt: p => R(8, 24, 454, 44, '#2a2624', '#999') + (o.vor ? TF(100, 52, o.vor, 170, 17) : '') + T(290, 40, label, 17) + textFeld(p, 190, 44, 200, 21) + tastenfeld(p, 78) + B('cancel', 130, 242, 80, 21, 'CANCEL', 'c', () => zu()) + B('ok', 260, 242, 80, 21, o.ja || 'OK', 'c', () => p.fertig()) });
}
/* Grünes Auswahlfenster. tabs: [{t, felder:[{w,t}|null]}], aktuell(), belegt(w), waehle(w) */
function auswahl(titel2, zeile, tabs, o) {
  let tab = Math.max(0, tabs.findIndex(t => t.felder.some(f => f && f.w === o.aktuell())));
  auf({ id: 'ausw', titel: titel2, art: 'gruen', g: [12, 54, 1.15, 470, 274], cur: 'f' + Math.max(0, tabs[tab].felder.findIndex(f => f && f.w === o.aktuell())), inhalt() {
    let c = R(8, 24, 454, 18, '#6d6866') + TF(14, 38, zeile(), 440, 17, '#fff', 'start'); tabs.forEach((t, i) => c += B('tab' + i, 12 + i * 66, 50, 60, 26, t.t, i === tab ? 'w' : 'd', () => tab = i, 16)); c += R(8, 80, 454, 164, '#6d6866', '#cfcac8');
    tabs[tab].felder.forEach((f, i) => { if (!f) return; const x = 15 + (i % 8) * 55.4, y = 96 + Math.floor(i / 8) * 38, an = f.w === o.aktuell(); c += (o.belegt ? raute(x + 25, y - 6, o.belegt(f.w)) : '') + B('f' + i, x, y, 50, 26, f.t, an ? 'k' : 'd', () => o.waehle(f.w), 16); });
    return c + close(205, 250);
  } });
}
/* Spaltenauswahl: spalten() liefert [{t, l:[Text], w}], setze(i, index) */
function spaltenwahl(titel2, frage2, spalten, setze, ok) {
  auf({ id: 'spalt', titel: titel2, art: 'gruen', g: [12, 100, 1.15, 470, 250], cur: 'sp0', inhalt() {
    let c = frage(26, 46, frage2, null, 400); spalten().forEach((s, i) => { const x = 14 + i * 150, a = D.cur.spalt === 'sp' + i; feldAn('sp' + i, x, 64, 142, 146, { dreh: n => s.l.length && setze(i, klemm(s.w + n, 0, s.l.length - 1)), druck: () => setCur(i < spalten().length - 1 ? 'sp' + (i + 1) : 'ok') }); c += R(x, 64, 142, 146, a ? '#2f6a5a' : '#3a3634', a ? '#ffd21f' : '#999', a ? 3 : 1) + R(x + 3, 67, 136, 17, '#ddd') + TF(x + 71, 80, s.t, 138, 16, '#000'); for (let k = -2; k <= 3; k++) { const v = s.l[s.w + k], y = 124 + k * 20; if (v == null) continue; if (!k) c += R(x + 3, y - 3, 136, 20, '#111', '#fff'); c += TF(x + 8, y + 12, v, 132, 17, k ? '#cde' : '#fff', 'start'); } });
    return c + B('cancel', 130, 220, 84, 21, 'CANCEL', 'c', () => zu()) + B('ok', 256, 220, 84, 21, 'OK', 'c', () => { zu(); ok(); });
  } });
}
/* Bibliothek: art aus LIBS, holeD() liefert Daten zum Speichern, ladeD(d), passt(d) */
function bibliothek(art, holeD, ladeD, passtD = () => true) {
  const l = LIBS[art]; let nr = l.ab;
  auf({ id: 'lib', titel: l.titel, art: 'gold', g: [88, 58, 1.2, 330, 254], cur: 'zeile', dreh: n => nr = klemm(nr + n, l.ab, l.max), inhalt() {
    let c = R(8, 24, 314, 178, '#2a2624', '#ddd'); const ab = klemm(nr - 3, l.ab, l.max - 7), e = libEintrag(art, nr), kann = e && passtD(e.d);
    for (let i = 0; i < 8; i++) { const n = ab + i, q = libEintrag(art, n), y = 30 + i * 21, a = n === nr; if (a) feldAn('zeile', 48, y, 146, 18, { dreh: d => nr = klemm(nr + d, l.ab, l.max), druck: () => { if (q && !q.fest) tastatur('LIBRARY TITLE EDIT', 'TITLE', q.titel, 16, w => Z.lib[art][n].titel = w); } }); c += T(28, y + 14, String(n).padStart(3, '0'), a ? 19 : 16, a ? '#ffd21f' : '#888') + R(48, y, 146, 18, a ? '#b8962a' : '#6d6866', '#999') + (q ? TF(54, y + 14, q.titel, 140, 17, '#fff', 'start') + T(206, y + 14, q.fest ? 'R' : '', 16) + TF(268, y + 14, q.d.typ || q.d.t || '', 100, 15) : ''); }
    c += B('store', 46, 208, 62, 19, 'STORE', e && e.fest ? 'd' : 'g', () => { if (e && e.fest) return; if (!recht('ls')) return melden('LIBRARY STORE ist gesperrt.'); tastatur('LIBRARY STORE', 'TITLE', e ? e.titel : '', 16, w => bestaetige(e && Z.admin.pref.store, 'STORE CONFIRMATION', `Overwrite #${String(nr).padStart(3, '0')}?`, () => Z.lib[art][nr] = { titel: w, d: kopie(holeD()) }), { ja: 'STORE' }); }) + B('recall', 114, 208, 62, 19, 'RECALL', kann ? 'g' : 'd', () => { if (kann && recht('lr')) { ladeD(kopie(e.d)); Z.szene.geaendert = true; } });
    return c + B('clear', 236, 208, 62, 19, 'CLEAR', e && !e.fest ? 'g' : 'd', () => { if (e && !e.fest) frageFenster('CLEAR CONFIRMATION', `Clear #${String(nr).padStart(3, '0')}?`, () => delete Z.lib[art][nr]); }) + close(135, 233);
  } });
}
/* Werkzeugleiste LIB / DEF / COPY / PASTE / COMPARE */
const PUFFER = {};
function werkzeug(x, y, art, sorte, holeD, ladeD, def, passtD) {
  const pf = PUFFER[sorte], ok = pf !== undefined && (!passtD || passtD(pf));
  return B('lib', x, y, 38, 15, 'LIB', 'g', () => bibliothek(art, holeD, ladeD, passtD), 15) + (def ? B('def', x + 42, y, 38, 15, 'DEF', 'g', () => frageFenster('INITIALIZE', 'Set to default?', def), 15) : '') + B('copy', x + 84, y, 42, 15, 'COPY', 'g', () => PUFFER[sorte] = kopie(holeD()), 15) + B('paste', x + 130, y, 46, 15, 'PASTE', ok ? 'g' : 'd', () => { if (ok) { ladeD(kopie(pf)); Z.szene.geaendert = true; } }, 15) + B('compare', x + 180, y, 60, 15, 'COMPARE', ok ? 'g' : 'd', () => { if (ok) { const h = kopie(holeD()); ladeD(kopie(pf)); PUFFER[sorte] = h; } }, 15);
}
