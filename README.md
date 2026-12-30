<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-black.svg">
    <img src="docs/assets/logo-black.svg" alt="LS9-16 Simulator" height="64">
  </picture>
</h1>

<p align="center"><b>Deutsch</b> · <a href="README.en.md">English</a></p>

<p align="center">
  Einen kompletten Tonaufbau am Bildschirm testen:<br>
  Yamaha LS9-16, LD Systems DAVE 8 XS, Kabel, Strom und Ton vom eigenen Rechner.
</p>

<p align="center">
  <a href="https://github.com/Seven64/ls9-16-simulator/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Seven64/ls9-16-simulator/ci.yml?branch=main&amp;label=CI&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Stand der CI"></a>
  <a href="https://github.com/Seven64/ls9-16-simulator/releases"><img src="https://img.shields.io/github/v/release/Seven64/ls9-16-simulator?label=Release&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Aktuelles Release"></a>
  <img src="https://img.shields.io/badge/Projekt-inoffiziell-5A5A57?labelColor=0A0A0A" alt="Inoffizielles Projekt">
</p>

<p align="center">
  <a href="https://seven64.github.io/ls9-16-simulator/"><b>Im Browser starten</b></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#bedienung">Bedienung</a> ·
  <a href="#dokumentation">Dokumentation</a> ·
  <a href="#grenzen">Grenzen</a>
</p>

![Pult mit vergrößertem Display](docs/images/pult.png)

> [!IMPORTANT]
> Inoffizielles Übungsprogramm, nicht mit Yamaha oder LD Systems verbunden und nicht an echten Geräten gemessen.
> Pegel, Schalldruck und Strom sind Näherungen. Vor einer Veranstaltung am echten Aufbau prüfen: [Grenzen](#grenzen).

## Übersicht

| Bereich | Was der Simulator kann |
|---|---|
| **Pult** | Alle Menüs des LS9-16, bedient nur über Tasten, Regler, Wählrad und Fader. Das Display ist daneben groß zu sehen und reagiert wie beim echten Gerät nicht auf Tippen |
| **Aufbau** | Geräte hinzufügen und Kabel von Buchse zu Buchse ziehen. Falsche Verbindungen lehnt er mit Begründung ab |
| **Strom** | CEE-Dose, Verteiler mit FI und sechs Sicherungen, Leisten, Kabeltrommel. Überlast und defekte Kabel lösen aus |
| **Raum** | Boxen, Mikrofone und Hörplatz verschieben, Lautstärke im Raum sehen, Rückkopplung erleben |
| **Prüfung** | Findet Fehler im ganzen Aufbau, springt zur Stelle und erstellt eine Packliste |
| **Ton vom Rechner** | Mikrofon, Audio-Interface (bis 8 Kanäle), Computerton oder eigene Musikdatei [ins Pult geben](docs/BENUTZERHANDBUCH.md#5-ton-vom-eigenen-rechner) |
| **Geräte** | Windows-Programm oder Browser, auch auf Handy und Tablet, mit Finger, Maus oder Tastatur |

## Quickstart

| Weg | So geht es | Internet |
|---|---|---|
| **Browser** | [seven64.github.io/ls9-16-simulator](https://seven64.github.io/ls9-16-simulator/) öffnen | ja |
| **Windows-Programm** | `LS9-16-Simulator-Setup.exe` aus den [Releases](https://github.com/Seven64/ls9-16-simulator/releases) installieren | nein |
| **ZIP** | [Projekt laden](https://github.com/Seven64/ls9-16-simulator/archive/refs/heads/main.zip), entpacken, `index.html` in Chrome oder Edge öffnen | nein |

Der Installer ist nicht signiert, Windows warnt deshalb beim ersten Start:
[Installation Schritt für Schritt](docs/INSTALLATION.md).

Danach geht es mit dem [Rundgang in 10 Minuten](docs/GUIDE.md) weiter, vom ersten Ton bis zur Fehlersuche.

## So hängt alles zusammen

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/signalfluss-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/signalfluss-light.svg">
  <img src="docs/assets/signalfluss-light.svg" alt="Ton: Quellen gehen per XLR ins Yamaha LS9-16, von dort per XLR in den DAVE 8 XS Sub und per Speakon zu den Satelliten. Strom: CEE-Dose, Stromverteiler mit FI und sechs Sicherungen, Steckdosenleiste." width="100%">
</picture>
</p>

- **Jedes Kabel zählt.** Ohne Kabel, ohne Strom oder mit geschlossenem Fader kommt am Hörplatz nichts an.
- **Display und Ton stimmen überein.** Beide benutzen dieselbe Rechnung für den Signalweg.
- **Nichts wird hochgeladen.** Ton, Musikdateien und dein Stand bleiben auf deinem Gerät.

## Bedienung

| Eingabe | Wirkung |
|---|---|
| **Finger oder Maus** | Taste drücken, Regler und Fader ziehen, Wählrad im Kreis drehen, Regler antippen = drücken |
| **Mausrad** | Regler unter dem Zeiger drehen |
| **Pfeile**, `Enter`, `+`, `-` | Cursor, ENTER, INC und DEC |
| `1`–`8`, mit Umschalt 9–16 | SEL der Kanäle |
| `H` `S` `O` `E` `J` `R` `M` `G` `T` | HOME, SCENE MEMORY, MONITOR, SETUP, CHANNEL JOB, RECORDER, METER, RACK 1-4, RACK 5-8 |
| `Y` `X` `C` `V` | Layer 1-16, 17-32, MASTER, CUSTOM FADER |
| **„Taste halten“** oder Umschalt + Klick | Taste bleibt gedrückt, für Kombinationen |

[Alles Weitere im Benutzerhandbuch](docs/BENUTZERHANDBUCH.md)

<details>
<summary><b>Weitere Bilder der Oberfläche</b></summary>

| | |
|---|---|
| ![Aufbau mit Kabeln](docs/images/aufbau.png) | ![Raum mit Lautstärke](docs/images/raum.png) |
| Aufbau mit Kabeln und Stromverteilung | Raum mit Lautstärke in Farben |
| ![Prüfung](docs/images/pruefung.png) | ![Sub über Matrix](docs/images/sub-matrix.png) |
| Prüfung mit Fehlern und Packliste | Vorlage „Sub über Matrix“ |

</details>

## Grenzen

- Beim DAVE 8 XS sind Trennfrequenz (150 Hz), Eingangsempfindlichkeit und Stromaufnahme geschätzt.
- Schalldruck, Rückkopplung und Effektklang sind Näherungen. Laufzeiten (Delay) wirken im Display, aber nicht im hörbaren Ton.
- Die Werte in den Libraries sind angenähert.
- Kaskade, MIDI und Slot-Karten lassen sich einstellen, es hängt aber kein zweites Gerät daran.
- Die Oberfläche des Simulators gibt es nur auf Deutsch, die Dokumentation auf Deutsch und Englisch.

Ausführlich: [Benutzerhandbuch, Abschnitt 8](docs/BENUTZERHANDBUCH.md#8-grenzen).

## Dokumentation

| Für | Dokument |
|---|---|
| Einstieg | [Rundgang in 10 Minuten](docs/GUIDE.md) |
| Anwender | [Benutzerhandbuch](docs/BENUTZERHANDBUCH.md), [Installation](docs/INSTALLATION.md), [Änderungen je Version](CHANGELOG.md) |
| Echtes Pult lernen | [LS9-16 Doku mit Animationen](https://seven64.github.io/ls9-16-doku/) |
| Entwicklung | [Aufbau des Codes, Tests, Release](docs/ENTWICKLUNG.md) |

## Hilfe und Sicherheit

Fehler und Wünsche: [Issue anlegen](https://github.com/Seven64/ls9-16-simulator/issues/new/choose). Sicherheitslücken bitte nicht
öffentlich melden, sondern wie in [SECURITY.md](.github/SECURITY.md) beschrieben.

## Lizenz

Für den Code ist noch keine Lizenz festgelegt. Fremde Bestandteile stehen in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Yamaha und LS9 sind Marken der Yamaha Corporation, LD Systems und DAVE sind Marken der Adam Hall Group. Dieses Projekt ist
eigenständig und ohne Verbindung zu den Herstellern.
