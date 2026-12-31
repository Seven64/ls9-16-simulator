# Entwicklung

**Deutsch** · [English](en/DEVELOPMENT.md)

Reines JavaScript ohne Framework und ohne Build. `index.html` öffnen genügt.

## Aufbau des Codes

| Datei | Aufgabe |
|---|---|
| `js/modell.js` | Zustand des Pults, Kanäle, Libraries, Szenen |
| `js/signal.js` | Signalweg: 10 Frequenzbänder je Quelle bis zu jedem Ausgang |
| `js/aufbau.js` | Geräte, Kabel, Strom, Raum, Lautsprecher, Vorlagen |
| `js/audio.js` | hörbarer Ton, Live-Eingang, Effekte |
| `js/zeichnen.js`, `js/display.js`, `js/seiten1.js` bis `seiten3.js` | Display und alle Menüseiten |
| `js/pult.js` | Bedienfeld, Tastatur, LEDs |
| `js/buehne.js` | Ansichten Aufbau und Raum |
| `js/pruefung.js` | Fehlersuche und Packliste |
| `js/app.js` | Start, Speichern, Reiter, Hauptschleife |
| `desktop/` | Windows-Programm (Electron) |

`js/signal.js` und `js/aufbau.js` greifen nicht auf die Seite zu.

## Prüfen

Voraussetzungen: Node 22 oder neuer, Python 3.

```sh
npm install --no-save playwright@1.63.0
npx playwright install chromium
node tools/pruefen.js            # alles
node tools/pruefen.js bilder ton # Bilder nach bilder/, nur Teil „ton“
```

Teile: `seiten` (alle Menüs und 6000 zufällige Schritte), `pult`, `ton`, `handy`.

```sh
python3 tools/version.py         # vor jedem Commit: Versionsstempel in index.html
python3 tools/links.py           # Links und Bilder der Dokumentation
python3 tools/schaubilder.py     # Logo und Schaubild neu zeichnen
python3 tools/einzeldatei.py simulator.html  # alles in einer HTML-Datei
```

## Windows-Programm bauen

Unter Windows:

```sh
cd desktop
npm ci
npm run exe      # Ergebnis: desktop/dist/LS9-16-Simulator-Setup.exe
npm start        # ohne Installer starten
```

## Release

1. Version in `desktop/package.json` und `desktop/package-lock.json` erhöhen, Abschnitt im [CHANGELOG](../CHANGELOG.md) anlegen.
2. Nach dem Merge den Tag `v<Version>` setzen oder auf GitHub ein Release mit diesem Tag anlegen. Die Dateien kommen automatisch dazu.

Der Ablauf [release.yml](../.github/workflows/release.yml) baut den Installer unter Windows, installiert und startet ihn zur Probe und
veröffentlicht ihn erst danach, zusammen mit Projekt-ZIP und Prüfsummen. Von Hand gestartet, läuft er als Probe ohne Veröffentlichung.
