# Installation

[Deutsch](../INSTALLATION.md) · **English**

## In the browser

Open [seven64.github.io/ls9-16-simulator](https://seven64.github.io/ls9-16-simulator/). Recommended: a current Chrome or Edge. Computer sound works
only there; everything else also works in Firefox and Safari as far as the browser allows access to the audio input.

## Windows app

Requirements: Windows 10 or 11, 64-bit, about 400 MB of free space. Administrator rights are not needed.

1. Download `LS9-16-Simulator-Setup.exe` from the [releases](https://github.com/Seven64/ls9-16-simulator/releases).
2. Double-click it. If Windows reports "Windows protected your PC", click **More info** and **Run anyway**.
   The file is not signed, so Windows does not know it.
3. Choose a folder and install. The icon **LS9-16 Simulator** is then on your desktop.

`F11` toggles full screen. The app works without internet.

### Compare the checksum

In PowerShell in the download folder:

```powershell
Get-FileHash .\LS9-16-Simulator-Setup.exe
```

The value must match `SHA256SUMS.txt` of the same release. If not, delete the file and download it again.

### Update and remove

Install a new version over the old one, your state is kept. Remove it under **Settings → Apps → LS9-16 Simulator**.

### Allow the microphone

**Settings → Privacy & security → Microphone**: switch on "Microphone access" and "Let desktop apps access your microphone".

## Without installation, without internet

1. [Download the project as ZIP](https://github.com/Seven64/ls9-16-simulator/archive/refs/heads/main.zip) and unpack it.
2. Open `index.html` in Chrome or Edge.

Here the browser asks for the microphone again on every start.

## Host it yourself

The simulator consists of static files only. Put `index.html`, `css`, `js` and `fonts` on any web server. Browsers require HTTPS or
`localhost` for audio input.
