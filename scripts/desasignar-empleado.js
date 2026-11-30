'use strict';

require('dotenv').config();

const { db } = require('../config/firebase');
const empleados = require('../lib/empleados');

const args = process.argv.slice(2);

function arg(nombre) {
  const prefijo = `--${nombre}=`;
  const encontrado = args.find(a => a.startsWith(prefijo));
  return encontrado ? encontrado.slice(prefijo.length) : '';
}

const id = arg('empleado') || arg('id');
const patente = arg('patente');
const apply = args.includes('--apply');

if (!id) {
  console.error('Uso: node scripts/desasignar-empleado.js --empleado=<ID> [--patente=<PATENTE>] [--dry-run|--apply]');
  process.exit(1);
}

(async () => {
  const resultado = await empleados.desasignarChofer(
    db,
    { empleadoId: id, patente },
    'script-desasignar',
    { dryRun: !apply }
  );
  console.log(JSON.stringify(resultado, null, 2));
  if (!apply) console.error('\nDRY-RUN: no se escribió en Firestore ni en GitHub. Agregar --apply para aplicar.');
})().catch(e => {
  console.error(e && e.stack || e);
  process.exit(1);
});
