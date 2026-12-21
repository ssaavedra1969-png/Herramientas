/**
 * Chequea que no queden cambios de PATENTE/ sin publicar.
 *
 * Falla (exit 1) si:
 *   - hay archivos modificados/borrados/no versionados dentro de PATENTE/ que
 *     NO están en el index (es decir, no se están por commitear);
 *   - hay commits locales que tocan PATENTE/ y todavía no están en origin/main.
 *
 * Uso:
 *   npm run check:patente
 *   node scripts/verificar-patente.js
 *
 * Escape explícito (solo cuando se sabe lo que se hace):
 *   FALPAT_ALLOW_PATENTE_PENDIENTE=1 git commit ...
 */
const { spawnSync } = require('child_process');
const path = require('path');

const root = path.resolve(__dirname, '..');

function git(args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) return '';
  return (r.stdout || '').trim();
}

function lineas(texto) {
  return texto.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function unico(items) {
  return [...new Set(items)];
}

spawnSync('git', ['fetch', 'origin', 'main', '--quiet'], { cwd: root });

const sinPublicar = unico([
  ...lineas(git(['diff', '--name-only', '--', 'PATENTE'])),
  ...lineas(git(['ls-files', '--others', '--exclude-standard', '--', 'PATENTE']))
]);

let sinPush = [];
if (git(['rev-parse', '--verify', 'origin/main'])) {
  sinPush = lineas(git(['log', '--oneline', 'origin/main..HEAD', '--', 'PATENTE']));
}

if (sinPublicar.length === 0 && sinPush.length === 0) {
  console.log('PATENTE: sin cambios pendientes.');
  process.exit(0);
}

console.log('');
console.log('===========================================');
console.log('  ALERTA: hay cambios de PATENTE sin publicar');
console.log('===========================================');
console.log('');

if (sinPublicar.length) {
  console.log('  Sin incluir en el commit actual (working tree):');
  sinPublicar.forEach((f) => console.log('    - ' + f));
  console.log('');
}

if (sinPush.length) {
  console.log('  Commits locales que tocan PATENTE y no están en origin/main:');
  sinPush.forEach((f) => console.log('    - ' + f));
  console.log('');
}

const detalle = git(['status', '--short', '--', 'PATENTE']);
if (detalle) {
  console.log('  Estado completo:');
  detalle.split(/\r?\n/).filter(Boolean).forEach((f) => console.log('    ' + f));
  console.log('');
}

console.log("  Publicá con 'npm run subir:docs' (o 'git add PATENTE/' + commit + push).");
console.log('  Si sabés lo que hacés, podés saltear esta guarda con:');
console.log('    FALPAT_ALLOW_PATENTE_PENDIENTE=1 git commit ...');
console.log('');
process.exit(1);
