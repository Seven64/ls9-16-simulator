"""Hängt an CSS und JS in den HTML-Seiten eine Prüfsumme an, damit Browser nach einem Update keine alten Dateien zeigen.
Vor jedem Commit ausführen: python3 tools/version.py"""
import hashlib, pathlib, re
W = pathlib.Path(__file__).resolve().parent.parent
def stempeln(html):
    def neu(m):
        return f'{m[1]}="{m[2]}?v={hashlib.sha256((W / m[2]).read_bytes()).hexdigest()[:8]}"'
    return re.sub(r'(src|href)="((?:js|css)/[^"?]+)(?:\?v=\w+)?"', neu, html)
if __name__ == '__main__':
    for p in W.glob('*.html'):
        p.write_text(stempeln(p.read_text(encoding='utf-8')), encoding='utf-8'); print(p.name, 'gestempelt')
