/* Zeichenbausteine und Bedienfeld (SVG-Text). Grundlage: Seven64/ls9-16-doku */
'use strict';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const R = (x, y, w, h, f, s = 'none', sw = 1, r = 2, id = '') => `<rect ${id ? `id="${id}" ` : ''}x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const T = (x, y, s, sz = 18, c = '#fff', a = 'middle') => `<text x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="${a}">${esc(s)}</text>`;
const P = (x, y, s, sz = 12, c = '#dde2e8', a = 'middle') => `<text class="pf" x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="${a}">${esc(s)}</text>`;
const C = (x, y, r, f, s = 'none', sw = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const L = (x1, y1, x2, y2, c = '#fff', sw = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw}"/>`;
const passt = (s, w, max = 18) => Math.max(8, Math.min(max, (w - 5) / (0.405 * Math.max(1, String(s).length))));
const TF = (x, y, s, w, max = 18, c = '#fff', a = 'middle') => T(x, y, s, +passt(s, w, max).toFixed(1), c, a);

/* ---------- Anzeigekontext: jede Seite meldet beim Zeichnen ihre bedienbaren Felder an ---------- */
const U = { w: [], m: [], tx: 0, ty: 0, k: 1, an: true };
function feldAn(id, x, y, w, h, a) { if (id && U.an) U.w.push({ id, x: U.tx + x * U.k, y: U.ty + y * U.k, w: w * U.k, h: h * U.k, druck: a && a.druck, dreh: a && a.dreh, name: a && a.name }); }
/* Aktion: Funktion = [ENTER], Objekt = {druck, dreh} */
const akt = a => typeof a === 'function' ? { druck: a } : a || {};
const STIL = {
  g: ['#8f8a88', '#d5d0ce', '#fff'], d: ['#151515', '#777', '#8d8d8d'], w: ['#fff', '#fff', '#e8641e'], k: ['#fff', '#fff', '#000'], c: ['#1c1a19', '#bbb', '#eee'], r: ['#d22', '#f99', '#fff'],
  y: ['#f2d21c', '#fff', '#000'], n: ['#5fbf4a', '#d6f5cc', '#052'], o: ['#d9622b', '#f0b090', '#fff'], b: ['#2b3bab', '#8f9ae0', '#fff'], x: ['#000', '#ddd', '#fff'], p: ['#c44b57', '#f0b0b6', '#fff'], t: ['none', 'none', '#fff']
};
/* Schaltfläche, "|" trennt zwei Zeilen */
function B(id, x, y, w, h, l, st = 'g', a, max = 18) {
  feldAn(id, x, y, w, h, akt(a)); const [f, e, c] = STIL[st], z = String(l).split('|').filter((q, i) => q || !i), lang = z.reduce((p, q) => p.length > q.length ? p : q, '');
  const sz = Math.min(passt(lang, w, max), (h - 1) / z.length * (z.length > 1 ? 1.12 : 1.1)), lh = sz * .78, y0 = y + h / 2 + sz * .29 - (z.length - 1) * lh / 2;
  return R(x, y, w, h, f, e, 1, 3) + z.map((t, i) => T(x + w / 2, +(y0 + i * lh).toFixed(1), t, +sz.toFixed(1), c)).join('');
}
const chip = (id, x, y, w, l, a, h = 17) => { feldAn(id, x, y, w, h, akt(a)); return R(x, y, w, h, '#2b3bab', '#8f9ae0') + TF(x + w / 2 + 4, y + h - 3, l, w - 8, 17) + `<path d="M${x + 3} ${y + h / 2 - 3}h7l-3.5 5z" fill="#fff"/>`; };
/* Drehregler: p = {n: 0..1, dreh, druck} oder Zahl */
function dial(id, x, y, r, col, p) {
  const v = typeof p === 'number' ? p : p.n; if (typeof p === 'object') feldAn(id, x - r, y - r, 2 * r, 2 * r, p);
  const a = (135 + 270 * klemm(v, 0, 1)) * Math.PI / 180;
  return C(x, y, r, col) + `<line x1="${(x + Math.cos(a) * r * .2).toFixed(1)}" y1="${(y + Math.sin(a) * r * .2).toFixed(1)}" x2="${(x + Math.cos(a) * r).toFixed(1)}" y2="${(y + Math.sin(a) * r).toFixed(1)}" stroke="#fff" stroke-width="${r > 10 ? 3 : 2}"/>`;
}
const feld = (id, x, y, w, h, l, a, c = '#fff', an = 'middle') => { feldAn(id, x, y, w, h, akt(a)); return R(x, y, w, h, '#000', '#ddd') + TF(an === 'start' ? x + 6 : x + w / 2, y + h / 2 + 6, l, w, Math.min(20, h * .95), c, an); };
/* Pegelanzeige: fn liefert dBFS, wird laufend nachgeführt. art 'gr' = Absenkung von oben */
function meter(x, y, w, h, fn, art = '') { const i = U.m.length; U.m.push({ fn, x, y, w, h, art }); return R(x, y, w, h, '#000', '#555', 1, 0) + `<rect data-m="${i}" x="${x + 1}" y="${y + 1}" width="${w - 2}" height="0" fill="${art === 'gr' ? '#e8641e' : '#5fbf4a'}"/>` + (art === 'gr' ? '' : `<rect data-c="${i}" x="${x}" y="${y}" width="${w}" height="4" fill="#300"/><rect data-h="${i}" x="${x + 1}" y="${y + h}" width="${w - 2}" height="2" fill="#fff" opacity="0"/>`); }
const mikro = (x, y) => `<g transform="translate(${x},${y}) rotate(40)" fill="none" stroke="#e9e4ff" stroke-width="2"><circle cx="0" cy="-10" r="6.5" fill="#e9e4ff" fill-opacity=".35"/><path d="M-6-6h12M-4-3l2 17h4l2-17z"/></g>`;
const SYMBOLE = ['Vocal', 'Kick', 'Snare', 'Tom', 'HiHat', 'Drum', 'Bass', 'E.Guitar', 'A.Guitar', 'Piano', 'Keys', 'Strings', 'Brass', 'Choir', 'Monitor', 'Main'];
const symbol = (i, x, y) => i === 0 ? mikro(x, y) : C(x, y, 13, 'none', '#e9e4ff', 2) + TF(x, y + 5, SYMBOLE[i].replace('.', '').slice(0, 4), 28, 14);
const FARBEN = ['#2b36a8', '#d9622b', '#5fbf4a', '#c03a8a', '#8a4a98', '#b89a1c', '#37a8dc', '#777'];
const reiter = l => R(0, 44, 564, 380, '#2a2321', 'none', 0, 0) + R(4, 46, Math.max(90, l.length * 9 + 14), 19, '#5a5452', '#aaa') + T(11, 61, l, 18, '#fff', 'start');
const kasten = (x, y, w, h, t, f = '#3a3331') => R(x, y, w, h, f, '#cfcac8') + (t ? T(x + 8, y + 15, t, 17, '#fff', 'start') : '');
const frage = (x, y, a, b, w = 400) => C(x, y, 13, '#2e9a3c', '#fff', 1) + T(x, y + 7, '?', 21) + TF(x + 24, y - 1, a, w, 18, '#fff', 'start') + (b ? TF(x + 24, y + 14, b, w, 18, '#fff', 'start') : '');
const raute = (x, y, an) => `<path d="M${x} ${y - 5}l5 5-5 5-5-5z" fill="${an ? '#5fe04a' : '#222'}"/>`;
const schloss = (x, y) => R(x - 5, y - 1, 10, 8, '#fff', 'none', 0, 1) + `<path d="M${x - 3} ${y - 1}v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#fff" stroke-width="2"/>`;

/* EQ-Kurve aus denselben Filterformeln wie der Signalweg */
function eqKurve(werte, x, y, w, h, ein = true, gross = false) {
  const n = werte.length, pts = werte.map((g, i) => [x + i / (n - 1) * w, y + h / 2 - klemm(g, -20, 20) / 20 * h / 2]), d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  let s = R(x, y, w, h, '#050505', '#888', 1, 0); for (let i = 1; i < 4; i++) s += L(x, y + h * i / 4, x + w, y + h * i / 4, '#444');[50, 100, 200, 500, 1000, 2000, 5000, 10000].forEach(f => { const u = x + Math.log10(f / 20) / 3 * w; s += L(u, y, u, y + h, f === 100 || f === 1000 || f === 10000 ? '#666' : '#333'); });
  return s + (ein ? `<path d="${d}L${x + w} ${y + h / 2}L${x} ${y + h / 2}Z" fill="#5fbf4a" opacity=".75"/>` : '') + `<path d="${d}" fill="none" stroke="${ein ? '#8df07a' : '#777'}" stroke-width="2"/>`;
}

/* ================= BEDIENFELD ================= */
const treff = (id, x, y, w, h, n, rolle = 'button') => `<rect class="hit" data-t="${id}" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent" tabindex="0" role="${rolle}" aria-label="${esc(n)}"${rolle === 'slider' ? ' aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"' : ''}/>`;
let TREFF = '';
function btn(id, x, y, w, h, t) { TREFF += treff(id, ...(t || [x - 5, y - 6, w + 10, h + 20]), tname(id)); return R(x, y, w, h, '#17191d', '#9aa2ae', 1.3, 3, 'b_' + id) + R(x + w / 2 - 7, y + 4, 14, 4, '#000', 'none', 0, 1, 'l_' + id); }
function knopf(id, x, y, r) { TREFF += treff(id, x - r - 9, y - r - 6, 2 * r + 18, 2 * r + 12, tname(id), 'slider'); return C(x, y, r + 3, '#1c1e22') + C(x, y, r, '#4b505a', '#aab2be', 1.5) + `<g id="k_${id}" transform="rotate(0 ${x} ${y})">` + L(x, y, x - r * .6, y + r * .6, '#fff', 2.5) + '</g>'; }
const gruppe = (x, y, w, h, t) => R(x, y, w, h, 'none', '#727a87', 1, 7) + P(x + w / 2, y + 13, t, 12, '#c3cad3');
function bedienfeld() {
  TREFF = ''; let s = R(0, 0, 1000, 640, '#33373e', 'none', 0, 0) + gruppe(10, 6, 136, 206, 'DISPLAY ACCESS');
  [['scene', 'SCENE MEMORY'], ['mon', 'MONITOR'], ['setup', 'SETUP'], ['chjob', 'CHANNEL JOB'], ['rec', 'RECORDER'], ['meter', 'METER'], ['r14', 'RACK 1-4'], ['r58', 'RACK 5-8']].forEach((d, i) => { const x = 22 + (i % 2) * 66, y = 24 + Math.floor(i / 2) * 47; s += btn(d[0], x + 8, y, 34, 20, [x - 8, y - 4, 66, 46]) + P(x + 25, y + 32, d[1], 8.6); });
  s += gruppe(10, 218, 136, 112, 'LAYER') + btn('l1', 28, 238, 38, 20, [12, 232, 66, 46]) + P(47, 271, '1-16') + btn('l17', 92, 238, 38, 20, [78, 232, 66, 46]) + P(111, 271, '17-32') + btn('master', 28, 284, 38, 20, [12, 279, 66, 50]) + P(47, 317, 'MASTER') + btn('custom', 92, 284, 38, 20, [78, 279, 66, 50]) + P(111, 315, 'CUSTOM', 9.5) + P(111, 325, 'FADER', 9.5);
  s += gruppe(152, 6, 102, 324, 'MIX/MATRIX'); for (let i = 0; i < 16; i++) { const x = 163 + (i % 2) * 46, y = 24 + Math.floor(i / 2) * 37; s += btn('mm' + (i + 1), x, y, 34, 20, [x - 7, y - 3, 46, 37]) + P(x + 17, y + 32, i + 1, 11); }
  s += P(276, 20, 'LS9-16 Simulator', 13, '#aab2be', 'start') + R(266, 28, 296, 240, '#111317', '#8a929e', 5, 6) + '<g id="mini" class="sf" transform="translate(280,47) scale(.475)"></g>' + treff('display', 266, 28, 296, 240, 'Display vergrößern');
  for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) s += R(574 + j * 11, 30 + i * 10, 8, 7, i < 2 ? '#5a2222' : i < 6 ? '#57501c' : '#1d4a2e', 'none', 0, 1, `lr${j}_${i}`);
  s += P(584, 284, 'L   R', 11) + btn('cueclr', 571, 293, 26, 18, [564, 286, 40, 46]) + P(584, 321, 'CUE', 9) + P(584, 330, 'CLEAR', 9);
  s += gruppe(606, 6, 190, 324, 'SELECTED CHANNEL') + P(642, 32, 'HA GAIN', 10.5) + knopf('ha', 642, 52, 13) + P(642, 82, 'PAN', 10.5) + knopf('pan', 642, 102, 13) + P(642, 132, 'SELECTED SEND', 10.5) + knopf('send', 642, 154, 15) + P(738, 32, 'DYNAMICS 1', 10.5) + knopf('dy1', 738, 66, 14) + P(738, 120, 'DYNAMICS 2', 10.5) + knopf('dy2', 738, 154, 14);
  s += R(660, 178, 128, 146, 'none', '#727a87', 1, 6) + P(672, 192, 'EQ', 11) + knopf('q', 704, 204, 12) + P(704, 229, 'Q', 10) + knopf('freq', 684, 250, 12) + P(690, 275, 'FREQUENCY', 8.5) + knopf('gain', 704, 298, 12) + P(704, 322, 'GAIN', 9.5);
  [['high', 'HIGH'], ['hmid', 'HIGH MID'], ['lmid', 'LOW MID'], ['low', 'LOW']].forEach((e, i) => { s += btn(e[0], 744, 188 + i * 34, 32, 17, [728, 183 + i * 34, 60, 34]) + P(759, 215 + i * 34, e[1], 9.5); });
  s += btn('home', 616, 296, 36, 18, [608, 284, 50, 45]) + P(634, 323, 'HOME', 10);
  s += btn('dec', 822, 44, 36, 20, [804, 24, 66, 46]) + P(840, 39, 'DEC') + btn('inc', 934, 44, 36, 20, [922, 24, 58, 46]) + P(952, 39, 'INC') + btn('up', 878, 78, 36, 20, [872, 62, 48, 38]) + btn('left', 836, 108, 36, 20, [820, 96, 54, 44]) + btn('right', 920, 108, 36, 20, [918, 105, 60, 38]) + btn('down', 878, 132, 36, 20, [872, 126, 48, 38]) + P(896, 123, '◂ ▴▾ ▸', 12, '#9aa4b1');
  s += C(896, 228, 60, '#1c1e22', '#aab2be', 2) + C(896, 228, 50, '#31353d') + '<g id="k_wheel">' + C(896, 194, 12, '#15171b', '#666e7a', 1.5) + '</g>' + treff('wheel', 836, 166, 122, 124, 'Wählrad', 'slider') + btn('enter', 806, 292, 40, 20, [800, 282, 62, 48]) + P(826, 325, 'ENTER', 11);
  s += R(984, 60, 12, 44, '#0a0b0d', '#aab2be', 1.5, 2, 'usbstick') + P(976, 54, 'USB', 10) + treff('usb', 978, 50, 22, 60, 'USB-Stick einstecken oder abziehen');
  for (let i = 0; i < 17; i++) {
    const st = i === 16, x = st ? 820 : 14 + i * 49, n = st ? 'st' : i + 1;
    s += btn('sel' + n, x + 8, 346, 30, 17, [x - 1, 340, 49, 37]) + P(x + 23, 374, 'SEL', 9.5) + btn('cue' + n, x + 8, 380, 30, 15, [x - 1, 377, 49, 32]) + P(x + 23, 405, 'CUE', 9.5);
    for (let k = 0; k < 6; k++) s += R(x + 14, 411 + k * 6, 8, 4, '#1d3a28', 'none', 0, 1, `v${n}_${k}`) + P(x + 31, 415 + k * 6, ['0', '-6', '-12', '-18', '-30', '-60'][k], 6.5, '#9aa2ae');
    s += btn('on' + n, x + 8, 452, 30, 19, [x - 1, 447, 49, 39]) + P(x + 23, 482, 'ON', 10) + R(x + 21, 490, 4, 112, '#050608');
    ['10', '0', '10', '30', '50', '∞'].forEach((t, k) => { const y = 503 + (1 - [1, .75, .5, .25, .1, 0][k]) * 84; s += R(x + 8, y, 9, 1, '#8a929e') + R(x + 29, y, 9, 1, '#8a929e') + P(x + 3, y + 2.5, t, 6, '#9aa2ae'); });
    s += `<g id="f${n}">` + R(x + 11, 0, 24, 30, st ? '#c85050' : '#2a2d33', '#e6e9ee', 1.2, 3) + R(x + 11, 14, 24, 2, '#fff') + '</g>' + treff('fader' + n, x - 1, 487, 49, 121, 'Fader ' + (st ? 'STEREO' : n), 'slider');
    s += R(x + 3, 610, 40, 22, '#f2f4f6', 'none', 0, 2, 'nb' + n) + `<text class="pf" id="n${n}" x="${x + 23}" y="625" font-size="12" fill="#111" text-anchor="middle"></text>`;
  }
  s += gruppe(874, 336, 120, 112, 'ST IN') + gruppe(874, 452, 120, 184, 'USER DEFINED KEYS');
  for (let j = 0; j < 2; j++) {
    const x = 888 + j * 56, n = 'si' + (j + 1);
    s += btn('sel' + n, x, 354, 32, 15, [x - 12, 349, 56, 31]) + P(x + 16, 378, 'SEL', 8.5) + btn('on' + n, x, 382, 32, 15, [x - 12, 380, 56, 28]) + P(x + 16, 406, 'ON', 8.5) + knopf('enc' + n, x + 16, 424, 9) + `<text class="pf" id="n${n}" x="${x + 16}" y="445" font-size="8" fill="#dde2e8" text-anchor="middle"></text>`;
    for (let k = 0; k < 6; k++) { const nr = k * 2 + j + 1; s += btn('ud' + nr, x, 470 + k * 27, 32, 15, [x - 12, 467 + k * 27, 56, 27]) + P(x + 16, 493 + k * 27, nr, 8.5); }
  }
  return s + '<g id="treffer">' + TREFF + '</g>';
}
const TNAME = {
  scene: 'SCENE MEMORY', mon: 'MONITOR', setup: 'SETUP', chjob: 'CHANNEL JOB', rec: 'RECORDER', meter: 'METER', r14: 'RACK 1-4', r58: 'RACK 5-8', l1: 'LAYER 1-16', l17: 'LAYER 17-32', master: 'LAYER MASTER', custom: 'LAYER CUSTOM FADER', cueclr: 'CUE CLEAR',
  ha: 'HA GAIN', pan: 'PAN', send: 'SELECTED SEND', dy1: 'DYNAMICS 1', dy2: 'DYNAMICS 2', q: 'EQ Q', freq: 'EQ FREQUENCY', gain: 'EQ GAIN', high: 'EQ HIGH', hmid: 'EQ HIGH MID', lmid: 'EQ LOW MID', low: 'EQ LOW', home: 'HOME', dec: 'DEC', inc: 'INC', wheel: 'Wählrad', enter: 'ENTER', up: 'Cursor hoch', down: 'Cursor runter', left: 'Cursor links', right: 'Cursor rechts'
};
function tname(k) { if (TNAME[k]) return TNAME[k]; const m = k.match(/^(sel|cue|on|fader|enc|mm|ud)(.*)$/); if (!m) return k; const z = m[2] === 'st' ? 'STEREO' : m[2].replace(/^si/, 'ST IN '); return { sel: 'SEL ', cue: 'CUE ', on: 'ON ', fader: 'Fader ', enc: 'Regler ', mm: 'MIX/MATRIX ', ud: 'USER DEFINED KEY ' }[m[1]] + z; }
