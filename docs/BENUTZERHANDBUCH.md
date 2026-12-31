# Benutzerhandbuch

**Deutsch** · [English](en/USER-MANUAL.md)

**Stand:** 2026-12-31, Version 1.0.1. Zum Einstieg besser zuerst den [Rundgang in 10 Minuten](GUIDE.md) machen.

## Inhalt

1. [Oberfläche](#1-oberfläche)
2. [Pult](#2-pult)
3. [Aufbau](#3-aufbau)
4. [Raum und Prüfung](#4-raum-und-prüfung)
5. [Ton vom eigenen Rechner](#5-ton-vom-eigenen-rechner)
6. [Speichern und Vorlagen](#6-speichern-und-vorlagen)
7. [Fehlersuche](#7-fehlersuche)
8. [Grenzen](#8-grenzen)

## 1. Oberfläche

| Bereich | Aufgabe |
|---|---|
| **Pult** | Mischpult mit vergrößertem Display |
| **Aufbau** | Geräte, Kabel und Strom |
| **Raum** | Standorte und Lautstärke von oben |
| **Prüfung** | Fehlerliste und Packliste. Eine Zahl am Reiter nennt offene Punkte |
| **Ton** | Ton einschalten, Ausgabegerät, Live-Eingang, Musikdatei |
| **☰** | Vorlagen, Stand sichern und laden |

Auf dem Handy zeigt **Pult** immer das Display und darunter einen Ausschnitt des Pults. Die Knöpfe „Cursor“, „Menü“, „Kanal“,
„Fader 1–8“, „Fader 9–16“, „Stereo + UDK“ und „Ganzes Pult“ wechseln den Ausschnitt.

| | |
|---|---|
| ![Handy: Cursor](images/handy-cursor.png) | ![Handy: Fader](images/handy-fader.png) |

## 2. Pult

### Grundbedienung

- **Tasten** antippen oder anklicken.
- **Regler und Fader** ziehen, oder Mausrad darüber drehen. Mehrere Fader lassen sich mit mehreren Fingern zugleich bewegen.
- **Regler drücken:** kurz antippen.
- **Wählrad:** im Kreis ziehen oder Mausrad.
- **Taste halten:** Umschalt + Klick oder den Knopf „Taste halten“, dann die Taste. So gehen Kombinationen mit einem Finger.

Das Display reagiert absichtlich nicht auf Tippen. Der rosa Rahmen ist der Cursor. [ENTER] öffnet Fenster und schaltet Knöpfe um,
[HOME] führt immer zurück zur Kanalansicht.

### Tastatur

| Taste | Wirkung |
|---|---|
| Pfeile | Cursor |
| `Enter` | ENTER |
| `+` `.` `Bild auf` / `-` `,` `Bild ab` | INC / DEC |
| `Esc` | Fenster schließen |
| `H` | HOME |
| `1`–`8`, mit Umschalt 9–16 | SEL |
| `S` `O` `E` `J` | SCENE MEMORY, MONITOR, SETUP, CHANNEL JOB |
| `R` `M` `G` `T` | RECORDER, METER, RACK 1-4, RACK 5-8 |
| `Y` `X` `C` `V` | Layer 1-16, 17-32, MASTER, CUSTOM FADER |
| `Q` | CUE CLEAR |

In Namensfeldern schreibt die Tastatur direkt Text.

### Menüs

Mehrfaches Drücken derselben Taste blättert durch ihre Seiten.

| Taste | Seiten |
|---|---|
| [HOME] | Kanalansicht: HA, PATCH, EQ, Dynamik, Sends, Insert, Direct Out, Mute, Safe |
| [SCENE MEMORY] | Szenen speichern und laden, FOCUS, FADE, Musik zur Szene |
| [MONITOR] | MONITOR, CUE, TALKBACK, OSCILLATOR |
| [SETUP] | SYSTEM SETUP, MISC SETUP, USER SETUP |
| [CHANNEL JOB] | Mute Group, Recall Safe, Channel Link, Copy, Move, Initialize |
| [RECORDER] | Aufnahme und Wiedergabe am USB-Stick, Titelliste |
| [METER] | Pegel aller Kanäle und Ausgänge |
| [RACK 1-4], [RACK 5-8] | Grafische EQs, Effekte, externe Vorverstärker |

Der USB-Stick steckt rechts neben dem Display: Buchse **USB** antippen steckt ihn ein oder zieht ihn ab.

### SENDS ON FADER

1. Taste [1] bis [16] im Feld MIX/MATRIX drücken. Der Cursor springt auf den Send.
2. Dieselbe Taste noch einmal drücken. Die Fader zeigen jetzt die Sends zu diesem Bus.
3. [HOME] beendet die Funktion.

### Subwoofer über eine Matrix

Die Vorlage **„Sub über Matrix“** ist fertig verkabelt und eingestellt: STEREO geht hinter dem Fader (POST) auf Matrix 1 und von dort an OMNI 1.

![Matrix 1 mit Tiefpass](images/sub-matrix.png)

Von Hand geht es so:

1. [SEL] über dem roten STEREO-Fader drücken.
2. Im Feld MIX/MATRIX [1] drücken und den Regler **SELECTED SEND** aufdrehen.
3. Cursor auf **SEND**, [ENTER]. Im Fenster den Knopf **PRE** von Matrix 1 ausschalten. Dann folgt der Sub dem STEREO-Fader.
4. Matrix 1 wählen, im Feld **PATCH** den Ausgang OMNI 1 einstellen, im **EQ** das Band HIGH auf **LPF** stellen.
5. Unter **Aufbau** ein XLR-Kabel von OMNI 1 zum zusätzlichen Sub ziehen.

Ein Matrix-Fader liegt nur auf dem CUSTOM-Layer. Belegt wird er unter [SETUP], USER SETUP, CUSTOM FADER LAYER.

Der DAVE 8 XS bildet seinen Bass selbst aus den Eingängen links und rechts und hat keinen eigenen Sub-Eingang. Deshalb nutzt die Vorlage einen
zweiten, aktiven Sub.

## 3. Aufbau

### Geräte

**+ Gerät** fügt Geräte hinzu. Antippen zeigt rechts, am Handy unten, Schalter, Regler, Klang und Anschlüsse. Ziehen verschiebt.
Zwei Finger, Mausrad oder **+** und **−** zoomen, **Alles zeigen** passt die Ansicht an.

| Gruppe | Geräte |
|---|---|
| **Quellen** | Dynamisches und Kondensatormikrofon, Gitarre mit DI-Box, Keyboard, Laptop, dein Rechner (Live), DJ-Mixer, CD-Spieler |
| **Lautsprecher** | DAVE 8 XS Subwoofer und Satellit, aktiver Monitor, zusätzlicher aktiver Sub |
| **Zubehör** | Stagebox mit 8 Kanälen, Kopfhörer |
| **Strom** | Steckdose, CEE-Dose, Stromverteiler, Steckdosenleiste, Kabeltrommel, LED-Licht, Nebelmaschine, Heizlüfter |

### Kabel

- **Legen:** von Buchse zu Buchse ziehen, oder beide nacheinander antippen.
- **Abziehen:** Kabel antippen, „Kabel abziehen“.
- **Länge und Defekt:** ebenfalls am Kabel einstellen. Ist ein Kabel für den Raumplan zu kurz, meldet das die Prüfung.

Der Simulator wählt den Kabeltyp nach den Buchsen. Unmögliches lehnt er ab, zum Beispiel einen Lautsprecherausgang an einem Mikrofoneingang.

### DAVE 8 XS anschließen

1. OMNI 7 und OMNI 8 per XLR an INPUT L und INPUT R des Subs.
2. OUT LEFT und OUT RIGHT per Speakon an die Satelliten.
3. Netzkabel an den Sub, MAIN LEVEL auf die Mitte.

XLR und Cinch derselben Seite nie zusammen belegen.

### Strom

| Schutz | Löst aus bei |
|---|---|
| **Sicherung F1–F6** im Verteiler | Überlast des Stromkreises. Erlaubt sind je 3680 W, kleine Überlast löst erst nach einiger Zeit aus |
| **FI** im Verteiler | Kabel mit Isolationsfehler |
| **Haussicherung** | Überlast an den Wandsteckdosen eines Stromkreises |
| **Thermoschutz** der Kabeltrommel | Zu viel Last, aufgerollt schon ab etwa 1000 W |

Erst die Ursache beheben, dann die Sicherung am Gerät antippen.

**Reihenfolge:** zuerst Pult, zuletzt Lautsprecher einschalten, beim Ausschalten umgekehrt. Sonst knackt es in den Boxen, auch im Simulator.
**Alles einschalten** hält die Reihenfolge ein.

## 4. Raum und Prüfung

**Raum:** Punkte ziehen verschiebt Boxen, Mikrofone und den grünen Hörplatz. Antippen zeigt die Ausrichtung einer Box. Die Farben zeigen
die Lautstärke. Steht ein Mikrofon vor den Boxen und ist weit aufgedreht, pfeift es.

![Raum](images/raum.png)

**Prüfung:** Rot ist ein Fehler, Gelb sollte man ansehen, Blau ist ein Hinweis. **Zeig mir das** springt zur Stelle. Die Packliste lässt sich kopieren.

![Prüfung](images/pruefung.png)

## 5. Ton vom eigenen Rechner

![Fenster Ton](images/ton.png)

| Quelle | So geht es | Läuft in |
|---|---|---|
| **Mikrofon oder Audio-Interface** | „Eingang freigeben“, Zugriff erlauben, Gerät wählen. Bis zu 8 Kanäle, je nach Browser und Gerät | Browser und Windows-Programm |
| **Computerton** | „Computerton freigeben“, im Freigabefenster „Audio teilen“ einschalten | Chrome und Edge, Windows-Programm |
| **Eigene Musikdatei** | „Datei wählen“, dann am Laptop, DJ-Mixer oder CD-Spieler unter „Was läuft hier?“ auswählen | überall |

Live-Ton kommt am Gerät **„Dein Rechner: Live-Eingang“** heraus. In der Vorlage steckt es an IN 2. Dort den Fader hochziehen. Weitere Kanäle
verbindest du unter **Aufbau** mit freien Eingängen.

> [!WARNING]
> Kopfhörer benutzen. Sonst nimmt das Mikrofon den Ton wieder auf und es pfeift wirklich. Bei Computerton den Simulator auf ein anderes
> **Ausgabegerät** stellen als die Musik, sonst kann sich der Ton aufschaukeln.

Der Ton bleibt auf dem Gerät. Eine Verzögerung ist normal, das Fenster **Ton** zeigt den Anteil der Ausgabe.

## 6. Speichern und Vorlagen

Der Stand wird automatisch im Browser oder im Windows-Programm gespeichert. Über **☰**:

- **Als Datei sichern** und **Datei laden**, zum Beispiel für ein anderes Gerät. Musikdateien und Freigaben sind nicht enthalten.
- **Vorlagen** ersetzen Aufbau und Pulteinstellungen. Der Stand davor lässt sich danach zurückholen.

| Vorlage | Inhalt |
|---|---|
| **DAVE 8 XS am Main** | Mikrofon, Laptop, Pult, DAVE-Set an OMNI 7 und 8, Strom über Verteiler |
| **Sub über Matrix** | dazu ein aktiver Sub über Matrix 1 an OMNI 1 |
| **Kleine Band** | Gesang, Overhead, Gitarre und Keyboard über Stagebox, Monitor an OMNI 1 |
| **Leere Bühne** | alles selbst aufbauen |

## 7. Fehlersuche

| Problem | Lösung |
|---|---|
| Nichts zu hören | **Ton** einschalten. Danach **Prüfung** ansehen |
| Pegel am Pult, aber kein Ton am Hörplatz | STEREO [ON] und Fader, Kabel an OMNI 7 und 8, Strom und MAIN LEVEL am Sub |
| Kondensatormikrofon bleibt stumm | +48V am Kanal und +48V MASTER in SYSTEM SETUP einschalten |
| Kanal ist an, aber stumm | INSERT aus? Mute Group aktiv? |
| Fader bewegen sich „falsch“ | SENDS ON FADER ist noch aktiv: [HOME] |
| Pult reagiert nicht | Es startet noch, ist ohne Strom oder per CONSOLE LOCK gesperrt |
| Kein Zugriff auf das Mikrofon | Freigabe in der Adresszeile des Browsers und in den Datenschutz-Einstellungen von Windows prüfen |
| „Es wurde kein Ton freigegeben“ | Im Freigabefenster „Audio teilen“ einschalten |
| Etwas ist völlig verstellt | **☰ → Vorlagen** neu laden |

## 8. Grenzen

- **Kein Ersatz für das echte Gerät.** Die Anzeige ist der Anleitung nachempfunden, aber nicht mit einem echten LS9 verglichen.
- **DAVE 8 XS:** Trennfrequenz (150 Hz), Eingangsempfindlichkeit und Stromaufnahme (180 W) sind geschätzt.
- **Schalldruck und Rückkopplung** kommen aus einem einfachen Raummodell mit pauschalem Raumanteil, ohne einzelne Wandreflexionen. Nicht zur Planung von Grenzwerten verwenden.
- **Strom:** Übungsmodell. Echte Anlagen gehören in die Hände einer Elektrofachkraft.
- **Delay** ist einstellbar und wird angezeigt, der hörbare Ton wird dadurch nicht verzögert.
- **Effekte und Libraries** sind angenähert, die Klangfarbe des Originals wird nicht nachgebildet.
- **Kaskade, MIDI, Slot-Karten** lassen sich einstellen, aber es ist kein zweites Gerät angeschlossen.
- **Live-Eingang:** Das Mikrofon ist mit einem künstlichen Signal getestet. Computerton hängt von Browser und System ab und ist noch nicht auf
  echten Rechnern erprobt.
