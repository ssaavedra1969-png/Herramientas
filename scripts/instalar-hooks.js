/**
 * Instala el hook pre-commit versionado en .git/hooks/pre-commit.
 * Se llama automáticamente con `npm install` (script "prepare") y también
 * puede ejecutarse a mano con `node scripts/instalar-hooks.js`.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const origen = path.join(root, 'scripts', 'hooks', 'pre-commit');

const r = spawnSync('git', ['rev-parse', '--git-path', 'hooks'], {
  cwd: root,
  encoding: 'utf8'
});

if (r.status !== 0) {
  console.error('No se pudo ubicar la carpeta de hooks de git.');
  process.exit(1);
}

const destino = path.resolve(root, (r.stdout || '').trim(), 'pre-commit');
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.copyFileSync(origen, destino);
if (process.platform !== 'win32') fs.chmodSync(destino, 0o755);

console.log('Hook pre-commit instalado: ' + destino);
console.log('Incluye la guarda de PATENTE/ sin publicar.');
