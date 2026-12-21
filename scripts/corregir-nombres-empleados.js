require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const path = require('path');
const { db } = require('../config/firebase');
const { claveDe, actualizarEmpleado } = require('../lib/empleados');

const CAMBIOS = [
  ['Alfredo Coronel', 'Coronel Alfredo', '30174117'],
  ['Juan Cruz Dovale', 'Dovale Juan Cruz', '40888197'],
  ['Juan Molina', 'Molina Juan', '40347333'],
  ['Javier Pequer', 'Pequer Javier', '24301471'],
  ['Enzo Schlluzar', 'Schlluzar Enzo', '33994603'],
  ['Jose Segovia', 'Segovia Jose', '37885169'],
  ['Brain Andres Torres', 'Torres Brain Andres', '38839219'],
  ['Matias Trigo', 'Trigo Matias', '356599871'],
  ['Leonardo Valentini', 'Valentini Leonardo', '25691766']
];

const aplicar = process.argv.includes('--apply');
const usuario = 'correccion-nombres-2026-12-21';

async function patentesEspejo(id) {
  const snap = await db.collection('vehicles').where('empleadoId', '==', id).get();
  return snap.docs.map(d => String(d.data().patente || '')).filter(Boolean);
}

async function main() {
  const snap = await db.collection('employees').get();
  const porClave = new Map();
  snap.forEach(d => {
    const e = d.data();
    porClave.set(claveDe(e.nombre, e.dni), { id: d.id, ...e });
  });

  const encontrados = [];
  for (const [desde, hasta, dni] of CAMBIOS) {
    const e = porClave.get(claveDe(desde, dni));
    if (!e) {
      console.log('NO ENCONTRADO: ' + desde + ' | ' + dni);
      continue;
    }
    const patentes = await patentesEspejo(e.id);
    encontrados.push({ desde, hasta, dni, id: e.id, patentes });
  }

  console.log('');
  console.log('Empleados encontrados: ' + encontrados.length + '/' + CAMBIOS.length);
  encontrados.forEach(c => {
    console.log('  ' + c.id + ' | ' + c.desde + ' -> ' + c.hasta + ' | espejos: ' + (c.patentes.join(', ') || 'ninguno'));
  });
  console.log('');

  if (!aplicar) {
    console.log('DRY RUN: no se escribió nada. Usar --apply para aplicar.');
    return;
  }

  for (const c of encontrados) {
    await actualizarEmpleado(db, c.id, { nombre: c.hasta }, usuario);
    console.log('OK ' + c.desde + ' -> ' + c.hasta);
  }
  console.log('');
  console.log('Aplicados ' + encontrados.length + ' cambios (employee + espejos en vehicles).');
}

main().catch(e => {
  console.error(e.message);
  process.exit(1);
});
