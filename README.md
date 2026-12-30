# LS9-16 Aufbau-Simulator

Kompletten Aufbau im Browser testen: Yamaha LS9-16, LD Systems DAVE 8 XS, Kabel und Strom.

**Live: https://seven64.github.io/ls9-16-simulator/**

## Ansichten

- **Pult:** alle Menüs und Funktionen. Bedient wird nur über Tasten, Regler und Fader des Pults. Das Display ist daneben vergrößert zu sehen und reagiert nicht auf Tippen.
- **Aufbau:** Geräte hinzufügen, Kabel von Buchse zu Buchse ziehen, Strom verteilen. Falsche Verbindungen werden mit Begründung abgelehnt.
- **Raum:** Boxen, Mikrofone und Hörplatz verschieben, Lautstärke im Raum sehen.
- **Prüfung:** findet Fehler im ganzen Aufbau und erstellt eine Packliste.

## Ton vom eigenen Rechner

Oben auf **Ton** tippen.

- **Mikrofon oder Audio-Interface:** bis zu 8 Kanäle, je nach Browser und Gerät.
- **Computerton:** Ton eines Tabs oder des ganzen Rechners, in Chrome und Edge.
- **Eigene Musikdatei:** bleibt auf dem Gerät.

Der Ton kommt am Gerät „Dein Rechner: Live-Eingang“ heraus und läuft per Kabel ins Pult. Kopfhörer benutzen, sonst pfeift es wirklich.

## Bedienung

| Eingabe | Wirkung |
| --- | --- |
| Finger, Maus | Taste drücken, Regler und Fader ziehen, Wählrad im Kreis drehen, Regler antippen = drücken |
| Mausrad | Regler unter dem Zeiger drehen |
| Pfeile, Enter, + und − | Cursor, ENTER, INC und DEC |
| 1–8, mit Umschalt 9–16 | SEL |
| H, S, O, E, J, R, M, G, T | HOME, SCENE, MONITOR, SETUP, CHANNEL JOB, RECORDER, METER, RACK 1-4, RACK 5-8 |
| Y, X, C, V | Layer 1-16, 17-32, MASTER, CUSTOM FADER |
| „Taste halten“ oder Umschalt + Klick | Taste bleibt gedrückt, für Kombinationen |

## Grenzen

- Inoffizielles Übungsprogramm, nicht mit Yamaha oder LD Systems verbunden, nicht an echten Geräten gemessen.
- Beim DAVE 8 XS sind Trennfrequenz (150 Hz), Eingangsempfindlichkeit und Stromaufnahme geschätzt. Der Hersteller nennt sie nicht.
- Schalldruck, Rückkopplung und Effektklang sind Näherungen. Laufzeiten (Delay) wirken im Display, aber nicht im hörbaren Ton.
- Preset-Werte der Libraries sind angenähert.
- Kaskade, MIDI-Geräte und Slot-Karten lassen sich einstellen, es hängt aber kein zweites Gerät daran.

## Ohne Internet

- **Als Datei:** Projekt als ZIP laden, entpacken und `index.html` in Chrome oder Edge öffnen.
- **Als Windows-Programm:** in `desktop/` einmal `npm install`, dann `npm run exe`. Der Installer liegt danach in `desktop/dist/`. Er ist nicht signiert, Windows warnt deshalb beim ersten Start.
- **Alles in einer HTML-Datei:** `python3 tools/einzeldatei.py ziel.html`

## Entwicklung

Kein Build nötig, `index.html` öffnen genügt. Vor einem Commit `python3 tools/version.py`, Prüfung mit `node tools/pruefen.js` (braucht Playwright).

Schriften: Barlow und VT323 unter der SIL Open Font License, siehe `fonts/`.
