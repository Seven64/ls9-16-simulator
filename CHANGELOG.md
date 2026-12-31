# Changelog

Alle wichtigen Änderungen am LS9-16 Simulator. Aufbau nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/). Installer und
Prüfsummen stehen beim jeweiligen [Release](https://github.com/Seven64/ls9-16-simulator/releases).

## [1.0.1] - 2026-12-31

### Behoben

- Installer, Projekt-ZIP und Prüfsummen hängen jetzt am Release. Bei 1.0.0 fehlten sie, weil der Windows-Test des Release-Ablaufs das
  Programmfenster nicht erkannte. Der Simulator selbst ist unverändert.

## [1.0.0] - 2026-12-30

Erste Version.

### Hinzugefügt

- **Pult:** alle Menüs des Yamaha LS9-16, Bedienung nur über das Bedienfeld, vergrößertes Display, Finger, Maus und Tastatur.
- **Aufbau:** Geräte, Kabel und Stromverteilung mit FI, Sicherungen und Kabeltrommel. Lautsprecher nach dem LD Systems DAVE 8 XS.
- **Raum:** Standorte, Lautstärke und Rückkopplung.
- **Prüfung:** Fehlerliste mit Sprung zur Stelle, Packliste.
- **Ton:** Testklänge, Mikrofon und Audio-Interface bis 8 Kanäle, Computerton, eigene Musikdatei.
- **Vorlagen:** DAVE 8 XS am Main, Sub über Matrix, Kleine Band, Leere Bühne.
- **Windows-Programm** mit Installer, läuft ohne Internet. Der Installer ist nicht signiert.
- **Dokumentation** auf Deutsch und Englisch.

### Behoben

- Der Hintergrund wurde gelb, wenn eine Vorlage geladen oder derselbe Reiter noch einmal gewählt wurde.
- Der Ton startete nicht, wenn `index.html` direkt als Datei geöffnet wurde.

[1.0.1]: https://github.com/Seven64/ls9-16-simulator/releases/tag/v1.0.1
[1.0.0]: https://github.com/Seven64/ls9-16-simulator/releases/tag/v1.0.0
