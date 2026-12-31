# User manual

[Deutsch](../BENUTZERHANDBUCH.md) · **English**

**As of:** 2026-12-31, version 1.0.1. New here? Take the [10-minute tour](GUIDE.md) first.

The simulator's own interface is in German. Its labels are given here in quotes with their meaning. The desk uses the original English labels.

## Contents

1. [Interface](#1-interface)
2. [Desk](#2-desk)
3. [Setup](#3-setup)
4. [Room and check](#4-room-and-check)
5. [Audio from your own computer](#5-audio-from-your-own-computer)
6. [Saving and templates](#6-saving-and-templates)
7. [Troubleshooting](#7-troubleshooting)
8. [Limits](#8-limits)

## 1. Interface

| Area | Purpose |
|---|---|
| **"Pult"** (desk) | Mixing desk with enlarged display |
| **"Aufbau"** (setup) | Devices, cables and power |
| **"Raum"** (room) | Positions and loudness from above |
| **"Prüfung"** (check) | List of mistakes and packing list. A number on the tab shows open points |
| **"Ton"** (sound) | Switch on sound, output device, live input, music file |
| **☰** | Templates, save and load your state |

On a phone, **"Pult"** always shows the display and below it a section of the desk. The buttons "Cursor", "Menü", "Kanal" (channel),
"Fader 1–8", "Fader 9–16", "Stereo + UDK" and "Ganzes Pult" (whole desk) switch the section.

| | |
|---|---|
| ![Phone: cursor](../images/handy-cursor.png) | ![Phone: faders](../images/handy-fader.png) |

## 2. Desk

### Basics

- **Keys:** tap or click.
- **Knobs and faders:** drag, or turn the mouse wheel over them. Several faders can be moved at once with several fingers.
- **Push a knob:** tap it briefly.
- **Data wheel:** drag in circles or use the mouse wheel.
- **Hold a key:** Shift + click, or the button "Taste halten" (hold key) and then the key. This allows combinations with one finger.

The display deliberately does not react to touch. The pink frame is the cursor. [ENTER] opens windows and toggles buttons,
[HOME] always returns to the channel view.

### Keyboard

| Key | Effect |
|---|---|
| Arrow keys | Cursor |
| `Enter` | ENTER |
| `+` `.` `Page Up` / `-` `,` `Page Down` | INC / DEC |
| `Esc` | Close window |
| `H` | HOME |
| `1`–`8`, with Shift 9–16 | SEL |
| `S` `O` `E` `J` | SCENE MEMORY, MONITOR, SETUP, CHANNEL JOB |
| `R` `M` `G` `T` | RECORDER, METER, RACK 1-4, RACK 5-8 |
| `Y` `X` `C` `V` | Layers 1-16, 17-32, MASTER, CUSTOM FADER |
| `Q` | CUE CLEAR |

In name fields the keyboard types text directly.

### Menus

Pressing the same key repeatedly steps through its pages.

| Key | Pages |
|---|---|
| [HOME] | Channel view: HA, PATCH, EQ, dynamics, sends, insert, direct out, mute, safe |
| [SCENE MEMORY] | Store and recall scenes, FOCUS, FADE, music for a scene |
| [MONITOR] | MONITOR, CUE, TALKBACK, OSCILLATOR |
| [SETUP] | SYSTEM SETUP, MISC SETUP, USER SETUP |
| [CHANNEL JOB] | Mute group, recall safe, channel link, copy, move, initialize |
| [RECORDER] | Record and play on the USB stick, title list |
| [METER] | Levels of all channels and outputs |
| [RACK 1-4], [RACK 5-8] | Graphic EQs, effects, external preamps |

The USB port is to the right of the display: tap **USB** to plug the stick in or out.

### SENDS ON FADER

1. Press a key [1] to [16] in the MIX/MATRIX section. The cursor jumps to the send.
2. Press the same key again. The faders now show the sends to this bus.
3. [HOME] ends the function.

### Subwoofer via a matrix

The template **"Sub über Matrix"** is fully cabled and configured: STEREO goes post-fader (POST) to matrix 1 and from there to OMNI 1.

![Matrix 1 with low-pass filter](../images/sub-matrix.png)

To do it by hand:

1. Press [SEL] above the red STEREO fader.
2. Press [1] in the MIX/MATRIX section and turn up the **SELECTED SEND** knob.
3. Move the cursor to **SEND**, press [ENTER]. Switch off the **PRE** button of matrix 1 in the window. The sub then follows the STEREO fader.
4. Select matrix 1, set the output OMNI 1 in the **PATCH** field, and set the HIGH band in the **EQ** to **LPF**.
5. Under **"Aufbau"**, drag an XLR cable from OMNI 1 to the additional sub.

A matrix fader is available on the CUSTOM layer only. Assign it under [SETUP], USER SETUP, CUSTOM FADER LAYER.

The DAVE 8 XS creates its bass from its left and right inputs and has no separate sub input. That is why the template uses a second, active sub.

## 3. Setup

### Devices

**"+ Gerät"** (add device) adds devices. Tapping one shows its switches, controls, sound and connections on the right, or at the bottom on a phone.
Dragging moves it. Zoom with two fingers, the mouse wheel or **+** and **−**; **"Alles zeigen"** (show all) fits the view.

| Group | Devices |
|---|---|
| **Sources** | Dynamic and condenser microphone, guitar with DI box, keyboard, laptop, your computer (live), DJ mixer, CD player |
| **Speakers** | DAVE 8 XS subwoofer and satellite, active monitor, additional active sub |
| **Accessories** | 8-channel stage box, headphones |
| **Power** | Wall outlet, CEE outlet, distro, power strip, cable reel, LED lights, fog machine, fan heater |

### Cables

- **Plug in:** drag from jack to jack, or tap both one after the other.
- **Unplug:** tap the cable, "Kabel abziehen".
- **Length and fault:** also set on the cable. If a cable is too short for the room plan, the check tells you.

The simulator chooses the cable type by the jacks. It refuses the impossible, for example a speaker output into a microphone input.

### Connect the DAVE 8 XS

1. OMNI 7 and OMNI 8 via XLR to INPUT L and INPUT R of the sub.
2. OUT LEFT and OUT RIGHT via Speakon to the satellites.
3. Mains cable to the sub, MAIN LEVEL in the middle.

Never use XLR and RCA of the same side together.

### Power

| Protection | Trips on |
|---|---|
| **Breakers F1–F6** in the distro | Circuit overload. Each allows 3680 W, a small overload trips only after some time |
| **RCD ("FI")** in the distro | Cable with an insulation fault |
| **House breaker** | Overload on the wall outlets of one circuit |
| **Thermal cut-out** of the cable reel | Too much load, from about 1000 W when coiled up |

Fix the cause first, then tap the breaker on the device.

**Order:** switch on the desk first and the speakers last, and the other way round when switching off. Otherwise the speakers pop, in the
simulator too. **"Alles einschalten"** (switch everything on) follows this order.

## 4. Room and check

**Room:** drag the dots to move speakers, microphones and the green listener. Tap a speaker to change its direction. The colours show
loudness. A microphone in front of the speakers with a lot of gain will howl.

![Room](../images/raum.png)

**Check:** red is a mistake, yellow is worth a look, blue is a hint. **"Zeig mir das"** (show me) jumps to the spot. The packing list can be copied.

![Check](../images/pruefung.png)

## 5. Audio from your own computer

![Sound window](../images/ton.png)

| Source | How | Works in |
|---|---|---|
| **Microphone or audio interface** | "Eingang freigeben" (allow input), allow access, choose the device. Up to 8 channels, depending on browser and device | Browser and Windows app |
| **Computer sound** | "Computerton freigeben" (share computer sound), switch on audio in the sharing window | Chrome and Edge, Windows app |
| **Own music file** | "Datei wählen" (choose file), then select it on the laptop, DJ mixer or CD player under "Was läuft hier?" (what is playing) | everywhere |

Live audio comes out of the device **"Dein Rechner: Live-Eingang"** (your computer: live input). In the template it is plugged into IN 2.
Raise that fader. Connect further channels to free inputs under **"Aufbau"**.

> [!WARNING]
> Use headphones. Otherwise the microphone picks up the sound again and you get real feedback. With computer sound, set the simulator to a
> different **"Ausgabegerät"** (output device) than the music, otherwise the sound can build up.

The audio stays on your device. Some latency is normal, the **"Ton"** window shows the output part of it.

## 6. Saving and templates

Your state is saved automatically in the browser or the Windows app. Under **☰**:

- **"Als Datei sichern"** (save as file) and **"Datei laden"** (load file), for example for another device. Music files and permissions are not included.
- **"Vorlagen"** (templates) replace the setup and desk settings. The previous state can be restored afterwards.

| Template | Content |
|---|---|
| **"DAVE 8 XS am Main"** | Microphone, laptop, desk, DAVE set on OMNI 7 and 8, power via distro |
| **"Sub über Matrix"** | plus an active sub via matrix 1 on OMNI 1 |
| **"Kleine Band"** (small band) | Vocals, overhead, guitar and keyboard via stage box, monitor on OMNI 1 |
| **"Leere Bühne"** (empty stage) | build everything yourself |

## 7. Troubleshooting

| Problem | Solution |
|---|---|
| Nothing to hear | Switch on **"Ton"**. Then look at **"Prüfung"** |
| Level on the desk but no sound at the listener | STEREO [ON] and fader, cables on OMNI 7 and 8, power and MAIN LEVEL on the sub |
| Condenser microphone stays silent | Switch on +48V on the channel and +48V MASTER in SYSTEM SETUP |
| Channel is on but silent | INSERT off? Mute group active? |
| Faders move "wrongly" | SENDS ON FADER is still active: [HOME] |
| Desk does not react | It is still starting, has no power or is locked by CONSOLE LOCK |
| No access to the microphone | Check the permission in the browser's address bar and in the Windows privacy settings |
| "Es wurde kein Ton freigegeben" (no audio was shared) | Switch on audio in the sharing window |
| Everything is out of place | Load a template again under **☰** |

## 8. Limits

- **No replacement for the real device.** The display follows the manual but has not been compared with a real LS9.
- **DAVE 8 XS:** crossover frequency (150 Hz), input sensitivity and power consumption (180 W) are estimates.
- **Sound pressure and feedback** come from a simple room model with a flat room share, without individual wall reflections. Do not use it to plan for legal limits.
- **Power:** practice model. Real installations belong in the hands of a qualified electrician.
- **Delay** can be set and is displayed, but the audible sound is not delayed.
- **Effects and libraries** are approximations and do not reproduce the character of the original.
- **Cascade, MIDI, slot cards** can be configured, but no second device is attached.
- **Live input:** the microphone was tested with an artificial signal. Computer sound depends on browser and system and has not been tried on
  real computers yet.
