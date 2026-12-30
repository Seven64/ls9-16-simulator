/* Kopiert die Webdateien in das Programm */
const fs = require('fs'), path = require('path'), H = path.join(__dirname, '..'), Z = path.join(__dirname, 'web');
fs.rmSync(Z, { recursive: true, force: true }); fs.mkdirSync(Z);
for (const x of ['index.html', 'css', 'js', 'fonts']) fs.cpSync(path.join(H, x), path.join(Z, x), { recursive: true });
