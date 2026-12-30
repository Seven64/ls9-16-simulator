/* Windows-Programm: zeigt den Simulator in einem eigenen Fenster, ohne Internet */
const { app, BrowserWindow, Menu, desktopCapturer, protocol, net, session, shell } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const WEB = path.join(__dirname, 'web'), START = 'app://simulator/index.html', eigen = u => String(u || '').startsWith('app://simulator');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
let fenster = null;
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (fenster) { if (fenster.isMinimized()) fenster.restore(); fenster.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', r => { const d = path.normalize(path.join(WEB, decodeURIComponent(new URL(r.url).pathname))); return d.startsWith(WEB + path.sep) ? net.fetch(pathToFileURL(d).href) : new Response('', { status: 404 }); });
    const s = session.defaultSession, ERLAUBT = ['media', 'display-capture', 'speaker-selection', 'fullscreen'];
    s.setPermissionRequestHandler((wc, art, ok, d) => ok(eigen(d.requestingUrl || wc.getURL()) && ERLAUBT.includes(art)));
    s.setPermissionCheckHandler((wc, art, von) => eigen(von) && ERLAUBT.includes(art));
    /* Computerton: Windows liefert den Ton des ganzen Rechners, das Bild wird nicht benutzt */
    s.setDisplayMediaRequestHandler(async (r, ok) => { try { const q = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } }); ok({ video: q[0], ...(process.platform === 'win32' ? { audio: 'loopback' } : {}) }); } catch { ok({}); } });
    fenster = new BrowserWindow({ width: 1440, height: 900, minWidth: 380, minHeight: 500, backgroundColor: '#0f1216', title: 'LS9-16 Aufbau-Simulator', icon: path.join(__dirname, 'icon.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false } });
    const w = fenster.webContents;
    w.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
    w.on('will-navigate', (e, url) => { if (!eigen(url)) e.preventDefault(); });
    w.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { fenster.setFullScreen(!fenster.isFullScreen()); e.preventDefault(); } });
    fenster.maximize(); fenster.loadURL(START);
  });
  app.on('window-all-closed', () => app.quit());
}
