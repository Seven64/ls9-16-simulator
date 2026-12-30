/* Signalweg: rechnet für jede Quelle und jedes Oktavband, was an jeder Stelle ankommt. Kein DOM, kein Ton.
   Übertragung T[Quelle*10+Band] ist eine Verstärkung mit Vorzeichen, bezogen auf die Quelle in dBu bzw. dBFS. */
'use strict';
const NB = 10, NS = 32, NT = NS * NB, BAND = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const SL_OSC = 20, SL_PB = 21, SL_FX = 23, SL_KLICK = 31; /* 0-19 Bühne, 20 Oszillator, 21/22 USB, 23-30 Racks 5-8 */
const db2a = d => d <= -120 ? 0 : Math.pow(10, d / 20), a2db = a => a > 1e-7 ? 20 * Math.log10(a) : -138;
const SIG = { src: new Float32Array(NT), aktiv: [], LV: {}, GR: {}, T: {}, bus: {}, tap: {}, port: {}, punkt: {}, eing: {}, fxIn: {}, ohr: [new Float32Array(NT), new Float32Array(NT)], kopf: [new Float32Array(NT), new Float32Array(NT)], rec: [new Float32Array(NT), new Float32Array(NT)], spl: -99, splB: new Float32Array(NB), rueck: {}, an: false, zeit: 0 };
const vek = n => SIG.T[n] || (SIG.T[n] = new Float32Array(NT));
const leer = t => (t.fill(0), t);
function plus(t, u, g) { if (!g) return; for (const s of SIG.aktiv) for (let i = s * NB, e = i + NB; i < e; i++) t[i] += u[i] * g; }
function setzV(t, u, g = 1) { for (const s of SIG.aktiv) for (let i = s * NB, e = i + NB; i < e; i++) t[i] = u[i] * g; return t; }
function malB(t, g) { for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) t[s * NB + b] *= g[b]; }
function pegelV(t, gew) { let e = 0; for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) { const v = t[s * NB + b] * SIG.src[s * NB + b] * (gew ? gew[b] : 1); e += v * v; } return e > 1e-14 ? 10 * Math.log10(e) : -138; }

/* ---------- Filterkurven ---------- */
function biquadDb(art, f0, q, g, f) {
  const fs = 48000, w0 = 2 * Math.PI * Math.min(f0, 23000) / fs, A = Math.pow(10, g / 40), c = Math.cos(w0), al = Math.sin(w0) / (2 * q); let b0, b1, b2, a0, a1, a2;
  if (art === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = b1; a2 = 1 - al / A; }
  else if (art === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (art === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else { const s = 2 * Math.sqrt(A) * al, v = art === 'ls' ? 1 : -1; b0 = A * ((A + 1) - v * (A - 1) * c + s); b1 = v * 2 * A * ((A - 1) - v * (A + 1) * c); b2 = A * ((A + 1) - v * (A - 1) * c - s); a0 = (A + 1) + v * (A - 1) * c + s; a1 = -v * 2 * ((A - 1) + v * (A + 1) * c); a2 = (A + 1) + v * (A - 1) * c - s; }
  const w = 2 * Math.PI * Math.min(f, 23500) / fs, x = 4 * Math.pow(Math.sin(w / 2), 2), B0 = b0 / a0, B1 = b1 / a0, B2 = b2 / a0, A1 = a1 / a0, A2 = a2 / a0;
  const z = Math.pow(B0 + B1 + B2, 2) - x * (B0 * B1 + 4 * B0 * B2 + B1 * B2) + B0 * B2 * x * x, n = Math.pow(1 + A1 + A2, 2) - x * (A1 + 4 * A2 + A1 * A2) + A2 * x * x;
  return 10 * Math.log10(Math.max(1e-10, z / n));
}
function eqDb(c, f) { let d = 0; if (c.eqon) c.eq.forEach(e => { d += e.t === 'hpf' ? (e.an ? biquadDb('hp', e.f, .707, 0, f) : 0) : e.t === 'lpf' ? (e.an ? biquadDb('lp', e.f, .707, 0, f) : 0) : !e.g ? 0 : biquadDb(e.t || 'pk', e.f, e.t ? .707 : e.q, e.g, f); }); return d; }
const hpfDb = (c, f) => c.hpfon ? biquadDb('hp', c.hpf, .707, 0, f) : 0;
const eqWerte = (k, n) => { const c = K(k); return folge(n, (_, i) => { const f = 20 * Math.pow(1000, i / (n - 1)); return eqDb(c, f) + (c.hpfon !== undefined ? hpfDb(c, f) : 0); }); };
const geqDb = (w, f) => { let d = 0; for (let i = 0; i < 31; i++) if (w[i]) d += biquadDb('pk', HZ31[i], 4.3, w[i], f); return d; };
/* Mittel über drei Punkte je Oktave, damit schmale Bänder nicht zwischen die Stützstellen fallen */
const bandG = fn => BAND.map(f => { let e = 0; for (const m of [.794, 1, 1.26]) e += Math.pow(10, fn(f * m) / 10); return Math.sqrt(e / 3); });
const KURV = new Map();
function merk(id, schl, fn) { const m = KURV.get(id); if (m && m.s === schl) return m.v; const v = fn(); KURV.set(id, { s: schl, v }); return v; }
const eqSchl = c => c.eqon + c.eq.map(e => e.f + ',' + e.g + ',' + e.q + e.t + e.an).join();

/* ---------- Dynamik ---------- */
const dynPlus = d => d.gain || 0;
/* Absenkung in dB (negativ) ohne Ausgangsverstärkung */
function dynAb(d, e) {
  const r = d.ratio, s = r === Infinity ? 0 : 1 / (r || 1);
  if (d.typ === 'GATE') return e < d.thr ? d.range : 0; if (d.typ === 'DUCKING') return e > d.thr ? d.range : 0;
  if (d.typ === 'COMPRESSOR') { const w = d.knee * 4, o = e - d.thr; if (w && Math.abs(o) < w / 2) return -(1 - s) * Math.pow(o + w / 2, 2) / (2 * w); return o > 0 ? -(1 - s) * o : 0; }
  if (d.typ === 'EXPANDER') return e < d.thr ? Math.max(-70, (e - d.thr) * ((r === Infinity ? 20 : r) - 1)) : 0;
  if (d.typ === 'DE-ESSER') return e > d.thr ? -(e - d.thr) * .75 : 0;
  const u = d.thr - d.width, x = d.typ === 'COMPANDER-H' ? 4 : .5; return e > d.thr ? -(1 - s) * (e - d.thr) : e < u ? Math.max(-70, (e - u) * x) : 0;
}
const dynKennlinie = (d, e) => dynAb(d, e) + dynPlus(d);
const KG = {};
function keyPegel(k, d, t, vorEq) {
  let v = null; const q = d.key; if (q === 'SELF PRE EQ') v = vorEq; else if (q !== 'SELF POST EQ') { const m = q.match(/^(.*) (PRE EQ|POST EQ|OUT)$/); if (m) { const z = m[2] === 'OUT' ? 'MX' + nrVon(m[1]) : ALLE.find(x => titel(x) === m[1]); v = SIG.T[(m[2] === 'OUT' ? 'post:' : m[2] === 'PRE EQ' ? 'pe:' : 'eq:') + z]; } } v = v || t;
  if (d.filt && d.filt !== '----') { const g = merk('key' + k + d.typ, d.filt + d.fq + ',' + d.ff, () => bandG(f => d.filt === 'BPF' ? -Math.min(48, Math.pow(Math.abs(Math.log2(f / d.ff)) * d.fq, 2) * 6) : biquadDb(d.filt === 'HPF' ? 'hp' : 'lp', d.ff, Math.max(.5, Math.min(10, d.fq)), 0, f))); return pegelV(v, g); }
  if (d.typ === 'DE-ESSER') return pegelV(v, merk('dee' + k, d.f + ',' + d.q, () => bandG(f => -Math.min(48, Math.pow(Math.log2(f / d.f) * Math.max(.7, d.q), 2) * 8)))); return pegelV(v);
}
function dynamik(k, nr, d, t, vorEq, dt) {
  const id = k + nr, z = SIG.GR[id] || (SIG.GR[id] = { g: 0, h: 0 }); if (!d.on) { z.g = 0; return; }
  const ziel = dynAb(d, keyPegel(id, d, t, vorEq)), auf2 = d.typ === 'GATE' || d.typ === 'EXPANDER', oeffnet = auf2 ? ziel > z.g : ziel < z.g; let tau;
  if (oeffnet) { tau = (d.atk || 1) / 1000; z.h = SIG.zeit + (d.hold || 0) / 1000; } else { if (d.hold && SIG.zeit < z.h) tau = 0; else tau = (d.rel || 60) / 1000; if (!tau) { nachDyn(d, z.g, t); return; } }
  z.g += (ziel - z.g) * (1 - Math.exp(-dt / Math.max(.004, tau * .6))); nachDyn(d, z.g, t);
}
function nachDyn(d, g, t) { if (d.typ === 'DE-ESSER') { malB(t, BAND.map(f => { const o = Math.abs(Math.log2(f / d.f)); return db2a(g * Math.exp(-o * o * 1.5)); })); return; } const a = db2a(g + dynPlus(d)); if (a !== 1) for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) t[s * NB + b] *= a; }
const gr = (k, nr) => { const z = SIG.GR[k + nr]; return z && K(k)['d' + nr] && K(k)['d' + nr].on ? -z.g : 0; };

/* ---------- Racks ---------- */
function geqAnwenden(id, t) { const z = rackZiel(id); if (!z || !z.g || !z.g.on) return; malB(t, merk('geq' + id, z.g.w.join(), () => bandG(f => geqDb(z.g.w, f)))); }
/* Effekt: Übertragung vom Rackeingang zum Rackausgang im eingeschwungenen Zustand je Band */
function fxFarbe(r) {
  return merk('fx' + r.typ, r.p.join(), () => {
    const g = fxGruppe(r.typ), pl = fxPar(r.typ), w = n => { const i = pl.findIndex(p => p[0] === n); return i < 0 ? null : r.p[i]; }, hp = w('HPF'), lp = w('LPF'), hi = w('HI.RATIO');
    return bandG(f => { let d = 0; if (hp > 20) d += biquadDb('hp', hp, .707, 0, f); if (lp && lp < 16000) d += biquadDb('lp', lp, .707, 0, f); if (hi != null && f > 2000) d -= (1 - hi) * 8 * Math.log2(f / 2000); if (g === 'hall' || g === 'kombi') d -= 3; if (g === 'mod') { if (f < 300) d += w('LSH G'); if (f > 4000) d += w('HSH G'); } if (g === 'zerr') d += w('MASTER') / 5 - 10 + (f > 2000 ? w('TONE') * .6 : 0); if (g === 'filter') d += f < w('L-M XOVR') ? w('LOW GAIN') : f < w('M-H XOVR') ? w('MID GAIN') : w('HI. GAIN'); return d; });
  });
}
const NACH = {};
const fxZeit = r => { const pl = fxPar(r.typ), w = n => { const i = pl.findIndex(p => p[0] === n); return i < 0 ? null : r.p[i]; }; return w('REV TIME') || (w('FB.GAIN') != null ? Math.min(8, Math.max(.05, w('DELAY') / 1000 * 3 / Math.max(.15, 1 - Math.abs(w('FB.GAIN')) / 100))) : .05); };
function fxQuellen(dt) {
  for (let nr = 5; nr <= 8; nr++) {
    const r = Z.rack[nr]; for (let j = 0; j < 2; j++) {
      const s = SL_FX + (nr - 5) * 2 + j, o = s * NB; if (r.t !== 'fx') { for (let b = 0; b < NB; b++) SIG.src[o + b] = 0; continue; }
      const T0 = SIG.fxIn[`${nr}${j}`], T1 = SIG.fxIn[`${nr}${1 - j}`], f = fxFarbe(r), tau = fxZeit(r) / 6.9, bal = r.byp ? 0 : r.bal / 100, id = `n${nr}${j}`, n = NACH[id] || (NACH[id] = new Float32Array(NB)), stumm2 = fxGruppe(r.typ) === 'freeze' && !(FZ.frei[nr] && FZ.frei[nr].art === 'play');
      for (let b = 0; b < NB; b++) { const e0 = T0 ? T0[b] : 0, e1 = T1 ? T1[b] : 0, e = Math.sqrt((r.inR || !r.inL ? e0 * e0 + e1 * e1 * .25 : (j ? e1 : e0) ** 2)), nass = stumm2 ? 0 : e * f[b]; n[b] = Math.max(nass, n[b] * Math.exp(-dt / tau)); SIG.src[o + b] = Math.sqrt((n[b] * bal) ** 2 + (e0 * (1 - bal)) ** 2); }
    }
  }
}
/* ---------- Eingänge ---------- */
const PRUEF = { v48: p => Z.vmaster && Z.ha[p] && Z.ha[p].v48 && p.startsWith('IN') };
function portVektor(p) {
  if (!p) return null; const id = 'P:' + p; if (SIG.eing[id]) return SIG.eing[id]; const t = leer(vek(id)); SIG.eing[id] = t;
  if (p.startsWith('PB')) { const s = SL_PB + (p === 'PBR' ? 1 : 0); for (let b = 0; b < NB; b++) t[s * NB + b] = 1; }
  else if (p.startsWith('FX')) { const s = SL_FX + (p[2] - 5) * 2 + (p[3] === 'R' ? 1 : 0); if (Z.rack[p[2]] && Z.rack[p[2]].t === 'fx') for (let b = 0; b < NB; b++) t[s * NB + b] = 1; }
  else { const g = p.startsWith('IN') ? db2a(-Z.ha[p].gain - 20 + (Z.trim['E' + p] || 0)) : 1; const l = SIG.buchse ? SIG.buchse(p) : []; for (const q of l) for (let b = 0; b < NB; b++) t[q.s * NB + b] += q.g * (q.b ? q.b[b] : 1) * g; }
  return t;
}
/* Sättigung: ab 0 dBFS wird begrenzt */
const klipp = {};
function begrenze(t, id) { const l = pegelV(t); if (l > 0) { const a = db2a(-l); for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) t[s * NB + b] *= a; klipp[id] = SIG.zeit; } return l; }
const panA = (v, j) => { const w = (v + 63) / 126 * Math.PI / 2; return v <= -63 ? (j ? 0 : 1) : v >= 63 ? (j ? 1 : 0) : j ? Math.sin(w) : Math.cos(w); };
const geschl = k => !K(k).on || stumm(k);

/* Ein Kanalzug vom Eingang bis POST ON */
function einschleifen(k, pt, t) {
  const i = K(k).ins; SIG.tap['ins:' + k] = null; if (i.pt !== pt) return; if (i.aus && !/^R\d/.test(i.aus)) setzV(leer(vek('ins:' + k)), t); if (!i.on) return;
  if (/^R\d/.test(i.ein || '')) { geqAnwenden(i.ein, t); return; } if (!i.ein) { leer(t); return; } setzV(t, portVektor(i.ein));
}
function zug(k, t, ein, dt) {
  const c = K(k), L2 = SIG.LV[k] || (SIG.LV[k] = {}); if (c.ph) for (const s of SIG.aktiv) for (let b = 0; b < NB; b++) t[s * NB + b] *= -1;
  L2['PRE HPF'] = pegelV(t); if (ein) { if (c.dir.on && c.dir.pt === 'PRE HPF') setzV(leer(vek('dir:' + k)), t, amp(pZuDb(c.dir.l))); if (c.hpfon) malB(t, merk('hpf' + k, String(c.hpf), () => bandG(f => biquadDb('hp', c.hpf, .707, 0, f)))); }
  L2['PRE EQ'] = pegelV(t); if (ein && c.dir.on && c.dir.pt === 'PRE EQ') setzV(leer(vek('dir:' + k)), t, amp(pZuDb(c.dir.l))); einschleifen(k, 'PRE EQ', t); const pe = setzV(leer(vek('pe:' + k)), t);
  const g = merk('eq' + k, eqSchl(c), () => bandG(f => eqDb(c, f))), at = db2a(c.att); malB(t, g.map(x => x * at)); L2['POST EQ'] = L2.DYN1 = begrenze(t, k + ' EQ'); setzV(leer(vek('eq:' + k)), t);
  dynamik(k, 1, c.d1, t, pe, dt); L2.DYN2 = pegelV(t); if (ein) dynamik(k, 2, c.d2, t, pe, dt); einschleifen(k, 'PRE FADER', t); L2['PRE FADER'] = begrenze(t, k + ' PRE'); setzV(leer(vek('pf:' + k)), t);
  if (ein && c.dir.on && c.dir.pt === 'PRE FADER') setzV(leer(vek('dir:' + k)), t, amp(pZuDb(c.dir.l)));
  setzV(t, t, geschl(k) ? 0 : amp(pZuDb(c.fader))); einschleifen(k, 'POST ON', t); L2['POST ON'] = begrenze(t, k); setzV(leer(vek('post:' + k)), t); if (ein && c.dir.on && c.dir.pt === 'POST ON') setzV(leer(vek('dir:' + k)), t, amp(pZuDb(c.dir.l))); if (ein && !c.dir.on) leer(vek('dir:' + k));
}
function zuSt(k) {
  const c = K(k), t = vek('post:' + k), L3 = vek('b:STL'), R3 = vek('b:STR'), M = vek('b:MONO'); if (!('st' in c)) return;
  if (c.lcr) { if (!c.st) return; const x = c.csr / 100, m = 1 - Math.abs(c.pan) / 63; plus(L3, t, panA(c.pan, 0) * (1 - x * m)); plus(R3, t, panA(c.pan, 1) * (1 - x * m)); plus(M, t, x * m); return; }
  if (c.st) { plus(L3, t, panA(c.pan, 0)); plus(R3, t, panA(c.pan, 1)); } if (c.mono) plus(M, t, 1);
}
function zuBus(k, b, vorEQ) {
  const c = K(k), s = c.sends[b]; if (!s) return; const n = nrVon(b), pb = paarBus(b), ug = b.slice(0, 2) + (n % 2 ? n : n - 1), g = b.slice(0, 2) + (n % 2 ? n + 1 : n), fix = istMx(b) && pb.typ === 2; if (!s.on) return; let a;
  if (fix) a = 1; else if (pb.stereo) a = amp(pZuDb(c.sends[g].l)) * panA(pb.link && 'pan' in c ? c.pan : c.sends[ug].pan, n % 2 ? 0 : 1); else a = amp(pZuDb(s.l)); if (!a) return; if (!fix && s.pre && geschl(k)) return;
  plus(vek('b:' + b), fix || !s.pre ? vek('post:' + k) : istMx(b) && pb.typ === 0 ? vek('pe:' + k) : vek('pf:' + k), a);
}
const BUSSE = [...MXS, ...MTS, 'STL', 'STR', 'MONO'];
let letzteZeit = 0;
/* Ein Rechenschritt. quellen(dt) füllt SIG.src für Bühne/USB, SIG.buchse liefert, was an einer Buchse ankommt */
function rechne(zeit, quellen, an = true) {
  const dt = klemm(zeit - letzteZeit, .001, .25); letzteZeit = zeit; SIG.zeit = zeit; SIG.an = an; SIG.eing = {};
  quellen(dt); oszQuelle(zeit); fxQuellen(dt); SIG.aktiv = []; for (let s = 0; s < NS; s++) { let e = 0; for (let b = 0; b < NB; b++) e += SIG.src[s * NB + b]; if (e > 1e-7) SIG.aktiv.push(s); }
  if (!an) { Object.values(SIG.T).forEach(leer); Object.values(SIG.LV).forEach(l => Object.keys(l).forEach(p => l[p] = -138)); SIG.punkt = {}; SIG.port = {};[0, 1].forEach(j => { leer(SIG.kopf[j]); leer(SIG.rec[j]); }); SIG.fxIn = {}; return; }
  BUSSE.forEach(b => leer(vek('b:' + b)));
  if (Z.tb.on && Z.tb.port) { const t = portVektor(Z.tb.port); SIG.punkt.TB = pegelV(t); Z.tb.ziel.forEach(z => plus(vek('b:' + z), t, 1)); } else SIG.punkt.TB = Z.tb.port ? pegelV(portVektor(Z.tb.port)) : -138;
  const os = leer(vek('osc')); if (Z.osc.on) { for (let b = 0; b < NB; b++) os[SL_OSC * NB + b] = 1; SIG.punkt.OSC = pegelV(os); Z.osc.ziel.forEach(z => plus(vek('b:' + z), os, 1)); } else SIG.punkt.OSC = -138;
  for (const k of EIN) { const t = leer(vek('k:' + k)), p = portVektor(K(k).port); if (p) setzV(t, p); zug(k, t, true, dt); zuSt(k); for (const b of MXS) zuBus(k, b); }
  for (const k of MXS) { zug(k, vek('b:' + k), false, dt); zuSt(k); for (const b of MTS) zuBus(k, b); }
  for (const k of ['STL', 'STR', 'MONO']) { const t = vek('b:' + k); zug(k, t, false, dt); if (k !== 'MONO') setzV(vek('post:' + k), vek('post:' + k), k === 'STL' ? Math.min(1, panA(K('STL').pan, 0) * Math.SQRT2) : Math.min(1, panA(K('STL').pan, 1) * Math.SQRT2)); for (const b of MTS) zuBus(k, b); }
  for (const k of MTS) zug(k, vek('b:' + k), false, dt);
  abhoeren(); Object.keys(Z.aus).forEach(p => { const q = Z.aus[p], t = leer(vek('A:' + p)), v = quellV(q), c = Z.port[p]; if (v) { setzV(t, v, c ? (c.ph ? -1 : 1) * db2a(c.att + (Z.trim['A' + p] || 0)) : 1); } SIG.port[p] = begrenze(t, 'Port ' + p); });
  ['L', 'R'].forEach((s, j) => { setzV(leer(SIG.rec[j]), vek('A:REC' + s), db2a(Z.rec.att)); SIG.punkt['REC' + s] = pegelV(SIG.rec[j]); const pb = portVektor('PB' + s); SIG.punkt['PB' + s] = pegelV(pb); });
  for (let nr = 5; nr <= 8; nr++) if (Z.rack[nr].t === 'fx')['L', 'R'].forEach((s, j) => { const q = Z.rack[nr]['in' + s], v = quellV(q), o = SIG.fxIn[`${nr}${j}`] || (SIG.fxIn[`${nr}${j}`] = new Float32Array(NB)), t = vek(`X:${nr}${j}`); leer(t); o.fill(0); if (v) { setzV(t, v); for (const q2 of SIG.aktiv) for (let b = 0; b < NB; b++) o[b] += (v[q2 * NB + b] * SIG.src[q2 * NB + b]) ** 2; for (let b = 0; b < NB; b++) o[b] = Math.min(1, Math.sqrt(o[b])); } let e = 0; o.forEach(x => e += x * x); SIG.punkt[`FX${nr}IN${s}`] = a2db(Math.sqrt(e)); e = 0; for (let b = 0; b < NB; b++) e += SIG.src[(SL_FX + (nr - 5) * 2 + j) * NB + b] ** 2; SIG.punkt[`FX${nr}OUT${s}`] = a2db(Math.sqrt(e)); });
}
const quellV = q => !q ? null : q.startsWith('INS:') ? SIG.T['ins:' + q.slice(4)] : q.startsWith('DIR:') ? SIG.T['dir:' + q.slice(4)] : q.startsWith('MON') ? SIG.T['mon' + q[3]] : SIG.T['post:' + q];
function oszQuelle(zeit) {
  const o = Z.osc, b0 = SL_OSC * NB; for (let b = 0; b < NB; b++) SIG.src[b0 + b] = 0; if (!o.on) return; const a = db2a(o.l);
  if (o.mode === 0) { let n = 0; BAND.forEach((f, i) => { if (Math.abs(Math.log2(f / o.f)) < Math.abs(Math.log2(BAND[n] / o.f))) n = i; }); SIG.src[b0 + n] = a; return; }
  if (o.mode === 2 && zeit % (o.i + o.w) > o.w) return; for (let b = 0; b < NB; b++) SIG.src[b0 + b] = a / Math.sqrt(NB) * db2a((o.hon ? biquadDb('hp', o.hpf, .707, 0, BAND[b]) : 0) + (o.lon ? biquadDb('lp', o.lpf, .707, 0, BAND[b]) : 0));
}
/* CUE und MONITOR */
function abhoeren() {
  const m = Z.mon, L3 = leer(vek('monL')), R3 = leer(vek('monR')), M = leer(vek('monC')), cl = leer(vek('cueL')), cr = leer(vek('cueR')), v = (k, art) => vek((art === 'PFL' ? 'pf:' : 'post:') + k); let cue2 = false;
  Z.cue.forEach(c => { cue2 = true; if (c.startsWith('FX')) { plus(cl, portVektor(c + 'L'), 1); plus(cr, portVektor(c + 'R'), 1); return; } const ein = istEin(c), art = ein ? Z.cuein : Z.cueaus, g = art === 'PFL' ? db2a(ein ? Z.trimin : Z.trimaus) : 1, p = K(c).pan; if (art === 'POST PAN') { plus(cl, v(c, art), panA(p, 0)); plus(cr, v(c, art), panA(p, 1)); } else { const pk = partner(c), links = pk && /L$|[13579]$/.test(c); if (!pk || links) plus(cl, v(c, art), g); if (!pk || !links) plus(cr, v(c, art), g); } });
  if (Z.kcue) { cue2 = true; const t = vek('eq:' + Z.kcue); plus(cl, t, 1); plus(cr, t, 1); } if (Z.rec.cuein) { cue2 = true; plus(cl, SIG.rec[0], 1); plus(cr, SIG.rec[1], 1); } if (Z.rec.cueout) { cue2 = true; plus(cl, portVektor('PBL'), 1); plus(cr, portVektor('PBR'), 1); }
  SIG.punkt.CUEL = pegelV(cl); SIG.punkt.CUER = pegelV(cr);
  if (cue2) { plus(L3, cl, 1); plus(R3, cr, 1); } else { const q = w => { if (w === 'STLR' || w === 'ST L/R') { plus(L3, vek('post:STL'), 1); plus(R3, vek('post:STR'), 1); } else if (w === 'LCR') { plus(L3, vek('post:STL'), 1); plus(R3, vek('post:STR'), 1); plus(M, vek('post:MONO'), 1); } else if (w === 'MONO') { plus(L3, vek('post:MONO'), 1); plus(R3, vek('post:MONO'), 1); } else if (/^2TR/.test(w)) { plus(L3, portVektor('2TRL'), 1); plus(R3, portVektor('2TRR'), 1); } else if (/^IN15/.test(w)) { plus(L3, portVektor('IN15'), 1); plus(R3, portVektor('IN16'), 1); } else if (/^(PB|PLAYBACK)/.test(w)) { plus(L3, portVektor('PBL'), 1); plus(R3, portVektor('PBR'), 1); } else if (Z.ch[w]) { plus(L3, vek('post:' + w), 1); plus(R3, vek('post:' + w), 1); } }; if (m.q === 'DEFINE') m.def.forEach(q); else q(m.q); }
  if (m.mono) { const s = vek('monS'); leer(s); plus(s, L3, .5); plus(s, R3, .5); setzV(L3, s); setzV(R3, s); }
  const dim = db2a((m.dim ? m.dimw : 0) + (Z.tb.on && m.tbdim ? m.tbdimw : 0)), ph = amp(pZuDb(m.phones)) * (m.link ? amp(pZuDb(m.l)) : 1) * dim; setzV(leer(SIG.kopf[0]), L3, ph); setzV(leer(SIG.kopf[1]), R3, ph); plus(SIG.kopf[0], M, ph * .7); plus(SIG.kopf[1], M, ph * .7);
  const g = m.on ? amp(pZuDb(m.l)) * dim : 0;[L3, R3, M].forEach((t, i) => { setzV(t, t, g); SIG.punkt['MON' + 'LRC'[i]] = pegelV(t); });
}
const pegel = (k, p) => { const l = SIG.LV[k]; return l && l[p] !== undefined ? l[p] : -138; };
const punktPegel = id => SIG.punkt[id] ?? -138, portPegel = p => SIG.port[p] ?? -138;
