<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/logo-black.svg">
    <img src="docs/assets/logo-black.svg" alt="LS9-16 Simulator" height="64">
  </picture>
</h1>

<p align="center"><a href="README.md">Deutsch</a> · <b>English</b></p>

<p align="center">
  Test a complete sound setup on screen:<br>
  Yamaha LS9-16, LD Systems DAVE 8 XS, cables, power, and audio from your own computer.
</p>

<p align="center">
  <a href="https://github.com/Seven64/ls9-16-simulator/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Seven64/ls9-16-simulator/ci.yml?branch=main&amp;label=CI&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="CI status"></a>
  <a href="https://github.com/Seven64/ls9-16-simulator/releases"><img src="https://img.shields.io/github/v/release/Seven64/ls9-16-simulator?label=Release&amp;labelColor=0A0A0A&amp;color=5A5A57" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Project-unofficial-5A5A57?labelColor=0A0A0A" alt="Unofficial project">
</p>

<p align="center">
  <a href="https://seven64.github.io/ls9-16-simulator/"><b>Start in the browser</b></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#controls">Controls</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#limits">Limits</a>
</p>

![Desk with enlarged display](docs/images/pult.png)

> [!IMPORTANT]
> Unofficial practice tool, not affiliated with Yamaha or LD Systems and not measured on real devices.
> Levels, sound pressure and power are approximations. Check the real setup before an event: [limits](#limits).

> [!NOTE]
> The simulator's own interface is in German. This documentation gives the German labels in quotes with their meaning.
> The desk itself uses the English labels of the original.

## Overview

| Area | What the simulator does |
|---|---|
| **Desk** ("Pult") | All menus of the LS9-16, operated only with keys, knobs, the data wheel and faders. The display is shown enlarged next to it and, as on the real desk, does not react to touch |
| **Setup** ("Aufbau") | Add devices and drag cables from jack to jack. Wrong connections are refused with a reason |
| **Power** | CEE outlet, distro with RCD and six breakers, power strips, cable reel. Overload and faulty cables trip them |
| **Room** ("Raum") | Move speakers, microphones and the listener, see loudness across the room, experience feedback |
| **Check** ("Prüfung") | Finds mistakes in the whole setup, jumps to the spot and creates a packing list |
| **Audio from your computer** | Feed a microphone, an audio interface (up to 8 channels), computer sound or your own music file [into the desk](docs/en/USER-MANUAL.md#5-audio-from-your-own-computer) |
| **Devices** | Windows app or browser, also on phones and tablets, by finger, mouse or keyboard |

## Quickstart

| Way | How | Internet |
|---|---|---|
| **Browser** | Open [seven64.github.io/ls9-16-simulator](https://seven64.github.io/ls9-16-simulator/) | yes |
| **Windows app** | Install `LS9-16-Simulator-Setup.exe` from the [releases](https://github.com/Seven64/ls9-16-simulator/releases) | no |
| **ZIP** | [Download the project](https://github.com/Seven64/ls9-16-simulator/archive/refs/heads/main.zip), unpack it, open `index.html` in Chrome or Edge | no |

The installer is not signed, so Windows shows a warning on first start:
[installation step by step](docs/en/INSTALLATION.md).

Continue with the [10-minute tour](docs/en/GUIDE.md), from the first sound to troubleshooting.

## How it fits together

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/signalfluss-en-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/signalfluss-en-light.svg">
  <img src="docs/assets/signalfluss-en-light.svg" alt="Audio: sources go into the Yamaha LS9-16 via XLR, from there into the DAVE 8 XS sub via XLR and on to the satellites via Speakon. Power: CEE outlet, distro with RCD and six breakers, power strip." width="100%">
</picture>
</p>

- **Every cable counts.** Without a cable, without power or with a closed fader, nothing reaches the listener.
- **Display and sound match.** Both use the same calculation of the signal path.
- **Nothing is uploaded.** Audio, music files and your saved state stay on your device.

## Controls

| Input | Effect |
|---|---|
| **Finger or mouse** | Press keys, drag knobs and faders, turn the data wheel in circles, tap a knob = push it |
| **Mouse wheel** | Turn the knob under the pointer |
| **Arrow keys**, `Enter`, `+`, `-` | Cursor, ENTER, INC and DEC |
| `1`–`8`, with Shift 9–16 | SEL of the channels |
| `H` `S` `O` `E` `J` `R` `M` `G` `T` | HOME, SCENE MEMORY, MONITOR, SETUP, CHANNEL JOB, RECORDER, METER, RACK 1-4, RACK 5-8 |
| `Y` `X` `C` `V` | Layers 1-16, 17-32, MASTER, CUSTOM FADER |
| **"Taste halten"** (hold key) or Shift + click | Key stays pressed, for combinations |

[Everything else is in the user manual](docs/en/USER-MANUAL.md)

<details>
<summary><b>More pictures of the interface</b></summary>

| | |
|---|---|
| ![Setup with cables](docs/images/aufbau.png) | ![Room with loudness](docs/images/raum.png) |
| Setup with cables and power distribution | Room with loudness in colours |
| ![Check](docs/images/pruefung.png) | ![Sub via matrix](docs/images/sub-matrix.png) |
| Check with mistakes and packing list | Template "Sub über Matrix" (sub via matrix) |

</details>

## Limits

- Crossover frequency (150 Hz), input sensitivity and power consumption of the DAVE 8 XS are estimates.
- Sound pressure, feedback and effect sound are approximations. Delay times work in the display but not in the audible sound.
- The values in the libraries are approximations.
- Cascade, MIDI and slot cards can be configured, but no second device is attached.
- The simulator's interface is available in German only, the documentation in German and English.

In detail: [user manual, section 8](docs/en/USER-MANUAL.md#8-limits).

## Documentation

| For | Document |
|---|---|
| Getting started | [10-minute tour](docs/en/GUIDE.md) |
| Users | [User manual](docs/en/USER-MANUAL.md), [installation](docs/en/INSTALLATION.md), [changes per version (German)](CHANGELOG.md) |
| Learning the real desk | [LS9-16 docs with animations (German)](https://seven64.github.io/ls9-16-doku/) |
| Development | [Code structure, tests, release](docs/en/DEVELOPMENT.md) |

## Help and security

Bugs and requests: [open an issue](https://github.com/Seven64/ls9-16-simulator/issues/new/choose). Please do not report security
issues publicly, follow [SECURITY.md](.github/SECURITY.md) instead.

## License

No license has been chosen for the code yet. Third-party components are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Yamaha and LS9 are trademarks of Yamaha Corporation, LD Systems and DAVE are trademarks of the Adam Hall Group. This project is
independent and not affiliated with the manufacturers.
