"""Zeichnet Logo und Signalfluss für die README (Texte als Pfade). Braucht: pip install fonttools brotli"""
import pathlib
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
W = pathlib.Path(__file__).resolve().parent.parent
Z = W / 'docs/assets'
F = {g: TTFont(W / f'fonts/barlow-latin-{g}-normal.woff2') for g in (400, 600)}


def text(s, x, y, gr, farbe, dick=400, mitte=False):
    f = F[dick]; gs, cm, k = f.getGlyphSet(), f.getBestCmap(), gr / f['head'].unitsPerEm
    n = [cm[ord(c)] for c in s]
    b = sum(f['hmtx'][g][0] for g in n) * k
    x -= b / 2 if mitte else 0
    p = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for g in n:
        gs[g].draw(TransformPen(p, (k, 0, 0, -k, x, y))); x += f['hmtx'][g][0] * k
    return f'<path fill="{farbe}" d="{p.getCommands()}"/>', b


def logo(name, c):
    t, b = text('LS9-16 Simulator', 58, 34, 30, c, 600)
    m = ''.join(f'<path d="M{x} 5V43" stroke="{c}" stroke-width="3" stroke-linecap="round"/><rect x="{x - 6}" y="{y}" width="12" height="9" rx="2" fill="{c}"/>' for x, y in ((9, 25), (24, 10), (39, 18)))
    w = round(58 + b + 4)
    (Z / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w * 4}" height="192" viewBox="0 0 {w} 48" role="img" aria-label="LS9-16 Simulator">\n<title>LS9-16 Simulator</title>\n{m}{t}\n</svg>\n')


TXT = {'': dict(t='Signalfluss und Strom im Simulator', a='Ton', b='Strom', r1=[('Quellen', 'Mikrofon, Laptop,', 'dein Rechner'), ('Yamaha LS9-16', 'IN 1–16, Mischpult,', 'OMNI OUT 1–8'), ('DAVE 8 XS Sub', 'Weiche und', 'Endstufen'), ('Satelliten', 'links und rechts,', 'Hörplatz')], k=['XLR', 'XLR', 'Speakon'], r2=[('CEE-Dose', '32 A'), ('Stromverteiler', 'FI, 6 Sicherungen'), ('Steckdosenleiste', 'Pult, DAVE, Licht')]),
       '-en': dict(t='Signal flow and power in the simulator', a='Audio', b='Power', r1=[('Sources', 'microphone, laptop,', 'your computer'), ('Yamaha LS9-16', 'IN 1–16, mixer,', 'OMNI OUT 1–8'), ('DAVE 8 XS sub', 'crossover and', 'amplifiers'), ('Satellites', 'left and right,', 'listener')], k=['XLR', 'XLR', 'Speakon'], r2=[('CEE outlet', '32 A'), ('Power distro', 'RCD, 6 breakers'), ('Power strip', 'desk, DAVE, lights')])}


def fluss(sp, dunkel):
    v, h, g = ('#FFFFFF', '#0A0A0A', '#A8A8A4') if dunkel else ('#0A0A0A', '#FFFFFF', '#5A5A57')
    d = TXT[sp]; o = []; T = lambda *a, **k: o.append(text(*a, **k)[0])
    T(d['a'], 0, 52, 17, v, 600); T(d['b'], 0, 186, 17, v, 600)
    pfeil = lambda x, y, l: o.append(f'<path d="M{x} {y}H{x + l}M{x + l - 6} {y - 4}L{x + l} {y}L{x + l - 6} {y + 4}" stroke="{v}" fill="none"/>')
    for i, (a, b, c) in enumerate(d['r1']):
        x = 70 + i * 228; voll = i in (1, 2)
        o.append(f'<rect x="{x}.5" y="0.5" width="164" height="91" rx="6" fill="{v if voll else "none"}" stroke="{v if voll else g}"/>')
        T(a, x + 82, 32, 18, h if voll else v, 600, True); T(b, x + 82, 55, 14, h if voll else g, 400, True); T(c, x + 82, 73, 14, h if voll else g, 400, True)
        if i < 3: pfeil(x + 170, 46, 52); T(d['k'][i], x + 196, 36, 13, g, 400, True)
    for i, (a, b) in enumerate(d['r2']):
        x = 70 + i * 228
        o.append(f'<rect x="{x}.5" y="144.5" width="164" height="67" rx="6" fill="none" stroke="{g}"/>')
        T(a, x + 82, 174, 18, v, 600, True); T(b, x + 82, 196, 14, g, 400, True)
        if i < 2: pfeil(x + 170, 178, 52)
    (Z / f'signalfluss{sp}-{"dark" if dunkel else "light"}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="920" height="213" viewBox="0 0 920 213" role="img" aria-label="{d["t"]}">\n<title>{d["t"]}</title>\n' + '\n'.join(o) + '\n</svg>\n')


Z.mkdir(parents=True, exist_ok=True)
logo('logo-black.svg', '#0A0A0A'); logo('logo-white.svg', '#FFFFFF')
for s in TXT:
    fluss(s, False); fluss(s, True)
