# Installation

**Deutsch** · [English](en/INSTALLATION.md)

## Im Browser

[seven64.github.io/ls9-16-simulator](https://seven64.github.io/ls9-16-simulator/) öffnen. Empfohlen: aktuelles Chrome oder Edge. Computerton geht
nur dort, alles andere auch in Firefox und Safari, soweit der Browser den Zugriff auf den Toneingang erlaubt.

## Windows-Programm

Voraussetzung: Windows 10 oder 11, 64 Bit, etwa 400 MB freier Speicher. Administratorrechte sind nicht nötig.

1. `LS9-16-Simulator-Setup.exe` aus den [Releases](https://github.com/Seven64/ls9-16-simulator/releases) laden.
2. Doppelklicken. Meldet Windows „Der Computer wurde durch Windows geschützt“, auf **Weitere Informationen** und **Trotzdem ausführen** klicken.
   Die Datei ist nicht signiert, deshalb kennt Windows sie nicht.
3. Ordner wählen und installieren. Auf dem Desktop liegt danach das Symbol **LS9-16 Simulator**.

`F11` schaltet auf Vollbild. Das Programm arbeitet ohne Internet.

### Prüfsumme vergleichen

In PowerShell im Download-Ordner:

```powershell
Get-FileHash .\LS9-16-Simulator-Setup.exe
```

Der Wert muss zu `SHA256SUMS.txt` beim selben Release passen. Wenn nicht: Datei löschen und neu laden.

### Aktualisieren und entfernen

Neue Version einfach über die alte installieren, dein Stand bleibt erhalten. Entfernen unter **Einstellungen → Apps → LS9-16 Simulator**.

### Mikrofon freigeben

**Einstellungen → Datenschutz und Sicherheit → Mikrofon**: „Mikrofonzugriff“ und „Desktop-Apps den Zugriff auf das Mikrofon erlauben“ einschalten.

## Ohne Installation, ohne Internet

1. [Projekt als ZIP laden](https://github.com/Seven64/ls9-16-simulator/archive/refs/heads/main.zip) und entpacken.
2. `index.html` in Chrome oder Edge öffnen.

Der Browser fragt hier bei jedem Start neu nach dem Mikrofon.

## Selbst bereitstellen

Der Simulator besteht nur aus statischen Dateien. `index.html`, `css`, `js` und `fonts` auf einen beliebigen Webserver legen. Für den
Toneingang verlangt der Browser HTTPS oder `localhost`.
