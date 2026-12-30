/* Seiten 1: Kanalansicht, Sends, HA, Patch, Pan, Insert, EQ, Dynamik */
'use strict';
function waehle(k) { if (Z.sel === k) return; Z.sel = k; if (istEin(k) || !istEin(k) && Z.mm > 8) Z.mm = Z.mm || 0; const p = oben(); if (p && p.kanal) p.kanal(k); if (Z.admin && profil().pref.cuesel) 0; neu(); }
const block8 = k => { const l = k.startsWith('SI') ? SIS : k[0] === 'C' ? CHS : istMx(k) ? MXS : istMt(k) ? MTS : ['STL', 'STR', 'MONO'], i = Math.floor(l.indexOf(k) / 8) * 8; return l.slice(i, i + 8); };
const schalt = (k, p) => () => setz(k, p, !hole(k, p));
const mutePat = () => { };
/* Send-Regler eines Kanals zu Bus b, berücksichtigt Stereobusse und FIXED */
function sendP(k, b) {
  const n = nrVon(b), pb = paarBus(b), st = pb.stereo, ug = b.slice(0, 2) + (n % 2 ? n : n - 1), g = b.slice(0, 2) + (n % 2 ? n + 1 : n), fix = istMx(b) && pb.typ === 2;
  const an = () => { const v = !hole(k, `sends.${b}.on`); (st ? [ug, g] : [b]).forEach(x => setz(k, `sends.${x}.on`, v)); }, on = hole(k, `sends.${b}.on`);
  if (fix) return { fix, on, druck: an, an }; if (st && n % 2) return { ...par(k, `sends.${ug}.pan`, 'pan'), pan: true, on, druck: an, an };
  return { ...par(k, `sends.${b}.l`, 'fader'), on, druck: an, an };
}
const setzPre = (k, b, v) => { (paarBus(b).stereo ? [b.slice(0, 2) + (nrVon(b) - (nrVon(b) % 2 ? 0 : 1)), b.slice(0, 2) + (nrVon(b) + (nrVon(b) % 2 ? 1 : 0))] : [b]).forEach(x => setz(k, `sends.${x}.pre`, v)); };
const BUSF = ['#9c2f66', '#9c2f66', '#3c6fc0', '#3c6fc0', '#37a8dc', '#37a8dc', '#8a4a98', '#8a4a98'];

/* ---------- SELECTED CH VIEW ---------- */
seite('view', null, () => {
  const k = Z.sel, c = K(k), ein = istEin(k), mt = istMt(k), leer = (x, y, r = 16) => C(x, y, r, 'none', '#3c4cc0', 2);
  let s = kopf() + R(2, 46, 157, 376, '#2b3c66', '#fff') + chip('send', 5, 49, 54, 'SEND', sendFenster) + T(104, 63, ein ? 'To MIX' : mt ? 'From MIX' : 'To MTRX', 18, '#cfd8ff');
  for (let i = 0; i < 16; i++) {
    const x = i % 2 ? 118 : 42, y = 84 + Math.floor(i / 2) * 43.5; if (!ein && !mt && i >= 8) { s += C(x, y, 11, 'none', '#7a86b0', 1.5); continue; }
    const q = mt ? MXS[i] : k, b = mt ? k : (ein ? MXS : MTS)[i], p = sendP(q, b), nr = T(x + (i % 2 ? -21 : 21), y + 5, i + 1, 17);
    if (p.fix) { s += B('send' + (i + 1), x - 15, y - 8, 30, 18, 'ON', p.on ? 'w' : 'd', p.an) + nr; continue; }
    s += dial('send' + (i + 1), x, y, 11, !p.on ? '#777' : BUSF[Math.floor(i / 2)], p) + nr + T(x, y + 26, p.t, 16);
    if (hole(q, `sends.${b}.pre`) && !p.pan) s += R(i % 2 ? 133 : 4, y - 7, 24, 13, '#fff', 'none', 0, 1) + T(i % 2 ? 145 : 16, y + 4, 'PRE', 14, '#000');
  }
  s += R(161, 46, 112, 82, '#000', '#fff') + chip(ein ? 'ha' : 'patch', 163, 49, ein ? 44 : 62, ein ? 'HA' : 'PATCH', haPatch) + B('port', 165, 68, 52, 32, ein ? portT(c.port) : portT(portsVon(k)[0]), 'g', patchName, 17);
  if (ein) { const h = haVon(k), g = parGain(k); s += R(165, 106, 26, 16, h && h.v48 ? '#d22' : '#1d2670', '#556') + T(178, 119, '48V', 15, h && h.v48 ? '#fff' : '#889') + R(194, 106, 22, 16, c.ph ? '#e8841e' : '#1d2670', '#556') + T(205, 119, 'ø', 16, c.ph ? '#fff' : '#889') + (h ? dial('gain', 246, 84, 17, '#8d8885', g) + T(246, 120, g.t, 17) : leer(246, 84)); } else s += leer(249, 95);
  s += R(161, 130, 112, 80, '#000', '#fff') + chip('panp', 163, 133, 48, 'PAN', toStereo);
  if (mt || k === 'MONO') s += leer(217, 178); else { if (!istSt(k)) s += c.lcr ? B('lcr', 166, 156, 50, 19, 'LCR', c.st ? 'k' : 'd', schalt(k, 'st')) + (p => dial('csr', 178, 192, 9, '#8d8885', p) + T(203, 197, p.t, 15))(par(k, 'csr', 'csr')) : B('st', 166, 155, 50, 18, 'ST', c.st ? 'p' : 'd', schalt(k, 'st')) + B('mono', 166, 180, 50, 18, 'MONO', c.mono ? 'y' : 'd', schalt(k, 'mono')); const p = par(k, 'pan', 'pan'); s += T(245, 158, istSt(k) ? 'BAL' : 'PAN', 16) + dial('pan', 245, 178, 16, '#d05a68', p) + T(245, 207, p.t, 17); }
  s += dynKurz(k, 1, 46, 82) + (ein ? dynKurz(k, 2, 130, 80) : R(275, 130, 285, 80, '#000', '#fff') + leer(304, 178));
  s += R(161, 212, 267, 210, '#000', '#fff') + chip('eq', 163, 215, 48, 'EQ', eqFenster) + B('eqon', 166, 235, 54, 15, 'ON', c.eqon ? 'w' : 'd', schalt(k, 'eqon'), 16) + eqKurve(eqWerte(k, 41), 235, 214, 191, 54, c.eqon) + R(163, 270, 58, 150, '#241c38');
  if (ein) { const p = par(k, 'hpf', 'hpf'); s += dial('hpf', 192, 330, 14, '#8fc7c2', p) + T(192, 362, p.t, 17) + B('hpfon', 168, 374, 48, 16, 'HPF', c.hpfon ? 'w' : 'd', schalt(k, 'hpfon'), 16); } else s += leer(192, 348);
  s += R(222, 270, 14, 150, '#3a2c66') + T(229, 303, 'Q', 17) + T(229, 345, 'F', 17) + T(229, 391, 'G', 17);
  ['LOW', 'L-MID', 'H-MID', 'HIGH'].forEach((l, i) => { const x = 260 + i * 47, e = c.eq[i], a = Z.band === i, pf = /pf/.test(e.t); if (a) s += R(x - 23, 270, 46, 14, '#9fe0e0') + R(x - 23, 270, 46, 150, 'none', '#9fe0e0'); const [q, f, g] = bandP(k, i); s += T(x, 282, l, 16, a ? '#000' : '#fff') + dial(e.t ? '' : 'q' + i, x, 298, 12, '#3c9a94', e.t ? 0 : q) + T(x, 325, e.t ? (pf ? e.t.toUpperCase() : 'SHELF') : q.t, 16, e.t ? '#ffd21f' : '#fff') + dial('f' + i, x, 340, 12, '#3c9a94', f) + T(x, 366, f.t, 17) + dial('g' + i, x, 386, 15, '#3c9a94', g) + T(x, 416, g.t, 17); });
  s += R(430, 212, 64, 36, '#000', '#fff') + chip('insert', 432, 214, 60, 'INSERT', insertFenster, 14) + B('inson', 436, 231, 52, 13, 'ON', c.ins.on ? 'w' : 'd', schalt(k, 'ins.on'), 15) + R(496, 212, 64, 36, '#000', '#fff') + chip('safe', 498, 214, 60, 'SAFE', () => geheZu('safe'), 14) + B('safeon', 502, 231, 52, 13, 'ON', c.rs.on ? 'w' : 'd', () => rsSchalt(k), 15);
  s += R(430, 250, 64, 34, '#000', '#fff') + (ein ? chip('direct', 432, 252, 60, 'DIRECT', directFenster, 14) + B('diron', 436, 268, 52, 13, 'ON', c.dir.on ? 'w' : 'd', schalt(k, 'dir.on'), 15) : T(462, 272, 'DIRECT', 15, '#667'));
  const fp = par(k, 'fader', 'fader'), fy = 384 - c.fader * 88; feldAn('fader', 440, fy - 5, 27, 11, fp); s += R(430, 286, 64, 136, '#000', '#fff') + R(451, 293, 5, 92, '#222', '#999') + ['10', '0', '-10', '-30', '-∞'].map((v, i) => T(480, 299 + i * 21.5, v, 15)).join('') + R(440, fy - 5, 27, 11, '#fff', '#000') + R(437, 389, 50, 14, '#000', '#aaa') + T(462, 401, fp.t, 16) + B('chon', 436, 406, 52, 13, 'ON', c.on ? 'w' : 'd', schalt(k, 'on'), 15);
  s += R(496, 250, 64, 172, '#000', '#fff') + chip('mute', 498, 253, 60, 'MUTE', () => geheZu('mute'), 14) + (c.msafe ? R(500, 270, 56, 12, '#5fbf4a') + T(528, 281, 'SAFE', 14, '#052') : ''); for (let i = 1; i <= 8; i++) s += B('mute' + i, 506, 267 + i * 17, 44, 14, i, c.mute.includes(i) ? 'r' : 'x', () => muteZu(k, i), 15);
  return s;
}, { start: 'gain' });
const muteZu = (k, g) => { const m = K(k).mute; setz(k, 'mute', m.includes(g) ? m.filter(x => x !== g) : [...m, g].sort()); };
const rsSchalt = k => { const v = !K(k).rs.on; K(k).rs.on = v; const p = partner(k); if (p) K(p).rs.on = v; };
function bandP(k, i) { const e = K(k).eq[i], pf = /pf/.test(e.t), z = { nach: 0 }; const mark = p => ({ ...p, dreh: n => { Z.band = i; p.dreh(n); } }), an = () => setz(k, `eq.${i}.an`, !e.an); return [mark(par(k, `eq.${i}.q`, 'q')), mark(par(k, `eq.${i}.f`, 'f')), pf ? { n: e.an ? 1 : 0, t: e.an ? 'ON' : 'OFF', dreh: n => { Z.band = i; setz(k, `eq.${i}.an`, n > 0); }, druck: an } : mark(par(k, `eq.${i}.g`, 'g'))]; }
function dynKurz(k, nr, y, h) {
  const d = K(k)['d' + nr], D2 = 'd' + nr, tp = parThr(k, nr); let s = R(275, y, 285, h, '#000', '#fff') + chip('dyna' + nr, 277, y + 3, 62, 'DYNA' + nr, () => dynFenster(nr)) + B('dyna' + nr + 'on', 344, y + 3, 42, 15, 'ON', d.on ? 'w' : 'd', schalt(k, D2 + '.on'), 16) + TF(405, y + 15, d.typ, 36, 14, '#cde') + meterQ(425, y + 4, 130, 6, () => pegel(k, 'DYN' + nr)) + meterQ(425, y + 11, 130, 5, () => gr(k, nr), 'gr');
  s += T(304, y + 34, 'THRESH', 15) + dial('thr' + nr, 304, y + 51, 14, '#77716e', tp) + T(304, y + h - 4, tp.t, 16); DTYP[d.typ].p.forEach((p, i, a) => { const x = 304 + (i + 1) * (a.length > 4 ? 46 : 54), q = par(k, D2 + '.' + p[0], p[2]); s += T(x, y + 32, p[1].replace('ATTACK', 'ATK').replace('RELEASE', 'REL').replace('OUT GAIN', 'GAIN'), 15) + dial('', x, y + 51, 11, '#2c2c2c', q.n) + C(x, y + 51, 11, 'none', '#ddd') + T(x, y + h - 4, q.t, 16); }); return s;
}
const parThr = (k, nr) => par(k, `d${nr}.thr`, K(k)['d' + nr].typ === 'GATE' ? 'thrG' : 'thr');
/* waagerechter Pegel */
function meterQ(x, y, w, h, fn, art = 'q') { const i = U.m.length; U.m.push({ fn, x, y, w, h, art: art === 'gr' ? 'qgr' : 'q' }); return R(x, y, w, h, '#000', '#777', .7, 0) + `<rect data-m="${i}" x="${x + .5}" y="${y + .5}" height="${h - 1}" width="0" fill="${art === 'gr' ? '#e8641e' : '#5fbf4a'}"/>`; }

/* ---------- 8-Kanal-Fenster ---------- */
const FK = { kanal() { } };
function kopf8(l, y = 21) { return l.map((k, i) => { const x = 3 + i * 58, on = k === Z.sel; feldAn('', 0, 0, 0, 0); return R(x, y, 57, 15, on ? '#fff' : '#111') + TF(x + 28, y + 12, titel(k), 56, 16, on ? '#000' : '#fff') + R(x, y + 15, 57, 15, chFarbe(k)) + TF(x + 28, y + 27, chName(k), 56, 16) + (i ? L(x - .5, y, x - .5, 218, '#9a9492') : ''); }).join(''); }
function sendFenster() {
  const zuMix = () => istEin(Z.sel); if (istEin(Z.sel) && !Z.mm) Z.mm = 1;
  auf({ id: 'send', titel: () => zuMix() ? `SEND [to MIX ${Z.mm || 1}]` : istMt(Z.sel) ? `SEND [to ${titel(Z.sel)}]` : `SEND [from ${titel(Z.sel)}]`, g: [12, 56, 1.15, 470, 290], cur: 'level' + block8(Z.sel).indexOf(Z.sel), quelle: 0, inhalt(p) {
    const ein = zuMix(), mt = istMt(Z.sel), ql = mt ? [MXS.slice(0, 8), MXS.slice(8), ['STL', 'STR', 'MONO']][p.quelle] : ein ? block8(Z.sel) : null, b0 = ein ? 'MX' + (Z.mm || 1) : Z.sel; let c = '';
    if (ql) c += B('allpre', 300, 4, 66, 16, 'ALL PRE', 'g', () => (ein ? EIN : AUS.filter(k => K(k).sends[b0])).forEach(k => setzPre(k, b0, true))) + B('allpost', 370, 4, 72, 16, 'ALL POST', 'g', () => (ein ? EIN : AUS.filter(k => K(k).sends[b0])).forEach(k => setzPre(k, b0, false)));
    if (ql) c += (mt ? ['MIX|1-8', 'MIX|9-16', 'ST/|MONO'].map((l, i) => B('q' + i, 8 + i * 40, 24, 37, 28, l, p.quelle === i ? 'w' : 'd', () => p.quelle = i, 15)).join('') : '') + R(130, 23, 214, 32, '#1c1a19') + T(178, 45, '↑ SEND TO', 17) + R(228, 25, 112, 28, chFarbe(b0)) + T(233, 37, titel(b0), 16, '#fff', 'start') + T(233, 50, chName(b0), 17, '#fff', 'start') + kopf8(ql, 57);
    else c += kopf8(MTS, 21);
    (ql || MTS).forEach((q, i) => { const k = ql ? q : Z.sel, b = ql ? b0 : q, x = 3 + i * 58, y = ql ? 93 : 57, sp = sendP(k, b), pre = hole(k, `sends.${b}.pre`); c += (sp.fix ? '' : B('pre' + i, x + 8, y, 40, 17, 'PRE', pre ? 'k' : 'd', () => setzPre(k, b, !pre), 16)) + B('on' + i, x + 8, y + 23, 40, 19, 'ON', sp.on ? 'w' : 'd', sp.an); if (!sp.fix) c += T(x + 28, y + (ql ? 66 : 114), sp.pan ? 'PAN' : 'LEVEL', 16) + dial('level' + i, x + 28, y + (ql ? 88 : 135), 15, sp.on ? '#a0306a' : '#777', sp) + T(x + 28, y + (ql ? 116 : 161), sp.t, 16); });
    if (!ql) c += R(130, 224, 214, 38, '#1c1a19') + T(178, 248, '↑ SEND FROM', 16) + R(228, 227, 112, 32, chFarbe(Z.sel)) + T(233, 241, titel(Z.sel), 17, '#fff', 'start') + T(233, 256, chName(Z.sel), 18, '#fff', 'start');
    return c + close(205, 267);
  } });
}
/* ---------- Port-Auswahl ---------- */
const reihe8 = (l, f = portT) => l.map(w => ({ w, t: f(w) }));
const EINTABS = () => [{ t: 'IN1-16', felder: reihe8(INS16) }, { t: 'SLOT', felder: reihe8(SLOTS) }, { t: 'RACK', felder: [null, null, null, null, null, null, null, null, ...[5, 6, 7, 8].flatMap(r => Z.rack[r].t === 'fx' ? ['L', 'R'].map(s => ({ w: 'FX' + r + s, t: 'FX' + r + '|' + s })) : [null, null])] }, { t: '2TR IN/|PB OUT', felder: [...reihe8(['2TRL', '2TRR']), null, null, ...reihe8(['PBL', 'PBR']), null, null, { w: null, t: '----' }] }];
const AUSTABS = (rack = false) => [{ t: 'OMNI/|2TR OUT', felder: [...reihe8(OMNIS), ...Array(8).fill(null), ...reihe8(['2TRL', '2TRR'], p => '2TR|OUT ' + p[3]), ...Array(5).fill(null), { w: null, t: '----' }] }, { t: 'SLOT', felder: reihe8(SLOTS) }, { t: 'RACK', felder: rack ? [5, 6, 7, 8].flatMap(r => Z.rack[r].t === 'fx' ? ['L', 'R'].map(s => ({ w: 'FX' + r + s, t: 'FX' + r + '|IN ' + s })) : [null, null]) : [] }, { t: 'REC IN', felder: [{ w: 'RECL', t: 'REC|IN L' }, { w: 'RECR', t: 'REC|IN R' }] }];
function eingangPatch(k, w) { if (!recht('ip')) return melden('INPUT PATCH ist für diesen Benutzer gesperrt.'); bestaetige(profil().pref.patch && w !== K(k).port, 'PATCH CONFIRMATION', `${titel(k)} ← ${portT(w).replace('|', ' ')}?`, () => { K(k).port = w; Z.szene.geaendert = true; if (/^PB/.test(w || '')) Z.rec[w === 'PBL' ? 'outL' : 'outR'] = k;['outL', 'outR'].forEach(s => { if (Z.rec[s] === k && !/^PB/.test(w || '')) Z.rec[s] = null; }); }); }
function ausgangPatch(p, q) { if (!recht('op_')) return melden('OUTPUT PATCH ist für diesen Benutzer gesperrt.'); const alt = Z.aus[p]; bestaetige(alt && alt !== q && q && profil().pref.steal, 'STEAL PATCH', `${portT(p).replace('|', ' ')} is used by ${quelleT(alt).replace('|', ' ')}. Change?`, () => bestaetige(profil().pref.patch, 'PATCH CONFIRMATION', 'Change patch?', () => legeAus(p, q))); }
const inPort = k => auswahl('INPUT PORT SELECT', () => `[${titel(k).replace(' ', '')}] : ${portT(K(k).port).replace('|', ' ')}`, EINTABS(), { aktuell: () => K(k).port, belegt: w => w && EIN.some(z => K(z).port === w), waehle: w => eingangPatch(k, w) });
const busInRack = (k, w) => { const r = Z.rack[w[2]], s = w[3] === 'L' ? 'inL' : 'inR'; r[s] = r[s] === k ? null : k; Z.szene.geaendert = true; };
const outPort = (q, name) => auswahl('OUTPUT PORT SELECT', () => `[${name}] : ${portsVon(q).map(p => portT(p).replace('|', ' ')).join(', ') || '----'}`, AUSTABS(!/:|MON/.test(q)), { aktuell: () => { const p = portsVon(q); return p.length ? p[0] : null; }, belegt: w => w && (w.startsWith('FX') ? !!Z.rack[w[2]][w[3] === 'L' ? 'inL' : 'inR'] : !!Z.aus[w]), waehle: w => { if (!w) return portsVon(q).filter(p => !p.startsWith('REC')).forEach(p => legeAus(p, null)); if (w.startsWith('FX')) return busInRack(q, w); if (Z.aus[w] === q) return legeAus(w, null); ausgangPatch(w, q); } });
/* ---------- HA / PATCH ---------- */
function haPatch() {
  auf({ id: 'hapatch', titel: 'HA / PATCH', g: [12, 70, 1.15, 470, 250], cur: 'gain' + block8(Z.sel).indexOf(Z.sel), inhalt() {
    const l = block8(Z.sel), ein = istEin(Z.sel); let c = kopf8(l);
    l.forEach((k, i) => { const x = 3 + i * 58; if (!ein) { c += B('port' + i, x + 5, 55, 46, 32, portT(portsVon(k)[0]), 'g', () => { Z.sel = k; outPort(k, titel(k)); }, 17) + TF(x + 28, 104, portsVon(k).length > 1 ? `+${portsVon(k).length - 1} mehr` : '', 54, 14) + meter(x + 22, 112, 12, 96, () => pegel(k, 'POST ON')); return; } const h = haVon(k), g = parGain(k); c += B('port' + i, x + 5, 55, 46, 32, portT(K(k).port), 'g', () => { Z.sel = k; inPort(k); }, 17) + (h ? B('v48' + i, x + 7, 94, 42, 18, '+48V', h.v48 ? 'r' : 'd', () => setzHa(k, 'v48', !haVon(k).v48)) + T(x + 28, 132, 'GAIN', 16) + dial('gain' + i, x + 24, 154, 15, '#8d8885', g) + T(x + 28, 184, g.t, 17) : '') + meter(x + 45, 126, 8, 46, () => pegel(k, 'PRE HPF')) + B('ph' + i, x + 9, 192, 38, 18, 'ø', K(k).ph ? 'o' : 'd', schalt(k, 'ph')); });
    return c + close(205, 226);
  } });
}
/* ---------- PATCH / NAME ---------- */
function patchName() {
  const start = Z.sel; auf({ id: 'pname', titel: 'PATCH / NAME', g: [12, 50, 1.15, 470, 288], modus: 0, tab: 0, wert: chName(start), pos: chName(start).length, max: 8, cur: 'port', nach() { nameSetzen(Z.sel, this.wert); }, kanal(k) { this.wert = chName(k); this.pos = this.wert.length; }, get tippt() { return this.modus === 1; }, inhalt(p) {
    const k = Z.sel, ein = istEin(k), akt2 = ein ? K(k).port : portsVon(k)[0]; let c = R(133, 26, 53, 44, chFarbe(k)) + symbol(K(k).sym, 160, 47); feldAn('symbol', 133, 26, 53, 44, { druck: () => p.modus = p.modus === 2 ? 0 : 2 }); feldAn('name', 197, 46, 146, 23, { druck: () => p.modus = p.modus === 1 ? 0 : 1 });
    c += T(197, 39, titel(k).replace('MTRX', 'MATRIX '), 18, '#fff', 'start') + textFeld(p, 197, 46, 146, 23) + T(362, 54, '▶', 20) + R(380, 24, 82, 46, '#2a2624', '#fff') + T(421, 39, 'PATCH', 17) + B('port', 384, 46, 74, 19, portT(akt2).replace('|', ' '), 'g', () => p.modus = 0, 17);
    if (p.modus === 1) { c += tastenfeld(p, 78);['Vocal', 'Kick', 'Snare', 'Bass', 'Guitar', 'Keys', 'Mon', 'Sub'].forEach((v, i) => c += B('vor' + i, 8 + (i % 2) * 58, 26 + Math.floor(i / 2) * 12, 56, 11, v, 'c', () => { p.wert = v; p.pos = v.length; p.nach(); }, 13)); }
    else if (p.modus === 2) { c += T(14, 92, 'ICON SELECT', 17, '#fff', 'start'); FARBEN.forEach((f, i) => { feldAn('farbe' + i, 16 + i * 55, 98, 48, 22, { druck: () => { K(k).farbe = i; Z.szene.geaendert = true; } }); c += R(16 + i * 55, 98, 48, 22, f, K(k).farbe === i ? '#fff' : '#333', K(k).farbe === i ? 3 : 1); }); SYMBOLE.forEach((l, i) => c += B('sym' + i, 16 + (i % 8) * 55, 132 + Math.floor(i / 8) * 34, 48, 26, l, K(k).sym === i ? 'w' : 'c', () => { K(k).sym = i; Z.szene.geaendert = true; }, 16)); }
    else { const tb = ein ? EINTABS() : AUSTABS(true); c += T(20, 89, 'PORT SELECT', 17, '#fff', 'start') + TF(150, 89, `[${titel(k).replace(' ', '')}] : ` + (ein ? portT(akt2) : portsVon(k).map(portT).join(', ') || '----').replace(/\|/g, ' '), 300, 17, '#fff', 'start'); tb.forEach((t, i) => c += B('tab' + i, 15 + i * 72, 96, 62, 24, t.t, i === p.tab ? 'w' : 'd', () => p.tab = i, 16)); c += R(10, 124, 450, 136, 'none', '#cfcac8'); tb[p.tab].felder.forEach((f, i) => { if (!f) return; const x = 15 + (i % 8) * 55.5, y = 136 + Math.floor(i / 8) * 41, an = ein ? f.w === akt2 : f.w && (f.w.startsWith('FX') ? Z.rack[f.w[2]][f.w[3] === 'L' ? 'inL' : 'inR'] === k : Z.aus[f.w] === k); c += raute(x + 25, y - 6, f.w && (ein ? EIN.some(z => K(z).port === f.w) : f.w.startsWith('FX') ? Z.rack[f.w[2]][f.w[3] === 'L' ? 'inL' : 'inR'] : Z.aus[f.w])) + B('f' + i, x, y, 50, 27, f.t, an ? 'k' : 'd', () => { if (ein) eingangPatch(k, f.w); else if (!f.w) portsVon(k).forEach(q => legeAus(q, null)); else if (f.w.startsWith('FX')) busInRack(k, f.w); else if (Z.aus[f.w] === k) legeAus(f.w, null); else ausgangPatch(f.w, k); }, 16); }); }
    return c + close(205, 264);
  } });
}
const nameSetzen = (k, w) => { if (!recht(istEin(k) ? 'in' : 'on_')) return melden('NAME ist für diesen Benutzer gesperrt.'); K(k).name = w; Z.szene.geaendert = true; };
/* ---------- TO STEREO / MONO ---------- */
function toStereo() {
  if (istMt(Z.sel) || Z.sel === 'MONO') return; auf({ id: 'tost', titel: 'TO STEREO / MONO', g: [12, 70, 1.15, 470, 252], cur: 'pan' + block8(Z.sel).indexOf(Z.sel), inhalt() {
    const l = istMt(Z.sel) || Z.sel === 'MONO' ? ['STL', 'STR'] : block8(Z.sel); let c = kopf8(l); l.forEach((k, i) => { if (!('pan' in K(k)) || k === 'MONO') return; const x = 3 + i * 58, q = K(k), p = par(k, 'pan', 'pan'); if (!istSt(k)) { c += raute(x + 14, 60, !q.lcr) + T(x + 36, 65, 'ST', 15) + raute(x + 14, 73, q.lcr) + T(x + 36, 78, 'LCR', 15) + B('mode' + i, x + 6, 82, 45, 17, 'MODE', 'g', schalt(k, 'lcr')); if (q.lcr) { const v = par(k, 'csr', 'csr'); c += B('st' + i, x + 8, 106, 42, 18, 'LCR', q.st ? 'k' : 'd', schalt(k, 'st')) + dial('csr' + i, x + 16, 142, 10, '#8d8885', v) + T(x + 40, 138, 'CSR', 14) + T(x + 40, 150, v.t, 15); } else c += B('st' + i, x + 8, 106, 42, 18, 'ST', q.st ? 'p' : 'd', schalt(k, 'st')) + B('mono' + i, x + 8, 131, 42, 18, 'MONO', q.mono ? 'y' : 'd', schalt(k, 'mono')); } c += T(x + 28, 172, istSt(k) ? 'BAL' : 'PAN', 16) + dial('pan' + i, x + 28, 190, 14, '#d05a68', p) + T(x + 28, 217, p.t, 16); });
    return c + close(205, 228);
  } });
}
/* ---------- INSERT und DIRECT OUT ---------- */
function kette(pt, aus) { const l = [...(aus ? [] : [['HPF', 60]]), ['ATT', 150], ['EQ', 195], ['DYNA1', 245], ...(aus ? [] : [['DYNA2', 305]]), ['FADER', 380], ['ON', 430]], a = { 'PRE EQ': 128, 'PRE FADER': 345, 'POST ON': 455, 'PRE HPF': 28 }[pt]; return R(8, 24, 454, 30, '#4c4846', '#999') + L(14, 39, 456, 39, '#aaa', 2) + l.map(q => R(q[1] - 20, 31, 40, 16, '#222', '#aaa') + TF(q[1], 44, q[0], 40, 15)).join('') + `<path d="M${a - 6} 24h12l-6 9z" fill="#ffd21f"/><path d="M${a - 6} 54h12l-6-9z" fill="#ffd21f"/>`; }
const punktwahl = (k, pfad, l) => ({ druck: () => setz(k, pfad, l[(l.indexOf(hole(k, pfad)) + 1) % l.length]), dreh: n => setz(k, pfad, l[klemm(l.indexOf(hole(k, pfad)) + n, 0, l.length - 1)]) });
const rackT = a => !a ? '----' : /^R\d/.test(a) ? (Z.rack[a[1]].t === 'flex' ? 'GEQ|' + a[1] + a[2].toUpperCase() : 'GEQ|' + a[1]) : portT(a);
const geqFelder = () => [1, 2, 3, 4, 5, 6, 7, 8].flatMap(r => Z.rack[r].t === 'geq' ? [{ w: `R${r}a`, t: 'GEQ|' + r }] : Z.rack[r].t === 'flex' ? [{ w: `R${r}a`, t: 'GEQ|' + r + 'A' }, { w: `R${r}b`, t: 'GEQ|' + r + 'B' }] : []);
function insertFenster() {
  auf({ id: 'insert', titel: 'INSERT', g: [12, 66, 1.15, 470, 252], cur: 'on' + block8(Z.sel).indexOf(Z.sel), inhalt() {
    const l = block8(Z.sel); let c = kette(K(Z.sel).ins.pt, !istEin(Z.sel)) + kopf8(l, 57); l.forEach((k, i) => { const x = 3 + i * 58, q = K(k).ins; c += B('punkt' + i, x + 6, 92, 45, 28, q.pt.replace(' ', '|'), 'x', punktwahl(k, 'ins.pt', ['PRE EQ', 'PRE FADER', 'POST ON']), 16) + B('aus' + i, x + 4, 126, 49, 26, rackT(q.aus), 'g', () => insPort(k, 'aus'), 16) + B('on' + i, x + 8, 158, 41, 24, 'ON', q.on ? 'w' : 'd', schalt(k, 'ins.on')) + B('ein' + i, x + 4, 188, 49, 26, rackT(q.ein), 'g', () => insPort(k, 'ein'), 16); });
    return c + close(205, 228);
  } });
}
function insPort(k, r) { const g = { t: 'GEQ', felder: geqFelder() }, tabs = r === 'aus' ? [...AUSTABS(true).slice(0, 3), g] : [...EINTABS(), g]; auswahl(r === 'aus' ? 'OUTPUT PORT SELECT' : 'INPUT PORT SELECT', () => `[${titel(k)} INSERT ${r === 'aus' ? 'OUT' : 'IN'}] : ${rackT(K(k).ins[r]).replace('|', ' ')}`, tabs, { aktuell: () => K(k).ins[r], belegt: w => w && (/^R\d/.test(w) ? !!rackZiel(w).g.ein : ALLE.some(z => K(z).ins[r] === w)), waehle: w => insSetz(k, r, K(k).ins[r] === w ? null : w) }); }
function directFenster() {
  if (!istEin(Z.sel)) return; auf({ id: 'direct', titel: 'DIRECT OUT', g: [12, 66, 1.15, 470, 252], cur: 'on' + block8(Z.sel).indexOf(Z.sel), inhalt() {
    const l = istEin(Z.sel) ? block8(Z.sel) : CHS.slice(0, 8); let c = kette(K(l.includes(Z.sel) ? Z.sel : l[0]).dir.pt) + kopf8(l, 57); l.forEach((k, i) => { const x = 3 + i * 58, q = K(k).dir, p = par(k, 'dir.l', 'fader'); c += B('punkt' + i, x + 6, 92, 45, 28, q.pt.replace(' ', '|'), 'x', punktwahl(k, 'dir.pt', ['PRE HPF', 'PRE EQ', 'PRE FADER', 'POST ON']), 16) + B('on' + i, x + 8, 126, 41, 24, 'ON', q.on ? 'w' : 'd', schalt(k, 'dir.on')) + B('aus' + i, x + 4, 156, 49, 24, portT(q.aus), 'g', () => auswahl('OUTPUT PORT SELECT', () => `[${titel(k)} DIRECT OUT] : ${portT(K(k).dir.aus).replace('|', ' ')}`, AUSTABS().filter(t => t.felder.length), { aktuell: () => K(k).dir.aus, belegt: w => w && !!Z.aus[w], waehle: w => w ? ausgangPatch(w, 'DIR:' + k) : K(k).dir.aus && legeAus(K(k).dir.aus, null) }), 16) + dial('level' + i, x + 28, 194, 11, '#8d8885', p) + T(x + 28, 218, p.t, 15); });
    return c + close(205, 228);
  } });
}
/* ---------- ATT / HPF / EQ ---------- */
const filt = (id, x, art, an, a) => B(id, x, 166, 22, 14, '', an ? 'k' : 'd', a) + `<path transform="translate(${x + 3},169)" d="${{ ls: 'M0 1h5l5 6h6', hs: 'M0 7h5l5-6h6', hpf: 'M0 8q4-7 8-7h8', lpf: 'M0 1h8q4 0 8 7' }[art]}" fill="none" stroke="${an ? '#7a1fa0' : '#aaa'}" stroke-width="2"/>`;
const eqDaten = k => ({ eq: K(k).eq, eqtyp: K(k).eqtyp, ein: istEin(k) }), eqLaden = k => d => { setz(k, 'eq', d.eq); if (d.eqtyp) setz(k, 'eqtyp', d.eqtyp); };
function eqFenster() {
  auf({ id: 'eq', titel: 'ATT / HPF / EQ', g: [12, 56, 1.15, 470, 290], cur: 'g' + (Z.band ?? 0), inhalt() {
    const k = Z.sel, q = K(k), ein = istEin(k), ap = par(k, 'att', 'att'), ft = (i, t) => () => setz(k, `eq.${i}.t`, K(k).eq[i].t === t ? '' : t);
    let c = werkzeug(200, 4, ein ? 'eqin' : 'eqaus', ein ? 'eqin' : 'eqaus', () => eqDaten(Z.sel), d => eqLaden(Z.sel)(d), () => { setz(k, 'eq', eqNeu()); setz(k, 'att', 0); setz(k, 'eqon', true); if (ein) setz(k, 'hpfon', false); }) + R(6, 24, 388, 136, '#111', '#aaa') + B('type1', 10, 27, 52, 16, 'TYPE I', q.eqtyp === 1 ? 'k' : 'd', () => setz(k, 'eqtyp', 1), 16) + B('type2', 64, 27, 56, 16, 'TYPE II', q.eqtyp === 2 ? 'k' : 'd', () => setz(k, 'eqtyp', 2), 16) + B('flat', 330, 27, 56, 16, 'FLAT', 'g', () => frageFenster('FLAT', 'Set all GAINs to 0dB?', () => [0, 1, 2, 3].forEach(i => setz(k, `eq.${i}.g`, 0))), 16);
    c += eqKurve(eqWerte(k, 81), 30, 48, 358, 96, q.eqon) + ['+20', '+10', '0', '-10', '-20'].map((v, i) => T(18, 54 + i * 23, v, 13)).join('') + T(280, 156, '1k', 14) + T(160, 156, '100', 14) + T(368, 156, '10k', 14);
    q.eq.forEach((b, i) => c += C((30 + Math.log10(b.f / 20) / 3 * 358).toFixed(1), (96 - klemm(b.g, -20, 20) / 20 * 48).toFixed(1), Z.band === i ? 5 : 3.5, '#ffd21f'));
    c += R(398, 24, 66, 136, '#111', '#aaa') + T(416, 38, 'IN', 14) + T(446, 38, 'OUT', 14) + meter(410, 44, 12, 110, () => pegel(k, ein ? 'PRE HPF' : 'PRE EQ')) + meter(440, 44, 12, 110, () => pegel(k, 'POST EQ')) + R(6, 164, 70, 100, '#3a3634', '#aaa') + dial('att', 22, 182, 11, '#d08ac0', ap) + T(54, 178, 'ATT', 15) + T(54, 192, ap.t, 16);
    if (ein) { const h = par(k, 'hpf', 'hpf'); c += dial('hpf', 22, 210, 11, '#8fc7c2', h) + T(54, 206, 'FREQ', 15) + T(54, 220, h.t, 16) + B('hpfon', 14, 226, 54, 14, 'HPF', q.hpfon ? 'w' : 'd', schalt(k, 'hpfon'), 15); } c += B('eqon', 14, 244, 54, 17, 'ON', q.eqon ? 'w' : 'd', schalt(k, 'eqon'), 17);
    ['LOW', 'LOW MID', 'HIGH MID', 'HIGH'].forEach((l, i) => { const x = 80 + i * 97, e = q.eq[i], a = Z.band === i, bp = bandP(k, i); c += R(x, 164, 94, 100, '#241c38', '#aaa') + (a ? R(x + 2, 166, 40, 13, '#9fe0e0') : '') + TF(x + 22, 177, l, 46, 15, a ? '#000' : '#fff'); if (!i) c += filt('lshelf', x + 44, 'ls', e.t === 'ls', ft(0, 'ls')) + (ein ? '' : filt('lhpf', x + 69, 'hpf', e.t === 'hpf', ft(0, 'hpf'))); if (i === 3) c += filt('hshelf', x + 44, 'hs', e.t === 'hs', ft(3, 'hs')) + filt('lpf', x + 69, 'lpf', e.t === 'lpf', ft(3, 'lpf')); ['Q', 'F', 'G'].forEach((n, j) => { const y = 193 + j * 26, p = bp[j], weg = !j && e.t; c += T(x + 8, y + 5, n, 15) + (weg ? C(x + 28, y, 10, 'none', '#3c4cc0', 2) : dial('qfg'[j] + i, x + 28, y, 11, '#3c9a94', p)) + R(x + 45, y - 8, 46, 16, '#000', '#777') + T(x + 68, y + 5, weg ? '' : p.t, 16); }); });
    return c + close(205, 268);
  } });
}
/* ---------- DYNAMICS ---------- */
const keyListe = k => ['SELF PRE EQ', 'SELF POST EQ', ...(istEin(k) ? block8(k).flatMap(z => [titel(z) + ' PRE EQ', titel(z) + ' POST EQ']) : []), 'MIX 13 OUT', 'MIX 14 OUT', 'MIX 15 OUT', 'MIX 16 OUT'];
function dynFenster(nr) {
  if (nr === 2 && !istEin(Z.sel)) return; let keyNeu = null;
  auf({ id: 'dyn' + nr, titel: 'DYNAMICS ' + nr, g: [12, 56, 1.15, 470, 288], cur: 'thr', inhalt() {
    const k = Z.sel; if (nr === 2 && !istEin(k)) return T(230, 140, 'Ausgangskanäle haben nur DYNAMICS 1', 18) + close(205, 267);
    const dn = 'd' + nr, d = K(k)[dn], typen = DLISTE(k, nr), tp = parThr(k, nr), th = (d.thr + 72) / 82; let c = werkzeug(200, 4, 'dyn', 'dyn', () => K(Z.sel)[dn], x => setz(Z.sel, dn, x), () => setz(k, dn, dyn(typen[0], K(k)[dn].on)), x => typen.includes(x.typ)) + R(6, 24, 92, 118, '#4c4846', '#aaa');
    typen.forEach((t, i) => c += B('typ' + i, 10, 29 + i * 28, 84, 23, t, t === d.typ ? 'k' : 'd', () => setz(k, dn, dyn(t, d.on)), 17));
    c += R(102, 24, 216, 118, '#050505', '#aaa'); for (let i = 1; i < 6; i++) c += L(130 + i * 30, 28, 130 + i * 30, 138, '#333') + L(130, 28 + i * 18, 310, 28 + i * 18, '#333'); c += [['+10', 32], ['-10', 59], ['-30', 86], ['-50', 113], ['-70', 138]].map(v => T(116, v[1], v[0], 13)).join('');
    let pfad = ''; for (let i = 0; i <= 60; i++) { const e = -72 + i / 60 * 82, a = klemm(e + dynKennlinie(d, e), -72, 10); pfad += (i ? 'L' : 'M') + (130 + i * 3) + ' ' + (138 - (a + 72) / 82 * 108).toFixed(1); } c += `<path d="${pfad}" fill="none" stroke="${d.on ? '#ffd21f' : '#777'}" stroke-width="2.5"/>` + L(130 + th * 180, 30, 130 + th * 180, 138, '#e05ce8', .8);
    c += R(322, 24, 142, 118, '#111', '#aaa') + T(345, 38, 'GR', 14) + T(395, 38, 'IN', 14) + T(440, 38, 'OUT', 14) + meter(339, 44, 12, 92, () => gr(k, nr), 'gr') + meter(389, 44, 12, 92, () => pegel(k, 'DYN' + nr)) + meter(434, 44, 12, 92, () => pegel(k, 'DYN' + nr) - gr(k, nr) + dynPlus(d));
    const kl = keyListe(k), kj = keyNeu ?? d.key, blink = keyNeu != null && keyNeu !== d.key; c += B('on', 14, 150, 70, 20, 'ON', d.on ? 'w' : 'd', schalt(k, dn + '.on')) + T(170, 156, 'KEY IN SOURCE', 15) + feld('key', 104, 160, 132, 18, kj, { dreh: n => keyNeu = kl[klemm(kl.indexOf(kj) + n, 0, kl.length - 1)], druck: () => { if (keyNeu) setz(k, dn + '.key', keyNeu); keyNeu = null; } }, blink ? '#ffd21f' : '#fff');
    if (/GATE|DUCK/.test(d.typ)) { const fl = ['----', 'HPF', 'BPF', 'LPF'], q = par(k, dn + '.fq', 'q'), f = par(k, dn + '.ff', 'f'); c += T(272, 156, 'FILTER', 15) + feld('filter', 244, 160, 54, 18, d.filt, punktwahl(k, dn + '.filt', fl)) + dial('fq', 322, 166, 9, '#8d8885', q) + T(342, 171, 'Q', 14) + dial('ff', 364, 166, 9, '#8d8885', f) + T(386, 171, f.t, 13) + B('kcue', 408, 150, 54, 28, 'KEY IN|CUE', Z.kcue === k ? 'w' : 'd', () => Z.kcue = Z.kcue === k ? null : k, 15); }
    c += R(6, 184, 458, 78, '#241c38', '#aaa') + T(46, 200, 'THRESHOLD', 15) + dial('thr', 46, 220, 15, '#77716e', tp) + feld('', 22, 240, 48, 17, tp.t); DTYP[d.typ].p.forEach((p, i, a) => { const x = 120 + i * (a.length > 4 ? 76 : 80), q = par(k, dn + '.' + p[0], p[2]); c += T(x, 200, p[1], 15) + dial('p' + i, x, 220, 13, '#4b505a', q) + feld('', x - 28, 240, 56, 17, q.t); });
    return c + close(205, 267);
  } });
}
