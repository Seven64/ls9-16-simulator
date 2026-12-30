/* Pultzustand: Kanäle, Busse, Patch, Racks, Szenen, Benutzer. Kein DOM. */
'use strict';

/* ---------- Kanäle und Namen ---------- */
const folge = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1, i));
const CHS = folge(32, i => 'CH' + i), SIS = [1, 2, 3, 4].flatMap(i => ['SI' + i + 'L', 'SI' + i + 'R']);
const MXS = folge(16, i => 'MX' + i), MTS = folge(8, i => 'MT' + i), EIN = [...CHS, ...SIS], AUS = [...MXS, ...MTS, 'STL', 'STR', 'MONO'], ALLE = [...EIN, ...AUS];
const nrVon = k => +(k.match(/\d+/) || [0])[0];
const istEin = k => /^(CH|SI)/.test(k), istMx = k => /^MX/.test(k), istMt = k => /^MT/.test(k), istSt = k => /^ST[LR]$/.test(k);
const titel = k => k[0] === 'C' ? 'CH ' + nrVon(k) : k.startsWith('SI') ? 'STIN' + k.slice(2) : istMx(k) ? 'MIX ' + nrVon(k) : istMt(k) ? 'MTRX' + nrVon(k) : k === 'STL' ? 'ST L' : k === 'STR' ? 'ST R' : 'MONO';
const werksname = k => k[0] === 'C' ? 'ch' + String(nrVon(k)).padStart(2) : k.startsWith('SI') ? 'st' + k.slice(2) : istMx(k) ? 'MX' + String(nrVon(k)).padStart(2) : istMt(k) ? 'MT ' + nrVon(k) : k === 'MONO' ? 'MONO' : 'ST ' + k[2];
/* Partnerkanal bei Stereopaaren */
function partner(k) {
  if (k.startsWith('SI')) return k.slice(0, 3) + (k[3] === 'L' ? 'R' : 'L');
  if (istSt(k)) return k === 'STL' ? 'STR' : 'STL';
  if (istMx(k) || istMt(k)) { const n = nrVon(k), p = Math.floor((n - 1) / 2); if ((istMx(k) ? Z.mxbus : Z.mtbus)[p].stereo) return k.slice(0, 2) + (n % 2 ? n + 1 : n - 1); }
  return null;
}
const paarBus = b => (istMx(b) ? Z.mxbus : Z.mtbus)[Math.floor((nrVon(b) - 1) / 2)];

/* ---------- Wertebereiche ---------- */
const FKURVE = [[0, -138], [.02, -90], [.08, -60], [.25, -30], [.5, -10], [.75, 0], [1, 10]];
function pZuDb(p) { if (p <= 0) return -138; for (let i = 1; i < FKURVE.length; i++) if (p <= FKURVE[i][0]) { const [a, x] = FKURVE[i - 1], [b, y] = FKURVE[i]; return x + (p - a) / (b - a) * (y - x); } return 10; }
function dbZuP(d) { if (d <= -138) return 0; for (let i = 1; i < FKURVE.length; i++) if (d <= FKURVE[i][1]) { const [a, x] = FKURVE[i - 1], [b, y] = FKURVE[i]; return a + (d - x) / (y - x) * (b - a); } return 1; }
const amp = d => d <= -137 ? 0 : Math.pow(10, d / 20), dezi = a => a > 1e-7 ? 20 * Math.log10(a) : -138;
const pText = p => { const d = pZuDb(p); return d <= -137 ? '-∞' : Math.abs(d) < .005 ? '0.00' : d.toFixed(Math.abs(d) < 20 ? 2 : 1); };
const vz = g => (g > 0 ? '+' : '') + (+g).toFixed(1);
const hz = f => f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + 'k' : f < 100 ? f.toFixed(1) : String(Math.round(f));
const msT = v => v >= 1000 ? (v / 1000).toFixed(2) + 'S' : v < 10 ? v.toFixed(2) + 'm' : Math.round(v) + 'm';
const panT = v => v === 0 ? 'C' : (v < 0 ? 'L' : 'R') + Math.abs(v);
const logTab = (a, b, n) => folge(n, (_, i) => a * Math.pow(b / a, i / (n - 1)));
const FT = logTab(20, 20000, 241), HPFT = FT.filter(f => f <= 606), QT = logTab(10, .1, 41), ZT = logTab(.02, 1960, 120), LT = logTab(5, 42300, 120), RATIO = [1, 1.1, 1.3, 1.5, 1.7, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 20, Infinity];
const HZ31 = [20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000, 20000];
/* Parametertypen: Bereich mit Schritt oder Tabelle */
const PT = {
  fader: { min: 0, max: 1, step: 1 / 160, fmt: pText }, gain: { min: -62, max: 10, step: 1, fmt: v => (v > 0 ? '+' : '') + v }, pan: { min: -63, max: 63, step: 1, fmt: panT }, csr: { min: 0, max: 100, step: 1, fmt: v => String(v) },
  att: { min: -96, max: 24, step: .5, fmt: v => v.toFixed(1) }, f: { tab: FT, fmt: hz }, hpf: { tab: HPFT, fmt: hz }, q: { tab: QT, fmt: v => v.toFixed(v < 10 ? 2 : 1) }, g: { min: -18, max: 18, step: .5, fmt: vz },
  geq: { min: -15, max: 15, step: .5, fmt: vz }, prozent: { min: 0, max: 100, step: 1, fmt: v => v + '%' }, delay: { min: 0, max: 600, step: .1, fmt: v => v.toFixed(2) }, bpm: { min: 20, max: 300, step: 1, fmt: v => v + 'BPM' },
  thrG: { min: -72, max: 0, step: 1, fmt: String }, thr: { min: -54, max: 0, step: 1, fmt: String }, range: { min: -70, max: 0, step: 1, fmt: String }, atk: { min: 0, max: 120, step: 1, fmt: String }, hold: { tab: ZT, fmt: msT }, zeit: { tab: LT, fmt: msT },
  ratio: { tab: RATIO, fmt: v => v === Infinity ? '∞:1' : v + ':1' }, dgain: { min: -18, max: 18, step: .5, fmt: v => v.toFixed(1) }, knee: { min: 0, max: 5, step: 1, fmt: v => v ? String(v) : 'hard' }, width: { min: 1, max: 90, step: 1, fmt: String }, trim: { min: -20, max: 10, step: .5, fmt: v => v.toFixed(1) }, dim: { min: -40, max: 0, step: 1, fmt: String }
};
const klemm = (v, a, b) => Math.max(a, Math.min(b, v));
const naechst = (t, v) => { let b = 0; t.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(t[b] - v) || x === v) b = i; }); return b; };
const pNorm = (t, v) => t.tab ? naechst(t.tab, v) / (t.tab.length - 1) : (v - t.min) / (t.max - t.min);
const pSchritt = (t, v, n) => t.tab ? t.tab[klemm(naechst(t.tab, v) + n, 0, t.tab.length - 1)] : +klemm(Math.round((v + n * t.step) / t.step) * t.step, t.min, t.max).toFixed(5);
const pAusNorm = (t, n) => t.tab ? t.tab[Math.round(klemm(n, 0, 1) * (t.tab.length - 1))] : pSchritt(t, t.min + klemm(n, 0, 1) * (t.max - t.min), 0);

/* ---------- Dynamik ---------- */
const DTYP = {
  GATE: { thr: -26, p: [['range', 'RANGE', 'range', -56], ['atk', 'ATTACK', 'atk', 0], ['hold', 'HOLD', 'hold', ZT[49]], ['rel', 'DECAY', 'zeit', 304]] },
  DUCKING: { thr: -19, p: [['range', 'RANGE', 'range', -20], ['atk', 'ATTACK', 'atk', 93], ['hold', 'HOLD', 'hold', 1200], ['rel', 'DECAY', 'zeit', 6320]] },
  COMPRESSOR: { thr: -8, p: [['ratio', 'RATIO', 'ratio', 2.5], ['atk', 'ATTACK', 'atk', 30], ['rel', 'RELEASE', 'zeit', 229], ['gain', 'OUT GAIN', 'dgain', 0], ['knee', 'KNEE', 'knee', 2]] },
  EXPANDER: { thr: -23, p: [['ratio', 'RATIO', 'ratio', 1.7], ['atk', 'ATTACK', 'atk', 1], ['rel', 'RELEASE', 'zeit', 70], ['gain', 'OUT GAIN', 'dgain', 3.5], ['knee', 'KNEE', 'knee', 2]] },
  'COMPANDER-H': { thr: -10, p: [['ratio', 'RATIO', 'ratio', 3.5], ['atk', 'ATTACK', 'atk', 1], ['rel', 'RELEASE', 'zeit', 250], ['gain', 'OUT GAIN', 'dgain', 0], ['width', 'WIDTH', 'width', 6]] },
  'COMPANDER-S': { thr: -8, p: [['ratio', 'RATIO', 'ratio', 4], ['atk', 'ATTACK', 'atk', 25], ['rel', 'RELEASE', 'zeit', 180], ['gain', 'OUT GAIN', 'dgain', 0], ['width', 'WIDTH', 'width', 24]] },
  'DE-ESSER': { thr: -8, p: [['f', 'FREQ', 'f', 4000], ['q', 'Q', 'q', 1]] }
};
const DLISTE = (k, nr) => !istEin(k) ? ['COMPRESSOR', 'EXPANDER', 'COMPANDER-H', 'COMPANDER-S'] : nr === 1 ? ['GATE', 'DUCKING', 'COMPRESSOR', 'EXPANDER'] : ['COMPRESSOR', 'COMPANDER-H', 'COMPANDER-S', 'DE-ESSER'];
function dyn(typ, on = false) { const d = { on, typ, thr: DTYP[typ].thr, key: 'SELF POST EQ', filt: '----', fq: 1, ff: 1000 }; DTYP[typ].p.forEach(p => d[p[0]] = p[3]); return d; }

/* ---------- Effekte ---------- */
const FXG = {
  hall: ['REVERB HALL', 'REVERB ROOM', 'REVERB STAGE', 'REVERB PLATE', 'EARLY REF.', 'GATE REVERB', 'REVERSE GATE', 'REV-X HALL', 'REV-X ROOM', 'REV-X PLATE', 'ST REVERB'],
  delay: ['MONO DELAY', 'STEREO DELAY', 'MOD.DELAY', 'DELAY LCR', 'ECHO'], mod: ['CHORUS', 'FLANGE', 'SYMPHONIC', 'PHASER', 'AUTO PAN', 'TREMOLO', 'ROTARY', 'RING MOD.', 'MOD.FILTER', 'DYNA.FILTER', 'DYNA.FLANGE', 'DYNA.PHASER'],
  pitch: ['HQ.PITCH', 'DUAL PITCH'], zerr: ['DISTORTION', 'AMP SIMULATE'], kombi: ['REV+CHORUS', 'REV→CHORUS', 'REV+FLANGE', 'REV→FLANGE', 'REV+SYMPHO.', 'REV→SYMPHO.', 'REV→PAN', 'DELAY+ER.', 'DELAY→ER.', 'DELAY+REV', 'DELAY→REV', 'DIST→DELAY'], filter: ['MULTI FILTER', 'M.BAND DYNA.', 'M.BAND COMP'], freeze: ['FREEZE']
};
const FXTYP = ['REVERB HALL', 'REVERB ROOM', 'REVERB STAGE', 'REVERB PLATE', 'EARLY REF.', 'GATE REVERB', 'REVERSE GATE', 'MONO DELAY', 'STEREO DELAY', 'MOD.DELAY', 'DELAY LCR', 'ECHO', ...FXG.mod.slice(0, 5), 'TREMOLO', 'HQ.PITCH', 'DUAL PITCH', 'ROTARY', 'RING MOD.', 'MOD.FILTER', 'DISTORTION', 'AMP SIMULATE', 'DYNA.FILTER', 'DYNA.FLANGE', 'DYNA.PHASER', ...FXG.kombi, 'MULTI FILTER', 'FREEZE', 'ST REVERB', 'M.BAND DYNA.', 'M.BAND COMP', 'REV-X HALL', 'REV-X ROOM', 'REV-X PLATE'];
const fxGruppe = t => Object.keys(FXG).find(g => FXG[g].includes(t));
/* [Name, min, max, Schritt, Vorgabe, Einheit] */
const HPFP = ['HPF', 20, 8000, 20, 20, 'Hz'], LPFP = ['LPF', 50, 16000, 50, 10000, 'Hz'];
const FXP = {
  hall: t => [['REV TIME', .3, t.startsWith('REV-X') ? 27 : 20, .1, { 'REVERB HALL': 2.4, 'REVERB ROOM': 1.2, 'REVERB STAGE': 1.8, 'REVERB PLATE': 2.6, 'EARLY REF.': .4, 'GATE REVERB': .5, 'REVERSE GATE': .6, 'REV-X HALL': 2.9, 'REV-X ROOM': 1.1, 'REV-X PLATE': 2.2 }[t] || 2.4, 's'], ['INI.DLY', 0, 500, 1, 20, 'ms'], ['HI.RATIO', .1, 1, .1, .6, ''], ['LO.RATIO', .1, 2.4, .1, 1.1, ''], ['DIFF.', 0, 10, 1, 7, ''], ['DENSITY', 0, 100, 1, 80, '%'], ['E/R DLY', 0, 100, 1, 16, 'ms'], ['E/R BAL.', 0, 100, 1, 50, '%'], HPFP, LPFP, ['GATE LVL', -60, 0, 1, -60, 'dB'], ['ATTACK', 0, 120, 1, 4, 'ms'], ['HOLD', 1, 1960, 1, 181, 'ms'], ['DECAY', 5, 4000, 5, 85, 'ms']],
  delay: () => [['DELAY', 1, 2700, 1, 375, 'ms'], ['FB.GAIN', -99, 99, 1, 40, '%'], ['HI.RATIO', .1, 1, .1, .6, ''], ['SYNC', 0, 1, 1, 0, 'ON'], HPFP, LPFP, ['NOTE', 1, 8, 1, 4, '/16']], mod: () => [['FREQ.', .05, 40, .05, .5, 'Hz'], ['DEPTH', 0, 100, 1, 50, '%'], ['MOD.DLY', 0, 100, 1, 8, 'ms'], ['WAVE', 0, 1, 1, 0, 'Tri'], ['LSH G', -12, 12, 1, 0, 'dB'], ['HSH G', -12, 12, 1, 0, 'dB']],
  pitch: () => [['PITCH', -12, 12, 1, 0, ''], ['FINE', -50, 50, 1, 8, 'ct'], ['DELAY', 0, 1000, 1, 0, 'ms'], ['FB.GAIN', -99, 99, 1, 0, '%'], ['MODE', 1, 10, 1, 5, '']], zerr: () => [['DRIVE', 0, 100, 1, 40, ''], ['MASTER', 0, 100, 1, 50, ''], ['TONE', -10, 10, 1, 0, ''], ['N.GATE', 0, 20, 1, 0, '']],
  kombi: () => [['REV TIME', .3, 20, .1, 2, 's'], ['INI.DLY', 0, 500, 1, 20, 'ms'], ['HI.RATIO', .1, 1, .1, .6, ''], ['REV/MOD', 0, 100, 1, 50, '%'], ['DELAY', 1, 2700, 1, 300, 'ms'], ['FB.GAIN', -99, 99, 1, 30, '%'], ['FREQ.', .05, 40, .05, .5, 'Hz'], ['DEPTH', 0, 100, 1, 40, '%'], HPFP, LPFP], filter: () => [['LOW GAIN', -96, 12, 1, 0, 'dB'], ['MID GAIN', -96, 12, 1, 0, 'dB'], ['HI. GAIN', -96, 12, 1, 0, 'dB'], ['L-M XOVR', 20, 8000, 20, 200, 'Hz'], ['M-H XOVR', 50, 8000, 50, 3000, 'Hz'], ['THRESH', -54, 0, 1, -12, 'dB']],
  freeze: () => [['REC DLY', -1000, 1000, 1, 0, 'ms'], ['TRG LVL', -60, 0, 1, -14, 'dB'], ['TRG MASK', 0, 1000, 10, 0, 'ms'], ['PITCH', -12, 12, 1, 0, ''], ['FINE', -50, 50, 1, 0, 'ct']]
};
const fxPar = t => FXP[fxGruppe(t)](t);
const fxWert = (p, v) => p[5] === 'Hz' && v >= 1000 ? (v / 1000).toFixed(2) + 'kHz' : p[5] === 'ON' ? (v ? 'ON' : 'OFF') : p[5] === 'Tri' ? (v ? 'Sine' : 'Tri') : (p[3] < 1 ? v.toFixed(p[3] < .1 ? 2 : 1) : String(v)) + p[5];
const fxNeu = (typ, inL = null, inR = null) => ({ t: 'fx', typ, p: fxPar(typ).map(p => p[4]), bal: 100, byp: false, clk: false, bpm: 120, inL, inR });
const geqNeu = () => ({ ein: null, on: false, w: Array(31).fill(0), link: null });
const rackLeer = t => t === 'geq' ? { t, a: geqNeu() } : t === 'flex' ? { t, a: geqNeu(), b: geqNeu() } : t === 'fx' ? fxNeu('REVERB HALL') : { t: 'leer' };

/* ---------- Werkszustand ---------- */
const eqNeu = () => [{ f: 125, g: 0, q: .7, t: '' }, { f: 1000, g: 0, q: .7, t: '' }, { f: 4000, g: 0, q: .7, t: '' }, { f: 10000, g: 0, q: .7, t: '' }].map(b => ({ ...b, f: FT[naechst(FT, b.f)], q: QT[naechst(QT, b.q)], an: true }));
function kanalNeu(k) {
  const e = istEin(k), c = { name: werksname(k), sym: 0, farbe: e ? 0 : 1, ph: false, att: 0, eqon: true, eqtyp: 1, eq: eqNeu(), d1: dyn(e ? 'GATE' : 'COMPRESSOR'), fader: 0, on: true, pan: 0, ins: { on: false, pt: 'PRE EQ', aus: null, ein: null }, mute: [], msafe: false, rs: { on: false, par: ['ALL'] }, link: 0, fade: false };
  if (e) { Object.assign(c, { port: null, hpfon: false, hpf: HPFT[naechst(HPFT, 80)], d2: dyn('COMPRESSOR'), dir: { on: false, pt: 'PRE HPF', aus: null, l: .75 } }); if (k.startsWith('SI')) c.pan = k[3] === 'L' ? -63 : 63; }
  if (e || istMx(k)) Object.assign(c, { st: e, mono: false, lcr: false, csr: 100 });
  if (istSt(k)) c.pan = 0;
  c.sends = {}; (e ? MXS : istMt(k) ? [] : MTS).forEach(b => c.sends[b] = { on: true, l: 0, pre: true, pan: 0 });
  return c;
}
function mixNeu() {
  const m = { ch: {}, ha: {}, aus: {}, port: {}, mxbus: folge(8, () => ({ stereo: false, typ: 1, link: false })), mtbus: folge(4, () => ({ stereo: false })), rack: {}, gm: Array(8).fill(false), gmdim: null };
  ALLE.forEach(k => m.ch[k] = kanalNeu(k)); CHS.forEach((k, i) => m.ch[k].port = i < 16 ? 'IN' + (i + 1) : 'SLOT' + (i - 15)); SIS.forEach((k, i) => m.ch[k].port = 'FX' + (5 + (i >> 1)) + 'LR'[i % 2]);
  folge(16, i => { m.ha['IN' + i] = { gain: -10, v48: false }; m.ha['SLOT' + i] = { gain: -10, v48: false }; });
  [...folge(8, i => 'OMNI' + i), ...folge(16, i => 'SLOT' + i), '2TRL', '2TRR'].forEach(p => { m.port[p] = { don: false, d: 0, ph: false, att: 0 }; m.aus[p] = null; });
  folge(6, i => m.aus['OMNI' + i] = 'MX' + i); m.aus.OMNI7 = m.aus['2TRL'] = 'STL'; m.aus.OMNI8 = m.aus['2TRR'] = 'STR'; m.aus.RECL = 'STL'; m.aus.RECR = 'STR';
  folge(4, i => m.rack[i] = rackLeer('geq')); [['REVERB HALL', 13], ['REVERB ROOM', 14], ['REVERB PLATE', 15], ['MONO DELAY', 16]].forEach((x, i) => m.rack[5 + i] = fxNeu(x[0], 'MX' + x[1]));
  return m;
}
const MIXTEILE = ['ch', 'ha', 'aus', 'port', 'mxbus', 'mtbus', 'rack', 'gm'];
const UDK0 = [['SENDS ON FADER', 'MIX 1'], ['SENDS ON FADER', 'MIX 2'], ['SENDS ON FADER', 'MIX 3'], ['SENDS ON FADER', 'MIX 4'], null, null, null, null, ['MUTE MASTER', 'MUTE GROUP 1'], ['MUTE MASTER', 'MUTE GROUP 2'], ['HELP'], ['TAP TEMPO', 'CURRENT PAGE']];
const profilNeu = () => ({ pref: { store: 1, recall: 1, patch: 0, steal: 1, dio: 1, mio: 1, acsi: 0, acso: 0, cuesel: 0, laysel: 1, popup: 1, rev: 0, stmono: 0, mfl: 0 }, udk: UDK0.map(x => x && [...x]), cfl: [...folge(16, i => 'CH' + i), 'SI1L', 'SI2L'], aus: [], kanal: [...ALLE], op: ['ha', 'proc', 'fader'] });
function zustandNeu() {
  return {
    v: 1, ...mixNeu(),
    szene: { nr: 0, geaendert: false }, szenen: { 0: { titel: 'Initial Data', schutz: 'R', kom: '', zeit: '', focus: ['ALL'], fade: { on: false, t: 0 } } }, linkpar: ['EQ', 'DYNA1', 'DYNA2', 'FADER', 'CH ON'], linksend: [...MXS], rsglob: [], rsrack: [], gcom: 0, vmaster: false,
    layer: 'l1', sel: 'CH1', mm: 0, sof: null, geqf: null, cue: [], cuemode: 'MIX', cuein: 'PFL', cueaus: 'PFL', trimin: 0, trimaus: 0,
    mon: { on: false, q: 'ST L/R', def: [], l: dbZuP(0), dim: false, dimw: -20, tbdim: false, tbdimw: -20, mono: false, link: false, p: { L: null, R: null, C: null }, phones: .6 },
    tb: { on: false, port: null, ziel: [] }, osc: { on: false, mode: 0, l: -20, f: 1000, hpf: 80, lpf: 10000, hon: false, lon: false, w: .1, i: 1, ziel: [] },
    met: { in: 'PRE HPF', aus: 'POST ON', peak: false }, rec: { outL: null, outR: null, att: 0, rate: 128, modus: 0, nr: 0, elapse: false, cuein: false, cueout: false },
    lib: { eqin: {}, eqaus: {}, dyn: {}, geq: {}, fx: {} }, wclk: 'INT48k', karte: null, src: [], skala: 3, casin: {}, casaus: {}, casport: 'OFF', cascomm: 'ALL', cascomin: 'ALL', casportin: 'OFF',
    midi: { ptx: 'MIDI', prx: 'MIDI', ctx: 1, crx: 1, an: ['pcrx', 'single', 'nrpn'], pc: {}, cc: {} }, eha: { comm: '----', port: [null, null] }, netz: { ip: [192, 168, 0, 128], gw: [192, 168, 0, 1], sm: [255, 255, 255, 0], link: '100BASE-TX' }, uhr: { off: 0, fmt: 0, h12: false }, kontrast: .5, hell: .9, panel: .8,
    nutzer: { typ: 'admin', name: 'Administrator' }, pw: '', admin: profilNeu(), gast: profilNeu(), key: null, sperre: false, trim: {}, hilfe: null, lesezeichen: null
  };
}
let Z = zustandNeu();
const profil = () => Z.nutzer.typ === 'admin' ? Z.admin : Z.nutzer.typ === 'gast' ? Z.gast : Z.key || Z.gast;
const recht = r => Z.nutzer.typ === 'admin' || !profil().aus.includes(r);
const darfK = (k, op) => Z.nutzer.typ === 'admin' || (profil().kanal.includes(k) && profil().op.includes(op));

/* ---------- Lesen und Schreiben von Kanalparametern ---------- */
const K = k => Z.ch[k];
const hole = (k, pfad) => pfad.split('.').reduce((o, s) => o == null ? o : o[s], K(k));
function lege(k, pfad, v) { const s = pfad.split('.'), l = s.pop(); s.reduce((o, x) => o[x], K(k))[l] = v; }
const kopie = x => x === undefined ? x : structuredClone(x);
/* Welche Parameter eine Link-Gruppe mitnimmt */
const LINKART = p => /^(eq|hpf|att)/.test(p) ? 'EQ' : p.startsWith('d1') ? 'DYNA1' : p.startsWith('d2') ? 'DYNA2' : p === 'fader' ? 'FADER' : p === 'on' ? 'CH ON' : /^sends\.\w+\.on/.test(p) ? 'MIX ON' : /^sends/.test(p) ? 'MIX SEND' : p === 'ph' ? 'HA' : null;
const OP = p => p === 'fader' || p === 'on' ? 'fader' : p === 'ph' || p === 'port' ? 'ha' : 'proc';
let melden = () => {};
function setz(k, pfad, v, o = {}) {
  if (!o.frei && !darfK(k, OP(pfad))) { melden('Gesperrt: Dieser Benutzer darf diesen Parameter nicht ändern (USER LEVEL).'); return false; }
  const alt = hole(k, pfad); lege(k, pfad, v); Z.szene.geaendert = true;
  const p = partner(k), eigen = /^(port|ph|name|ins|dir|sym|farbe|link|att)/.test(pfad); if (p && !eigen && !(pfad === 'pan' && !istSt(k))) lege(p, pfad, kopie(v));
  const g = K(k).link, art = LINKART(pfad), bus = (pfad.match(/^sends\.(\w+)/) || [])[1];
  if (g && art && Z.linkpar.includes(art) && (!bus || Z.linksend.includes(bus)) && !o.nurIch) EIN.forEach(z => {
    if (z === k || z === p || K(z).link !== g) return;
    const rel = pfad === 'fader' || /\.l$/.test(pfad); let w = kopie(v); if (rel && typeof alt === 'number') { const d = pZuDb(v) - pZuDb(alt), n = hole(z, pfad); w = v <= 0 ? 0 : n <= 0 && alt <= 0 ? v : dbZuP(klemm(pZuDb(n) + d, -138, 10)); }
    lege(z, pfad, w); const q = partner(z); if (q) lege(q, pfad, kopie(w));
  });
  return true;
}
/* Vorverstärker gehört zur Buchse, nicht zum Kanal */
const haVon = k => K(k).port && Z.ha[K(k).port];
function setzHa(k, was, v) {
  if (!darfK(k, 'ha')) { melden('Gesperrt: HA ist für diesen Benutzer nicht freigegeben.'); return; }
  const h = haVon(k); if (!h) return; const alt = h[was]; h[was] = v; Z.szene.geaendert = true;
  if (K(k).link && Z.linkpar.includes('HA')) EIN.forEach(z => { const q = haVon(z); if (z !== k && q && q !== h && K(z).link === K(k).link) q[was] = was === 'gain' ? klemm(q[was] + v - alt, -62, 10) : v; });
}
/* Parameter-Objekt für Regler: n = 0..1, t = Text, dreh(schritte), druck */
function par(k, pfad, typ, extra = {}) { const T0 = PT[typ], v = hole(k, pfad); return { n: pNorm(T0, v), t: T0.fmt(v), dreh: n => setz(k, pfad, pSchritt(T0, hole(k, pfad), n)), setN: x => setz(k, pfad, pAusNorm(T0, x)), ...extra }; }
function parO(obj, feld, typ, extra = {}) { const T0 = typeof typ === 'string' ? PT[typ] : typ, v = obj[feld]; return { n: pNorm(T0, v), t: (T0.fmt || String)(v), dreh: n => { obj[feld] = pSchritt(T0, obj[feld], n); if (!extra.still) Z.szene.geaendert = true; if (extra.nach) extra.nach(); }, ...extra }; }
const parGain = k => { const h = haVon(k); return h ? { n: pNorm(PT.gain, h.gain), t: PT.gain.fmt(h.gain), dreh: n => setzHa(k, 'gain', pSchritt(PT.gain, haVon(k).gain, n)) } : { n: 0, t: '--', dreh() { melden('Diese Quelle hat keinen Vorverstärker, der Regler ist ohne Funktion.'); } }; };

/* ---------- Patch ---------- */
const portT = p => !p ? '----' : p.startsWith('FX') ? 'FX' + p[2] + '|' + p[3] : p.startsWith('PB') ? 'PB|OUT ' + p[2] : p.startsWith('2TR') ? '2TR|' + p[3] : p.replace(/^(IN|SLOT|OMNI)/, '$1|');
const quelleT = q => !q ? '----' : q.startsWith('INS:') ? 'INS|' + titel(q.slice(4)) : q.startsWith('DIR:') ? 'DIR|' + titel(q.slice(4)) : q.startsWith('MON') ? 'MON|' + q[3] : istSt(q) ? 'ST|' + q[2] : q === 'MONO' ? 'MONO|' : titel(q).replace(/^(MIX |MTRX|CH )/, m => m.trim() + '|');
const OMNIS = folge(8, i => 'OMNI' + i), INS16 = folge(16, i => 'IN' + i), SLOTS = folge(16, i => 'SLOT' + i);
const portsVon = q => Object.keys(Z.aus).filter(p => Z.aus[p] === q);
function legeAus(p, q) {
  const alt = Z.aus[p]; if (alt && alt.startsWith('INS:') && K(alt.slice(4)).ins.aus === p) K(alt.slice(4)).ins.aus = null; if (alt && alt.startsWith('DIR:') && K(alt.slice(4)).dir) K(alt.slice(4)).dir.aus = null; if (alt && alt.startsWith('MON')) Z.mon.p[alt[3]] = null;
  if (q && /^(INS|DIR|MON)/.test(q)) Object.keys(Z.aus).forEach(x => { if (Z.aus[x] === q) Z.aus[x] = null; });
  Z.aus[p] = q; if (q && q.startsWith('INS:')) K(q.slice(4)).ins.aus = p; if (q && q.startsWith('DIR:')) K(q.slice(4)).dir.aus = p; if (q && q.startsWith('MON')) Z.mon.p[q[3]] = p; Z.szene.geaendert = true;
}
/* Einschleifpunkt eines Kanals lösen oder mit Rack verbinden. Rackkennung: R1a, R3b, FX5L */
function rackZiel(id) { const m = id.match(/^R(\d)([ab])$/); return m ? { r: Z.rack[m[1]], g: Z.rack[m[1]][m[2]] } : null; }
function insLoesen(k, richtung) { const i = K(k).ins, a = i[richtung]; if (!a) return; if (/^R\d/.test(a)) { const z = rackZiel(a); if (z && z.g && z.g.ein === k) z.g.ein = null; i.aus = i.ein = null; } else if (richtung === 'aus') { if (a.startsWith('FX')) { const r = Z.rack[a[2]], s = a[3] === 'L' ? 'inL' : 'inR'; if (r[s] === 'INS:' + k) r[s] = null; } else if (Z.aus[a] === 'INS:' + k) Z.aus[a] = null; i.aus = null; } else i.ein = null; Z.szene.geaendert = true; }
function insSetz(k, richtung, ziel) {
  insLoesen(k, richtung); if (!ziel) return; const i = K(k).ins;
  if (/^R\d/.test(ziel)) { insLoesen(k, 'aus'); insLoesen(k, 'ein'); const z = rackZiel(ziel); if (!z || !z.g) return; if (z.g.ein) insLoesen(z.g.ein, 'aus'); z.g.ein = k; i.aus = i.ein = ziel; }
  else if (richtung === 'aus') { if (ziel.startsWith('FX')) { Z.rack[ziel[2]][ziel[3] === 'L' ? 'inL' : 'inR'] = 'INS:' + k; i.aus = ziel; } else legeAus(ziel, 'INS:' + k); } else i.ein = ziel;
  Z.szene.geaendert = true;
}
function rackWechsel(nr, t) { const alt = Z.rack[nr]; ALLE.forEach(k => { const i = K(k).ins;['aus', 'ein'].forEach(r => { if (i[r] && (i[r].startsWith('R' + nr) || i[r].startsWith('FX' + nr))) i[r] = null; }); if (K(k).port && K(k).port.startsWith('FX' + nr) && t !== 'fx') K(k).port = null; }); Z.rack[nr] = rackLeer(t); if (t === 'fx' && alt.t === 'fx') Object.assign(Z.rack[nr], { inL: alt.inL, inR: alt.inR }); Z.szene.geaendert = true; }

/* ---------- Szenen ---------- */
const mixKopie = () => Object.fromEntries(MIXTEILE.map(t => [t, kopie(Z[t])]));
let undoRecall = null, undoStore = null;
const stempel = () => { const d = new Date(Date.now() + Z.uhr.off); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
function szeneStore(nr, name) { const alt = Z.szenen[nr]; undoStore = { nr, alt: kopie(alt) }; Z.szenen[nr] = { titel: name, kom: alt ? alt.kom : '', schutz: '', zeit: stempel(), focus: alt ? alt.focus : ['ALL'], fade: alt ? alt.fade : { on: false, t: 0 }, musik: alt ? alt.musik : null, daten: mixKopie(), fadech: ALLE.filter(k => K(k).fade) }; Z.szene = { nr, geaendert: false }; }
let fahrt = null; /* laufende Szenenüberblendung */
function szeneRecall(nr) {
  const s = Z.szenen[nr]; if (!s) return false; undoRecall = { mix: mixKopie(), szene: { ...Z.szene } };
  const n = s.daten ? kopie(s.daten) : mixNeu(), f = s.focus, alles = f.includes('ALL'), mit = x => alles || f.includes(x), vorher = Object.fromEntries(ALLE.map(k => [k, K(k).fader]));
  ALLE.forEach(k => {
    const alt = Z.ch[k], neu = n.ch[k], ein = istEin(k), r = alt.rs, safe = x => r.on && (r.par.includes('ALL') || r.par.includes(x)), g = Z.rsglob;
    if (!mit(ein ? 'EIN' : 'AUS')) { const port = neu.port, ins = neu.ins, dir = neu.dir; Z.ch[k] = alt; if (mit('PIN') && !g.includes('INPUT PATCH') && ein) alt.port = port; if (mit('PAUS')) { alt.ins = ins; if (dir) alt.dir = dir; } return; }
    const halt = p => { neu[p] = alt[p]; };
    halt('msafe'); halt('rs'); if (safe('ALL')) { Z.ch[k] = alt; return; }
    if (ein && (!mit('PIN') || g.includes('INPUT PATCH'))) halt('port'); if (g.includes(ein ? 'INPUT NAME' : 'OUTPUT NAME')) ['name', 'sym', 'farbe'].forEach(halt);
    if (safe('EQ'))['eq', 'eqon', 'eqtyp', 'att', 'hpf', 'hpfon'].forEach(p => p in alt && halt(p)); if (safe('DYNA1')) halt('d1'); if (safe('DYNA2') && ein) halt('d2'); if (safe('FADER')) halt('fader'); if (safe('CH ON')) halt('on'); if (safe('HA')) halt('ph');
    Object.keys(neu.sends).forEach(b => { if (safe('MIX ON') || safe('MTRX ON')) neu.sends[b].on = alt.sends[b].on; if (safe('MIX SEND') || safe('MTRX SEND')) Object.assign(neu.sends[b], { l: alt.sends[b].l, pre: alt.sends[b].pre, pan: alt.sends[b].pan }); if (istMx(b) && K(b).rs.on && K(b).rs.par.includes('WITH MIX SEND')) neu.sends[b] = alt.sends[b]; });
    Z.ch[k] = neu;
  });
  if (mit('HA')) { const geschuetzt = EIN.filter(k => K(k).rs.on && /ALL|HA/.test(K(k).rs.par.join())).map(k => K(k).port); Object.keys(n.ha).forEach(p => { if (!geschuetzt.includes(p)) Z.ha[p] = n.ha[p]; }); }
  if (mit('PAUS') && !Z.rsglob.includes('OUTPUT PATCH')) { Z.aus = n.aus; Z.port = n.port; } if (mit('AUS')) { Z.mxbus = n.mxbus; Z.mtbus = n.mtbus; } if (mit('RACK')) Object.keys(n.rack).forEach(r => { if (!Z.rsrack.includes(+r)) Z.rack[r] = n.rack[r]; }); Z.gm = n.gm;
  fahrt = null; if (s.fade.on && s.fade.t > 0 && Z.szene.nr !== nr) { const l = (s.fadech || []).filter(k => Math.abs(vorher[k] - K(k).fader) > .001); if (l.length) { fahrt = { t0: Date.now(), ms: s.fade.t * 1000, l: l.map(k => ({ k, a: vorher[k], z: K(k).fader })) }; l.forEach(k => K(k).fader = vorher[k]); } }
  Z.szene = { nr, geaendert: false }; return true;
}
function fahrtSchritt(gehalten = () => false) { if (!fahrt) return false; const u = Math.min(1, (Date.now() - fahrt.t0) / fahrt.ms); fahrt.l = fahrt.l.filter(f => !gehalten(f.k)); fahrt.l.forEach(f => K(f.k).fader = f.a + (f.z - f.a) * u); if (u >= 1) fahrt = null; return true; }

/* ---------- Bibliotheken (Presetnamen üblich, Werte angenähert) ---------- */
const e4 = (...a) => { const n = eqNeu(); a.forEach((x, i) => { if (x) Object.assign(n[i], { f: FT[naechst(FT, x[0])], g: x[1], q: QT[naechst(QT, x[2] || .7)], t: x[3] || '' }); }); return n; };
const EQLIB = [['Bass Drum 1', [100, 3, 1.2], [265, -3.5, 10], [1060, 0, .9], [5300, 4, 0, 'hs']], ['Bass Drum 2', [80, 8, 1.4], [400, -7, 4.5], [2500, 6, 2.2], [12500, 0, .7]], ['Snare Drum 1', [130, -.5, 1.2], [1000, 0, 4.5], [3150, 3, .1], [5000, 4.5, 0, 'hs']], ['Snare Drum 2', [180, 1.5, 0, 'ls'], [335, -8.5, 10], [2360, 2.5, .7], [4000, 4, .1]], ['Tom-tom 1', [212, 2, 1.4], [670, -7.5, 10], [4500, 2, 1.2], [6300, 1, .3]], ['Cymbal', [106, -2, 0, 'ls'], [425, 0, 8], [1060, 0, .9], [13200, 3, 0, 'hs']], ['High Hat', [95, -4, 0, 'ls'], [425, -2.5, .5], [2800, 1, 1], [7500, .5, 0, 'hs']], ['Percussion', [100, -4.5, 0, 'ls'], [400, 0, 4.5], [2800, 2, .6], [17000, 0, 0, 'hs']], ['E.Bass 1', [35, -7.5, 0, 'ls'], [112, 4.5, 5], [2000, 2.5, 4.5], [4000, 0, 0, 'hs']], ['E.Bass 2', [112, 3, .1], [112, 0, 5], [2240, 2.5, 6.3], [4000, .5, 0, 'hs']], ['Syn.Bass 1', [85, 3.5, .1], [950, 8.5, 8], [4000, 0, 4.5], [12500, 0, 0, 'hs']], ['Piano 1', [95, -6, 0, 'ls'], [950, 0, 8], [3150, 2, .9], [7500, 4, 0, 'hs']], ['E.G.Clean', [265, 2, .2], [1000, -5.5, 9], [3150, .5, 6.3], [5300, 2.5, 0, 'hs']], ['E.G.Crunch 1', [140, 4.5, 8], [1000, 0, 4.5], [1900, 2, .6], [5600, 2, .2]], ['E.G.Dist. 1', [355, 5, 0, 'ls'], [950, 0, 9], [3350, 3.5, 10], [12500, 0, 0, 'hs']], ['A.G.Stroke 1', [106, -2, .9], [1000, 1, 4.5], [1900, 0, 3.5], [5300, 4, 0, 'hs']], ['A.G.Arpeg. 1', [224, -.5, 0, 'ls'], [1000, 0, 4.5], [4000, 0, 4.5], [6700, 2, .1]], ['Brass Sec.', [90, -2, 2.8, 'ls'], [850, -1, 2], [2120, 1.5, .7], [4500, 3, .3]], ['Male Vocal 1', [190, -.5, .1], [1000, 0, 4.5], [2000, 2, .6], [6700, 3.5, .1]], ['Male Vocal 2', [170, 2.5, .1], [236, -5, 10], [2650, 2.5, .6], [6700, 4, 0, 'hs']], ['Female Vo. 1', [118, -1, .2], [400, 1, .5], [2650, 1.5, .5], [6000, 2, .1]], ['Female Vo. 2', [112, -7, .2], [335, 1.5, .2], [2000, 2.5, .2], [6700, 3, 0, 'hs']], ['Chorus&Harmo', [90, -2, 2.8], [850, -1, 2], [2120, 1.5, .7], [4500, 3, .7]], ['Total EQ 1', [95, -.5, 7], [950, 0, 2.2], [2120, 3, 5.6], [16000, 6.5, 0, 'hs']]].map(x => ({ titel: x[0], d: { eq: e4(...x.slice(1)) } }));
const EQAUSLIB = [['PA Hum Cut', [50, -6, 10], [100, -4, 10], 0, 0], ['Vocal Range', [200, -2, 1], [1000, 0, 1], [3150, 2, 1], 0], ['Loudness', [80, 4, 0, 'ls'], 0, 0, [8000, 3, 0, 'hs']]].map(x => ({ titel: x[0], d: { eq: e4(...x.slice(1)) } }));
const DYNLIB = [['Gate', 'GATE', {}], ['Ducking', 'DUCKING', {}], ['A.Dr.BD Gate', 'GATE', { thr: -11, range: -53, rel: 238 }], ['A.Dr.SN Gate', 'GATE', { thr: -8, range: -23, atk: 1, rel: 238 }], ['De-Esser', 'DE-ESSER', {}], ['Comp', 'COMPRESSOR', {}], ['Expand', 'EXPANDER', {}], ['Compander(H)', 'COMPANDER-H', {}], ['Compander(S)', 'COMPANDER-S', {}], ['A.Dr.BD Comp', 'COMPRESSOR', { thr: -24, ratio: 3, atk: 9, rel: 58, gain: 5.5 }], ['A.Dr.SN Comp', 'COMPRESSOR', { thr: -17, ratio: 2.5, atk: 8, rel: 12, gain: 3.5 }], ['E.B.Finger', 'COMPRESSOR', { thr: -12, ratio: 2, atk: 15, rel: 470, gain: 4.5 }], ['E.B.Slap', 'COMPRESSOR', { thr: -12, ratio: 1.7, atk: 6, rel: 133, gain: 4 }], ['Piano1', 'COMPRESSOR', { thr: -9, ratio: 2.5, atk: 17, rel: 238, gain: 1 }], ['E.Guitar', 'COMPRESSOR', { thr: -8, ratio: 3.5, atk: 7, rel: 261, gain: 2.5 }], ['A.Guitar', 'COMPRESSOR', { thr: -10, ratio: 2.5, atk: 5, rel: 238, gain: 1.5 }], ['Strings1', 'COMPRESSOR', { thr: -11, ratio: 2, atk: 33, rel: 749, gain: 2.5 }], ['Vocal1', 'COMPRESSOR', { thr: -15, ratio: 3, atk: 8, rel: 200, gain: 4 }], ['Vocal2', 'COMPRESSOR', { thr: -20, ratio: 2, atk: 5, rel: 180, gain: 4.5 }], ['Total Comp1', 'COMPRESSOR', { thr: -18, ratio: 3.5, atk: 94, rel: 447, gain: 6 }]].map(x => ({ titel: x[0], d: { ...dyn(x[1], true), ...x[2] } }));
const LIBS = {
  eqin: { titel: 'INPUT EQ LIBRARY', fest: EQLIB, max: 199, ab: 1 }, eqaus: { titel: 'OUTPUT EQ LIBRARY', fest: EQAUSLIB, max: 199, ab: 1 }, dyn: { titel: 'DYNAMICS LIBRARY', fest: DYNLIB, max: 199, ab: 1 },
  geq: { titel: 'GEQ LIBRARY', fest: [{ titel: 'Initial Data', d: { w: Array(31).fill(0), t: '31BandGEQ' } }], max: 199, ab: 0 }, fx: { titel: 'EFFECT LIBRARY', fest: FXTYP.map(t => ({ titel: t.replace(/[A-Z]+/g, a => a[0] + a.slice(1).toLowerCase()), d: { typ: t, p: fxPar(t).map(p => p[4]), bal: 100 } })), max: 199, ab: 1 }
};
const libEintrag = (a, nr) => LIBS[a].fest[nr - LIBS[a].ab] ? { ...LIBS[a].fest[nr - LIBS[a].ab], fest: true } : Z.lib[a][nr];

/* ---------- Kanäle kopieren, verschieben, löschen, verbinden ---------- */
const KOPIEN = ['ph', 'att', 'eqon', 'eqtyp', 'eq', 'd1', 'd2', 'hpfon', 'hpf', 'fader', 'on', 'pan', 'st', 'mono', 'lcr', 'csr', 'sends', 'mute'];
function kanalKopie(von, nach, art) { const a = K(von), b = K(nach);(art && !istEin(von) ? [] : KOPIEN).forEach(p => { if (p in a && p in b && !(p === 'sends' && !istEin(von))) b[p] = kopie(a[p]); }); if (!istEin(von) && art) { if (art.modul) KOPIEN.forEach(p => { if (p in a && p in b && p !== 'sends') b[p] = kopie(a[p]); }); if (art.send && istMx(von)) EIN.forEach(k => K(k).sends[nach] = kopie(K(k).sends[von])); } Z.szene.geaendert = true; }
function kanalMove(von, nach) { const l = von.startsWith('CH') ? CHS : SIS, a = l.indexOf(von), b = l.indexOf(nach); if (a < 0 || b < 0) return; const w = l.map(k => Z.ch[k]), [x] = w.splice(a, 1); w.splice(b, 0, x); l.forEach((k, i) => Z.ch[k] = w[i]); Z.szene.geaendert = true; }
function kanalClear(k) { const n = kanalNeu(k); n.port = K(k).port; insLoesen(k, 'aus'); insLoesen(k, 'ein'); Z.ch[k] = n; const p = partner(k); if (p) { const q = kanalNeu(p); q.port = K(p).port; Z.ch[p] = q; } Z.szene.geaendert = true; }
function linkSchalten(a, b) {
  if (!istEin(a) || !istEin(b) || a === b) return; const A = K(a), B2 = K(b), zusammen = A.link && A.link === B2.link, mit = k => { const p = partner(k); return p ? [k, p] : [k]; };
  if (zusammen) { mit(b).forEach(k => K(k).link = 0); const rest = EIN.filter(k => K(k).link === A.link); if (rest.length <= mit(a).length) rest.forEach(k => K(k).link = 0); }
  else { let g = A.link; if (!g) { const benutzt = new Set(EIN.map(k => K(k).link)); g = 1; while (benutzt.has(g)) g++; } mit(a).concat(mit(b)).forEach(k => K(k).link = g); const P2 = Z.linkpar; if (P2.includes('EQ'))['eq', 'eqon', 'eqtyp', 'hpf', 'hpfon'].forEach(p => B2[p] = kopie(A[p])); if (P2.includes('DYNA1')) B2.d1 = kopie(A.d1); if (P2.includes('DYNA2')) B2.d2 = kopie(A.d2); if (P2.includes('CH ON')) B2.on = A.on; }
  Z.szene.geaendert = true;
}
const stumm = k => !K(k).msafe && K(k).mute.some(g => Z.gm[g - 1]);
