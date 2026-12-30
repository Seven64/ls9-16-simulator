"""Baut den ganzen Simulator als eine HTML-Datei: python3 tools/einzeldatei.py ziel.html"""
import base64, pathlib, re, sys
W = pathlib.Path(__file__).resolve().parent.parent
lies = lambda p: (W / p.split('?')[0]).read_text(encoding='utf-8')
css = re.sub(r'url\(\.\./(fonts/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((W / m[1]).read_bytes()).decode() + ')', lies('css/stil.css'))
h = lies('index.html')
h = re.sub(r'<link rel="stylesheet" href="[^"]+">', lambda m: '<style>' + css + '</style>', h)
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + lies(m[1]).replace('</script', '<\\/script') + '</script>', h)
assert 'src="js/' not in h and '../fonts' not in h
pathlib.Path(sys.argv[1]).write_text(h, encoding='utf-8')
