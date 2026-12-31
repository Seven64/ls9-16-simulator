# Development

[Deutsch](../ENTWICKLUNG.md) · **English**

Plain JavaScript without framework or build step. Opening `index.html` is enough. Identifiers and comments in the code are German.

## Code structure

| File | Purpose |
|---|---|
| `js/modell.js` | State of the desk, channels, libraries, scenes |
| `js/signal.js` | Signal path: 10 frequency bands per source to every output |
| `js/aufbau.js` | Devices, cables, power, room, speakers, templates |
| `js/audio.js` | Audible sound, live input, effects |
| `js/zeichnen.js`, `js/display.js`, `js/seiten1.js` to `seiten3.js` | Display and all menu pages |
| `js/pult.js` | Control panel, keyboard, LEDs |
| `js/buehne.js` | Setup and room views |
| `js/pruefung.js` | Check and packing list |
| `js/app.js` | Start, saving, tabs, main loop |
| `desktop/` | Windows app (Electron) |

`js/signal.js` and `js/aufbau.js` do not access the page.

## Tests

Requirements: Node 22 or newer, Python 3.

```sh
npm install --no-save playwright@1.63.0
npx playwright install chromium
node tools/pruefen.js            # everything
node tools/pruefen.js bilder ton # screenshots to bilder/, part "ton" only
```

Parts: `seiten` (all menus and 6000 random steps), `pult` (desk), `ton` (sound), `handy` (phone).

```sh
python3 tools/version.py         # before every commit: version stamps in index.html
python3 tools/links.py           # links and images of the documentation
python3 tools/schaubilder.py     # redraw logo and diagram
python3 tools/einzeldatei.py simulator.html  # everything in one HTML file
```

## Build the Windows app

On Windows:

```sh
cd desktop
npm ci
npm run exe      # result: desktop/dist/LS9-16-Simulator-Setup.exe
npm start        # start without installer
```

## Release

1. Raise the version in `desktop/package.json` and `desktop/package-lock.json`, add a section to the [CHANGELOG](../../CHANGELOG.md).
2. After the merge, push the tag `v<version>` or create a release with this tag on GitHub. The files are added automatically.

The workflow [release.yml](../../.github/workflows/release.yml) builds the installer on Windows, installs and starts it as a test, and only then
publishes it with project ZIP and checksums. Started by hand, it is a rehearsal and publishes nothing.
