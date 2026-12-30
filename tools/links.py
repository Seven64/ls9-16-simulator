"""Prüft Links, Sprungmarken und Bilder in allen Markdown-Dateien (nur innerhalb des Projekts)"""
import pathlib
import re
import sys
W = pathlib.Path(__file__).resolve().parent.parent
AUS = {'node_modules', '.git', 'dist', 'web'}
DATEIEN = [p for p in W.rglob('*.md') if not AUS & set(p.relative_to(W).parts)]


def marken(p):
    t = re.sub(r'```.*?```', '', p.read_text(encoding='utf-8'), flags=re.S)
    return {re.sub(r'[^\w\- ]', '', h.strip().lower()).replace(' ', '-') for h in re.findall(r'^#{1,6} (.+)$', t, flags=re.M)}


fehler, n = [], 0
for p in DATEIEN:
    t = re.sub(r'```.*?```', '', p.read_text(encoding='utf-8'), flags=re.S)
    for z in re.findall(r'\]\(([^)\s]+)\)', t) + re.findall(r'(?:href|src|srcset)="([^"]+)"', t):
        if re.match(r'https?:|mailto:', z):
            continue
        n += 1
        datei, _, marke = z.partition('#')
        ziel = (p.parent / datei).resolve() if datei else p
        if not ziel.exists():
            fehler.append(f'{p.relative_to(W)}: {z} fehlt')
        elif marke and marke not in marken(ziel):
            fehler.append(f'{p.relative_to(W)}: Sprungmarke {z} fehlt')
print('\n'.join(fehler) or f'{n} Links in {len(DATEIEN)} Dateien in Ordnung')
sys.exit(bool(fehler))
