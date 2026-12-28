process.env.GITHUB_TOKEN = 'test-token';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const fetchReal = global.fetch;
const archivos = new Map();
const b64 = s => Buffer.from(s).toString('base64');
const nombre = r => r.split('/').pop();

function respuesta(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => JSON.stringify(data)
  };
}

function arbol() {
  return {
    tree: [...archivos.keys()].map(p => ({ type: 'blob', path: p })),
    truncated: false
  };
}

global.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (!u.includes('api.github.com')) return fetchReal(url, opts);
  if (u.includes('/git/trees/main')) return respuesta(200, arbol());
  const m = /\/contents\/(.+)$/.exec(u);
  if (!m) return respuesta(404, {});
  const ruta = decodeURIComponent(m[1]);
  const method = opts.method || 'GET';
  if (method === 'PUT') {
    archivos.set(ruta, JSON.parse(opts.body).content);
    return respuesta(201, { content: { path: ruta } });
  }
  if (method === 'DELETE') {
    archivos.delete(ruta);
    return respuesta(200, {});
  }
  if (method === 'GET') {
    if (archivos.has(ruta)) {
      const c = archivos.get(ruta);
      return respuesta(200, {
        name: nombre(ruta),
        path: ruta,
        sha: `sha-${ruta}`,
        size: Buffer.from(c, 'base64').length,
        content: c,
        encoding: 'base64'
      });
    }
    const prefijo = `${ruta}/`;
    const hijos = [...archivos.keys()].filter(k => k.startsWith(prefijo));
    if (hijos.length) {
      return respuesta(200, hijos.map(k => ({
        name: nombre(k),
        path: k,
        sha: `sha-${k}`,
        size: Buffer.from(archivos.get(k), 'base64').length
      })));
    }
    return respuesta(404, {});
  }
  return respuesta(405, {});
};

const { fake, req, makeReporter } = require('./helpers');
const { Timestamp } = require('./fake-firestore');
const empleadosLib = require('../lib/empleados');
const vehiculoRoutes = require('../routes/vehicles');
const adminRoutes = require('../routes/admin');
const report = makeReporter('EMPLEADOS');

async function leerPdfHttp(id, tipo) {
  const { server } = require('./helpers');
  const res = await fetchReal(`http://127.0.0.1:${server.address().port}/api/empleados/${encodeURIComponent(id)}/documentos/${encodeURIComponent(tipo)}`, {
    headers: { Authorization: 'Bearer testAdmin' }
  });
  const texto = res.status === 200 ? Buffer.from(await res.arrayBuffer()).toString('utf8') : '';
  return { status: res.status, texto };
}

function limpiarDatos() {
  for (const k of [...fake.db.store.keys()]) {
    if (k === 'vehicles' || k.startsWith('employees')) fake.db.store.get(k).clear();
  }
  archivos.clear();
  empleadosLib.invalidarCacheArbol();
  vehiculoRoutes.invalidarCachesDocumentos();
  adminRoutes.invalidarCachesDocumentos();
}

function vehiculo(patente, datos = {}) {
  return {
    patente,
    interno: `V-${patente}`,
    chofer: '',
    dni: '',
    registro: '',
    vencimientoDNI: '',
    vencimientoRegistro: '',
    documentacion: {},
    ...datos
  };
}

function perfil(nombreCompleto, dni, registro, patenteActual, id) {
  const limpio = nombreCompleto;
  return {
    nombre: limpio,
    nombreNormalizado: empleadosLib.normalizarNombre(limpio),
    clave: empleadosLib.claveDe(limpio, dni),
    dni,
    registro,
    vencimientoDNI: '01/01/2030',
    vencimientoRegistro: '02/02/2030',
    activo: true,
    patenteActual,
    documentos: {
      dni: { ruta: `PATENTE/${patenteActual}/dni.pdf`, presente: true },
      registro: { ruta: `PATENTE/${patenteActual}/registro.pdf`, presente: true }
    },
    conflictos: [],
    creadoEn: new Date().toISOString(),
    actualizadoEn: new Date().toISOString(),
    creadoPor: 'Admin',
    actualizadoPor: 'Admin',
    id
  };
}

(async () => {
  report.section('AUTH Y ROLES');
  limpiarDatos();

  let r = await req('GET', '/api/empleados', { as: 'none' });
  report.check('GET sin token -> 401', r.status === 401, `status=${r.status}`);

  r = await req('GET', '/api/empleados', { as: 'user' });
  report.check('GET como Usuario -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status}`);

  r = await req('POST', '/api/empleados', { as: 'user', body: { nombre: 'Juan Perez' } });
  report.check('POST como Usuario -> 403', r.status === 403, `status=${r.status}`);

  report.section('ALTA Y NORMALIZACION');
  r = await req('POST', '/api/empleados', {
    as: 'admin',
    body: {
      nombre: '  Juan   Pérez ',
      dni: '333-',
      registro: ' R-333 ',
      vencimientoDNI: '01/01/2030',
      vencimientoRegistro: '02/02/2030'
    }
  });
  report.check('POST como Admin -> 201', r.status === 201 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json)}`);

  const creados = fake.dump('employees');
  report.check('perfil creado con nombre normalizado', creados.length === 1 && creados[0].nombreNormalizado === 'juan perez' && creados[0].dni === '333-', JSON.stringify(creados));

  report.section('SINCRONIZACION DESDE VEHICULOS');
  limpiarDatos();
  fake.seed('employees', 'empA', perfil('Ana Perez', '111', 'R1', 'ORIA', 'empA'));
  fake.seed('employees', 'empB', perfil('Beto Gomez', '222', 'R2', 'DESTB', 'empB'));
  fake.seed('vehicles', 'vA', vehiculo('ORIA', { chofer: 'Ana Perez', dni: '111', registro: 'R1', empleadoId: 'empA', vencimientoDNI: '01/01/2030', vencimientoRegistro: '02/02/2030' }));
  fake.seed('vehicles', 'vB', vehiculo('DESTB', { chofer: 'Beto Gomez', dni: '222', registro: 'R2', empleadoId: 'empB', vencimientoDNI: '01/01/2030', vencimientoRegistro: '02/02/2030' }));
  fake.seed('vehicles', 'vD', vehiculo('CONF', { chofer: 'Ana Perez', dni: '999', registro: 'R9' }));
  fake.seed('vehicles', 'vC', vehiculo('SINCH', { documentacion: { dni: { fechaVencimiento: '01/01/2020' }, registro: { fechaVencimiento: '01/01/2020' } } }));

  r = await req('POST', '/api/empleados/sincronizar', { as: 'admin', body: {} });
  report.check('sincronizar -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json)}`);
  report.check('sincronizar creo perfil virtual y detecto conflicto', r.json?.creados === 1 && (r.json?.conflictos || []).includes('Ana Perez'), JSON.stringify(r.json));

  const sinChofer = fake.dump('vehicles').find(v => v.patente === 'SINCH');
  report.check('vehiculo sin chofer queda marcado sinChofer', sinChofer?.documentacion?.dni?.sinChofer === true && sinChofer?.documentacion?.registro?.sinChofer === true && sinChofer?.documentacion?.dni?.fechaVencimiento === undefined, JSON.stringify(sinChofer));

  r = await req('GET', '/api/empleados', { as: 'user' });
  const lista = r.json?.empleados || [];
  const empA = lista.find(e => e.id === 'empA');
  report.check('lista agrupa patentes por empleado', !!empA && empA.patentes?.some(p => p.patente === 'ORIA') && (empA.conflictos || []).length > 0, JSON.stringify(empA));

  report.section('EDICION Y ESPEJO');
  limpiarDatos();
  fake.seed('employees', 'emp1', perfil('Juan Lopez', '333', 'R-333', 'X1', 'emp1'));
  fake.seed('vehicles', 'v1', vehiculo('X1', { chofer: 'Juan Lopez', dni: '333', registro: 'R-333', empleadoId: 'emp1' }));
  fake.seed('vehicles', 'v2', vehiculo('X2', { chofer: 'juan lopez', dni: '333-', registro: 'R-333', empleadoId: 'emp1' }));

  r = await req('PUT', '/api/empleados/emp1', {
    as: 'admin',
    body: { nombre: 'Juan Lopez', dni: '333', registro: 'R-333-NUEVO', vencimientoDNI: '03/03/2031', vencimientoRegistro: '04/04/2031', activo: false }
  });
  report.check('PUT edita perfil -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status}`);
  const espejos = fake.dump('vehicles');
  report.check('PUT replica registro/vencimientos en todos los vehiculos', espejos.every(v => v.registro === 'R-333-NUEVO' && v.vencimientoDNI === '03/03/2031' && v.documentacion?.dni?.fechaVencimiento === '03/03/2031'), JSON.stringify(espejos));
  report.check('activo se guarda como booleano', fake.dump('employees')[0].activo === false, String(fake.dump('employees')[0].activo));

  report.section('BACKFILL VENCIMIENTOS EMPLEADOS');
  limpiarDatos();
  const perfilVacio = perfil('Ana Perez', '111', 'R1', 'ORIA', 'empBack');
  perfilVacio.vencimientoDNI = '';
  perfilVacio.vencimientoRegistro = '';
  fake.seed('employees', 'empBack', perfilVacio);
  fake.seed('vehicles', 'vBack', vehiculo('ORIA', { chofer: 'Ana Perez', dni: '111', registro: 'R1', empleadoId: 'empBack', vencimientoDNI: '05/05/2029', documentacion: { registro: { fechaVencimiento: '06/06/2029' } } }));

  const vehiculosAntes = JSON.stringify(fake.dump('vehicles'));
  const perfilesAntes = JSON.stringify(fake.dump('employees'));
  let back = await empleadosLib.completarVencimientosDesdeVehiculos(fake.db, { aplicar: false });
  report.check('backfill dry-run planea sin escribir', back.planes.length === 1 && back.escritos === 0 && JSON.stringify(fake.dump('employees')) === perfilesAntes, JSON.stringify(back.planes));

  back = await empleadosLib.completarVencimientosDesdeVehiculos(fake.db, { aplicar: true, usuario: 'Admin' });
  const empBack = fake.dump('employees')[0];
  report.check('backfill copia DNI y Registro', empBack.vencimientoDNI === '05/05/2029' && empBack.vencimientoRegistro === '06/06/2029' && back.escritos === 1, JSON.stringify(empBack));
  report.check('backfill no modifica vehicles', JSON.stringify(fake.dump('vehicles')) === vehiculosAntes, JSON.stringify(fake.dump('vehicles')));
  report.check('backfill conserva activo y patente', empBack.activo === true && empBack.patenteActual === 'ORIA', JSON.stringify(empBack));
  report.check('backfill registra auditoria', empBack.actualizadoPor === 'Admin' && !!empBack.actualizadoEn, JSON.stringify(empBack));

  limpiarDatos();
  const perfilConf = perfil('Beto Gomez', '222', 'R2', 'X1', 'empConf');
  perfilConf.vencimientoDNI = '';
  perfilConf.vencimientoRegistro = '';
  fake.seed('employees', 'empConf', perfilConf);
  fake.seed('vehicles', 'c1', vehiculo('X1', { chofer: 'Beto Gomez', dni: '222', registro: 'R2', vencimientoDNI: '01/01/2029' }));
  fake.seed('vehicles', 'c2', vehiculo('X2', { chofer: 'beto gomez', dni: '222-', registro: 'R2', vencimientoDNI: '02/02/2029' }));
  back = await empleadosLib.completarVencimientosDesdeVehiculos(fake.db, { aplicar: true });
  report.check('backfill marca conflicto y no escribe', back.conflictos.length === 1 && back.escritos === 0 && fake.dump('employees')[0].vencimientoDNI === '', JSON.stringify(back.conflictos));

  limpiarDatos();
  const perfilSucio = perfil('Arballo Ricardo', '26320538', 'R3', 'AG092TP', 'empSucio');
  perfilSucio.vencimientoDNI = '[object Object]';
  perfilSucio.vencimientoRegistro = '';
  fake.seed('employees', 'empSucio', perfilSucio);
  fake.seed('vehicles', 's1', vehiculo('AG092TP', { chofer: 'Arballo Ricardo', dni: '26320538', registro: 'R3', vencimientoDNI: '[object Object]', documentacion: { dni: { fechaVencimiento: '[object Object]' } } }));
  back = await empleadosLib.completarVencimientosDesdeVehiculos(fake.db, { aplicar: true });
  report.check('backfill reporta fecha invalida sin copiarla', back.invalidos.length === 1 && back.planes.length === 0 && back.escritos === 0 && fake.dump('employees')[0].vencimientoDNI === '[object Object]', JSON.stringify(back.invalidos));

  report.section('FECHAS INVALIDAS Y TIMESTAMP');
  limpiarDatos();
  const tsDni = new Timestamp(new Date(2036, 7, 24, 12, 0, 0));
  const tsReg = new Timestamp(new Date(2031, 7, 28, 12, 0, 0));
  const conTs = await empleadosLib.crearEmpleado(fake.db, {
    nombre: 'Arballo Ricardo', dni: '26320538', registro: 'R3',
    vencimientoDNI: tsDni, vencimientoRegistro: tsReg
  }, 'Admin');
  report.check('crear perfil convierte Timestamp a dd/mm/aaaa', conTs.vencimientoDNI === '24/08/2036' && conTs.vencimientoRegistro === '28/08/2031' && !/\[object Object\]/.test(JSON.stringify(conTs)), JSON.stringify(conTs));

  const conSucio = await empleadosLib.crearEmpleado(fake.db, {
    nombre: 'Fecha Sucia', dni: '777', registro: 'R7',
    vencimientoDNI: '[object Object]', vencimientoRegistro: 'INVALID DATE'
  }, 'Admin');
  report.check('crear perfil descarta fechas invalidas', conSucio.vencimientoDNI === '' && conSucio.vencimientoRegistro === '', JSON.stringify(conSucio));

  const editadoTs = await empleadosLib.actualizarEmpleado(fake.db, conTs.id, { vencimientoDNI: tsReg }, 'Admin');
  const perfilEditado = fake.dump('employees').find(e => e.id === conTs.id);
  report.check('editar perfil convierte Timestamp', editadoTs.vencimientoDNI === '28/08/2031' && perfilEditado.vencimientoDNI === '28/08/2031', JSON.stringify(perfilEditado));

  const patchEspejo = empleadosLib.camposEspejo({ id: conTs.id, nombre: 'Arballo Ricardo', dni: '26320538', registro: 'R3', vencimientoDNI: tsDni, vencimientoRegistro: tsReg });
  report.check('camposEspejo no replica objetos en vehicles', patchEspejo.vencimientoDNI === '24/08/2036' && patchEspejo['documentacion.dni.fechaVencimiento'] === '24/08/2036' && patchEspejo.vencimientoRegistro === '28/08/2031', JSON.stringify(patchEspejo));

  limpiarDatos();
  fake.seed('vehicles', 'vTs', vehiculo('AG092TP', { chofer: 'Arballo Ricardo', dni: '26320538', registro: 'R3', vencimientoDNI: tsDni, vencimientoRegistro: tsReg }));
  r = await req('POST', '/api/empleados/sincronizar', { as: 'admin', body: {} });
  const perfilSync = fake.dump('employees')[0];
  report.check('sincronizar desde vehicle con Timestamp guarda texto', r.status === 200 && perfilSync?.vencimientoDNI === '24/08/2036' && perfilSync?.vencimientoRegistro === '28/08/2031', JSON.stringify(perfilSync));

  report.section('HISTORIAL');
  limpiarDatos();
  fake.seed('employees', 'emp1', perfil('Ana Perez', '111', 'R1', 'ORIA', 'emp1'));
  fake.seed('employees/emp1/historial', 'h1', { desde: '2026-01-01', hasta: null, patente: 'ORIA', interno: 'V1', motivo: '' });
  r = await req('PATCH', '/api/empleados/emp1/historial/h1', { as: 'admin', body: { hasta: '21/11/2026', motivo: 'Traslado' } });
  report.check('PATCH historial -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status}`);
  const hist = fake.dump('employees/emp1/historial')[0];
  report.check('historial guarda hasta y motivo', hist?.hasta === '21/11/2026' && hist?.motivo === 'Traslado', JSON.stringify(hist));

  report.section('TRASLADO CON DOCUMENTOS');
  limpiarDatos();
  archivos.set('PATENTE/ORIA/dni.pdf', b64('DNI-ANA'));
  archivos.set('PATENTE/ORIA/registro.pdf', b64('REG-ANA'));
  archivos.set('PATENTE/DESTB/dni.pdf', b64('DNI-BETO'));
  archivos.set('PATENTE/DESTB/registro.pdf', b64('REG-BETO'));
  fake.seed('employees', 'empA', perfil('Ana Perez', '111', 'R1', 'ORIA', 'empA'));
  fake.seed('employees', 'empB', perfil('Beto Gomez', '222', 'R2', 'DESTB', 'empB'));
  fake.seed('vehicles', 'vA', vehiculo('ORIA', { chofer: 'Ana Perez', dni: '111', registro: 'R1', empleadoId: 'empA' }));
  fake.seed('vehicles', 'vB', vehiculo('DESTB', { chofer: 'Beto Gomez', dni: '222', registro: 'R2', empleadoId: 'empB' }));

  r = await req('POST', '/api/empleados/mover', { as: 'admin', body: { empleadoId: 'empA', patenteOrigen: 'ORIA', patenteDestino: 'DESTB' } });
  report.check('mover destino ocupado -> 409', r.status === 409, `status=${r.status} ${JSON.stringify(r.json)}`);

  r = await req('POST', '/api/empleados/mover', { as: 'admin', body: { empleadoId: 'empA', patenteOrigen: 'ORIA', patenteDestino: 'DESTB', reemplazar: true } });
  report.check('mover con reemplazo -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json)}`);
  report.check('DNI de A queda en destino', Buffer.from(archivos.get('PATENTE/DESTB/dni.pdf') || '', 'base64').toString() === 'DNI-ANA', [...archivos.keys()].join(','));
  report.check('B queda estacionado en EMPLEADOS (carpeta con nombre)', Buffer.from(archivos.get('PATENTE/EMPLEADOS/Beto Gomez (empB)/dni.pdf') || '', 'base64').toString() === 'DNI-BETO', [...archivos.keys()].join(','));
  report.check('origen queda sin chofer y sin documentos', !archivos.has('PATENTE/ORIA/dni.pdf') && (fake.dump('vehicles').find(v => v.patente === 'ORIA')?.documentacion?.dni?.sinChofer === true), [...archivos.keys()].join(','));

  const trasladados = fake.dump('employees');
  const perfilADespues = trasladados.find(e => e.id === 'empA');
  const perfilBDespues = trasladados.find(e => e.id === 'empB');
  report.check('perfiles actualizados tras traslado', perfilADespues?.patenteActual === 'DESTB' && perfilBDespues?.patenteActual === null, JSON.stringify([perfilADespues, perfilBDespues]));
  const historialB = fake.dump('employees/empB/historial');
  const historialA = fake.dump('employees/empA/historial');
  report.check('historial cierra B y abre A', historialB.length === 1 && !!historialB[0].hasta && historialA.some(h => !!h.hasta) && historialA.some(h => !h.hasta), JSON.stringify([historialB, historialA]));

  r = await req('GET', '/api/empleados/empA/documentos/dni', { as: 'user' });
  report.check('lectura autenticada de documento', r.status === 200, `status=${r.status}`);

  report.section('LECTURA CON PERFIL SIN RUTA');
  limpiarDatos();
  archivos.set('PATENTE/HOA036/dni.pdf', b64('DNI-ZANNI'));
  archivos.set('PATENTE/HOA036/registro.pdf', b64('REG-ZANNI'));
  const perfilZanni = perfil('Zanni Eduardo', '25023205', 'RZ', 'HOA036', 'zanni');
  perfilZanni.documentos = {
    dni: { ruta: null, presente: false },
    registro: { ruta: null, presente: false }
  };
  fake.seed('employees', 'zanni', perfilZanni);
  fake.seed('vehicles', 'vZanni', vehiculo('HOA036', { chofer: 'Zanni Eduardo', dni: '25023205', registro: 'RZ', empleadoId: 'zanni' }));

  r = await req('GET', '/api/empleados/zanni/documentos/dni', { as: 'user' });
  report.check('lectura usa la patente actual si el perfil no tiene ruta', r.status === 200, `status=${r.status}`);
  r = await req('GET', '/api/empleados/zanni/documentos/registro', { as: 'user' });
  report.check('lectura de registro usa la patente actual', r.status === 200, `status=${r.status}`);

  report.section('LECTURA CON RUTA VIEJA EN EL PERFIL');
  limpiarDatos();
  archivos.set('PATENTE/NUEVA/dni.pdf', b64('DNI-ACTUAL'));
  const perfilRutaVieja = perfil('Ruta Vieja', '555', 'R5', 'NUEVA', 'vieja');
  perfilRutaVieja.documentos.dni = { ruta: 'PATENTE/ANTIGUA/dni.pdf', presente: false };
  fake.seed('employees', 'vieja', perfilRutaVieja);
  r = await req('GET', '/api/empleados/vieja/documentos/dni', { as: 'user' });
  report.check('lectura cae a la patente actual si la ruta guardada no existe', r.status === 200, `status=${r.status}`);

  report.section('ASIGNAR EMPLEADO NUEVO SIN PATENTE DE ORIGEN');
  limpiarDatos();
  archivos.set('PATENTE/EMPLEADOS/empNuevo/dni.pdf', b64('DNI-NUEVO'));
  archivos.set('PATENTE/EMPLEADOS/empNuevo/registro.pdf', b64('REG-NUEVO'));
  const perfilNuevo = perfil('Laura Nueva', '444', 'R4', null, 'empNuevo');
  perfilNuevo.patenteActual = null;
  perfilNuevo.documentos = {
    dni: { ruta: 'PATENTE/EMPLEADOS/empNuevo/dni.pdf', presente: true },
    registro: { ruta: 'PATENTE/EMPLEADOS/empNuevo/registro.pdf', presente: true }
  };
  fake.seed('employees', 'empNuevo', perfilNuevo);
  fake.seed('vehicles', 'vNuevo', vehiculo('NUEVO', { interno: 'V099' }));

  r = await req('POST', '/api/empleados/mover', { as: 'admin', body: { empleadoId: 'empNuevo', patenteOrigen: '', patenteDestino: 'NUEVO' } });
  const empAsignado = fake.dump('employees').find(e => e.id === 'empNuevo');
  const vAsignado = fake.dump('vehicles').find(v => v.patente === 'NUEVO');
  const histAsignado = fake.dump('employees/empNuevo/historial');
  report.check('asignar sin patente de origen -> 200', r.status === 200 && r.json?.ok === true, `status=${r.status} ${JSON.stringify(r.json)}`);
  report.check('empleado queda asignado al camion', empAsignado?.patenteActual === 'NUEVO' && vAsignado?.empleadoId === 'empNuevo' && vAsignado?.chofer === 'Laura Nueva', JSON.stringify([empAsignado, vAsignado]));
  report.check('documentos salen de la carpeta del empleado', Buffer.from(archivos.get('PATENTE/NUEVO/dni.pdf') || '', 'base64').toString() === 'DNI-NUEVO' && Buffer.from(archivos.get('PATENTE/NUEVO/registro.pdf') || '', 'base64').toString() === 'REG-NUEVO' && !archivos.has('PATENTE/EMPLEADOS/empNuevo/dni.pdf'), [...archivos.keys()].join(','));
  report.check('historial abre la asignacion sin patente previa', histAsignado.length === 1 && !histAsignado[0].hasta && histAsignado[0].patente === 'NUEVO', JSON.stringify(histAsignado));

  report.section('DESASIGNAR SIN PATENTE DESTINO');
  limpiarDatos();
  fake.seed('employees', 'empDes', perfil('Ana Sola', '111', '222', 'ORIA', 'empDes'));
  fake.seed('vehicles', 'vOri', vehiculo('ORIA', {
    chofer: 'Ana Sola',
    dni: '111',
    registro: '222',
    vencimientoDNI: '01/01/2030',
    vencimientoRegistro: '02/02/2030',
    empleadoId: 'empDes',
    documentacion: { dni: { fechaVencimiento: '01/01/2030' }, registro: { fechaVencimiento: '02/02/2030' } }
  }));
  fake.seed('vehicles', 'vVieja', vehiculo('VIEJA', {
    chofer: 'Ana Sola',
    conductorHabitual: 'Ana Sola',
    dni: '111',
    registro: '222',
    empleadoId: 'empDes'
  }));
  fake.seed('employees/empDes/historial', 'hDes', {
    patente: 'ORIA',
    interno: 'V-ORIA',
    desde: '2026-01-01',
    hasta: null,
    motivo: 'Asignación',
    creadoPor: 'Admin'
  });
  archivos.set('PATENTE/ORIA/dni.pdf', b64('DNI-ORIA'));
  archivos.set('PATENTE/ORIA/registro.pdf', b64('REG-ORIA'));
  archivos.set('PATENTE/VIEJA/dni.pdf', b64('DNI-VIEJA'));
  archivos.set('PATENTE/VIEJA/registro.pdf', b64('REG-VIEJA'));

  r = await req('POST', '/api/empleados/desasignar', { as: 'user', body: { empleadoId: 'empDes' } });
  report.check('desasignar como Usuario -> 403', r.status === 403, `status=${r.status}`);

  r = await req('POST', '/api/empleados/desasignar', { as: 'admin', body: { patente: 'ORIA' } });
  report.check('desasignar sin empleado -> 400', r.status === 400, `status=${r.status}`);

  const planeado = await empleadosLib.desasignarChofer(fake.db, { empleadoId: 'empDes' }, 'Admin', { dryRun: true });
  report.check('dry-run lista TODAS las patentes', planeado.dryRun === true && planeado.patentes.join(',') === 'ORIA,VIEJA', JSON.stringify(planeado.patentes));
  report.check('dry-run NO toca Firestore', fake.dump('vehicles').find(v => v.patente === 'ORIA')?.chofer === 'Ana Sola' && fake.dump('employees').find(e => e.id === 'empDes')?.patenteActual === 'ORIA', 'chofer/patenteActual intactos');
  report.check('dry-run NO mueve PDFs', archivos.has('PATENTE/ORIA/dni.pdf') && !archivos.has('PATENTE/EMPLEADOS/Ana Sola (empDes)/dni.pdf'), [...archivos.keys()].join(','));

  r = await req('POST', '/api/empleados/desasignar', { as: 'admin', body: { empleadoId: 'empDes' } });
  report.check('desasignar sin destino -> 200', r.status === 200 && r.json?.ok === true && r.json.dryRun === false, `status=${r.status} ${JSON.stringify(r.json?.error || '')}`);

  const perfilDes = fake.dump('employees').find(e => e.id === 'empDes');
  report.check('perfil queda disponible y activo', perfilDes?.patenteActual === null && perfilDes?.activo === true, JSON.stringify(perfilDes));
  const vehOriDes = fake.dump('vehicles').find(v => v.patente === 'ORIA');
  const vehViejaDes = fake.dump('vehicles').find(v => v.patente === 'VIEJA');
  report.check('todos los espejos quedan sin chofer', [vehOriDes, vehViejaDes].every(v => v.chofer === '' && v.dni === '' && v.empleadoId === undefined && v.documentacion?.dni?.sinChofer === true && v.documentacion?.registro?.noVence === true), JSON.stringify([vehOriDes, vehViejaDes]));
  report.check('legacy conductorHabitual tambien se limpia', vehViejaDes?.conductorHabitual === '', String(vehViejaDes?.conductorHabitual));
  report.check('historial se cierra', fake.dump('employees/empDes/historial').every(h => !!h.hasta), JSON.stringify(fake.dump('employees/empDes/historial')));
  report.check('PDF se archiva en la carpeta del empleado (con nombre y codigo)', Buffer.from(archivos.get('PATENTE/EMPLEADOS/Ana Sola (empDes)/dni.pdf') || '', 'base64').toString() === 'DNI-ORIA', [...archivos.keys()].join(','));
  report.check('PDF anterior se conserva como respaldo', [...archivos.keys()].some(k => /^PATENTE\/EMPLEADOS\/Ana Sola \(empDes\)\/dni_al .*_VIEJA\.pdf$/.test(k)) && Buffer.from(archivos.get([...archivos.keys()].find(k => /^PATENTE\/EMPLEADOS\/Ana Sola \(empDes\)\/dni_al .*_VIEJA\.pdf$/.test(k))) || '', 'base64').toString() === 'DNI-VIEJA', [...archivos.keys()].join(','));
  report.check('PDFs salen de las patentes', !archivos.has('PATENTE/ORIA/dni.pdf') && !archivos.has('PATENTE/VIEJA/dni.pdf') && !archivos.has('PATENTE/ORIA/registro.pdf') && !archivos.has('PATENTE/VIEJA/registro.pdf'), [...archivos.keys()].join(','));
  report.check('metadata del perfil apunta a EMPLEADOS', perfilDes?.documentos?.dni?.ruta === 'PATENTE/EMPLEADOS/Ana Sola (empDes)/dni.pdf' && perfilDes?.documentos?.registro?.presente === true, JSON.stringify(perfilDes?.documentos));

  r = await req('POST', '/api/empleados/desasignar', { as: 'admin', body: { empleadoId: 'empDes', patente: 'NOEXISTE' } });
  report.check('desasignar de patente inexistente -> 409', r.status === 409, `status=${r.status}`);

  report.section('CARPETAS CON NOMBRE Y COMPATIBILIDAD LEGADA');
  limpiarDatos();
  archivos.set('PATENTE/EMPLEADOS/qleg/dni.pdf', b64('DNI-LEG-Q'));
  archivos.set('PATENTE/EMPLEADOS/qleg/registro.pdf', b64('REG-LEG-Q'));
  const perfilLeg = perfil('Quiroz Legado', '333', 'R3', null, 'qleg');
  perfilLeg.documentos = {
    dni: { ruta: 'PATENTE/EMPLEADOS/qleg/dni.pdf', presente: false },
    registro: { ruta: 'PATENTE/EMPLEADOS/qleg/registro.pdf', presente: false }
  };
  fake.seed('employees', 'qleg', perfilLeg);

  archivos.set('PATENTE/EMPLEADOS/Paz Diaz (pnom)/dni.pdf', b64('DNI-PAZ'));
  archivos.set('PATENTE/EMPLEADOS/Paz Diaz (pnom)/registro.pdf', b64('REG-PAZ'));
  const perfilNom = perfil('Paz Diaz', '444', 'R4', null, 'pnom');
  perfilNom.documentos = {
    dni: { ruta: null, presente: false },
    registro: { ruta: null, presente: false }
  };
  fake.seed('employees', 'pnom', perfilNom);
  fake.seed('vehicles', 'vPaz', vehiculo('PZNOM', { interno: 'V200' }));

  r = await req('GET', '/api/empleados', { as: 'user' });
  const listQleg = r.json?.empleados?.find(e => e.id === 'qleg');
  const listPnom = r.json?.empleados?.find(e => e.id === 'pnom');
  report.check('listado marca presente en carpeta legada por ID aunque meta.presente sea false', listQleg?.documentos?.dni?.presente === true && listQleg?.documentos?.registro?.presente === true, JSON.stringify(listQleg?.documentos));
  report.check('listado marca presente en carpeta Nombre (id) sin ruta en meta', listPnom?.documentos?.dni?.presente === true && listPnom?.documentos?.registro?.presente === true, JSON.stringify(listPnom?.documentos));

  let httpDoc = await leerPdfHttp('pnom', 'dni');
  report.check('descarga desde carpeta Nombre (id) sin ruta en meta', httpDoc.status === 200 && httpDoc.texto === 'DNI-PAZ', JSON.stringify(httpDoc));

  r = await req('POST', '/api/empleados/mover', { as: 'admin', body: { empleadoId: 'pnom', patenteOrigen: '', patenteDestino: 'PZNOM' } });
  report.check('asignar mueve PDFs desde carpeta Nombre (id) aunque meta.ruta sea null', r.status === 200 && Buffer.from(archivos.get('PATENTE/PZNOM/dni.pdf') || '', 'base64').toString() === 'DNI-PAZ' && !archivos.has('PATENTE/EMPLEADOS/Paz Diaz (pnom)/dni.pdf'), JSON.stringify([r.status, [...archivos.keys()]]));

  fake.seed('vehicles', 'vQleg', vehiculo('PZLQ', { interno: 'V201' }));
  r = await req('POST', '/api/empleados/mover', { as: 'admin', body: { empleadoId: 'qleg', patenteOrigen: '', patenteDestino: 'PZLQ' } });
  report.check('asignar desde Sin asignar con carpeta legada mueve los PDFs a la patente', r.status === 200 && Buffer.from(archivos.get('PATENTE/PZLQ/dni.pdf') || '', 'base64').toString() === 'DNI-LEG-Q' && !archivos.has('PATENTE/EMPLEADOS/qleg/dni.pdf'), JSON.stringify([r.status, r.json]));

  report.section('SUBIR PDF DE DNI Y REGISTRO');
  limpiarDatos();
  const pdfUp1 = '%PDF-1.4\nDNI-UPLOAD-1';
  const pdfUp2 = '%PDF-1.4\nDNI-UPLOAD-2';

  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'none', body: { nombre: 'dni.pdf', base64: b64(pdfUp1) } });
  report.check('upload sin token -> 401', r.status === 401, `status=${r.status}`);
  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'user', body: { nombre: 'dni.pdf', base64: b64(pdfUp1) } });
  report.check('upload como Usuario -> 403', r.status === 403, `status=${r.status}`);

  const perfilUpS = perfil('Pia Gomez', '555', 'RP1', null, 'empUpS');
  perfilUpS.patenteActual = null;
  perfilUpS.documentos.dni = { ruta: null, presente: false };
  fake.seed('employees', 'empUpS', perfilUpS);

  r = await req('POST', '/api/empleados/empUpS/documentos/seguro/upload', { as: 'admin', body: { nombre: 'seguro.pdf', base64: b64(pdfUp1) } });
  report.check('upload tipo invalido -> 400', r.status === 400, `status=${r.status}`);
  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'admin', body: { nombre: 'foto.png', base64: b64(pdfUp1) } });
  report.check('upload extension no PDF -> 400', r.status === 400, `status=${r.status}`);
  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'admin', body: { nombre: 'dni.pdf', base64: b64('esto no es pdf') } });
  report.check('upload sin cabecera %PDF- -> 400', r.status === 400, `status=${r.status}`);
  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'admin', body: { nombre: 'dni.pdf', base64: '' } });
  report.check('upload vacio -> 400', r.status === 400, `status=${r.status}`);
  r = await req('POST', '/api/empleados/noExiste/documentos/dni/upload', { as: 'admin', body: { nombre: 'dni.pdf', base64: b64(pdfUp1) } });
  report.check('upload empleado inexistente -> 404', r.status === 404, `status=${r.status}`);

  const rutaEmpUpS = 'PATENTE/EMPLEADOS/Pia Gomez (empUpS)/dni.pdf';
  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'admin', body: { nombre: 'escaneo frente.pdf', base64: b64(pdfUp1) } });
  const perfilDespUpS = fake.dump('employees').find(e => e.id === 'empUpS');
  report.check('upload empleado Sin asignar guarda en Nombre (id)/dni.pdf y devuelve ruta', r.status === 200 && r.json?.ruta === rutaEmpUpS && archivos.get(rutaEmpUpS) === b64(pdfUp1), JSON.stringify([r.status, r.json]));
  report.check('upload Sin asignar no cambia patenteActual, vencimiento ni creadoPor', perfilDespUpS?.patenteActual === null && perfilDespUpS?.vencimientoDNI === '01/01/2030' && perfilDespUpS?.creadoPor === 'Admin' && perfilDespUpS?.documentos?.dni?.presente === true, JSON.stringify(perfilDespUpS));

  httpDoc = await leerPdfHttp('empUpS', 'dni');
  report.check('GET documento devuelve el PDF recien subido', httpDoc.status === 200 && httpDoc.texto === pdfUp1, JSON.stringify(httpDoc));

  r = await req('POST', '/api/empleados/empUpS/documentos/dni/upload', { as: 'admin', body: { nombre: 'dni.pdf', base64: b64(pdfUp2) } });
  httpDoc = await leerPdfHttp('empUpS', 'dni');
  report.check('reemplazo de PDF ya existente funciona y pisa el contenido', r.status === 200 && httpDoc.status === 200 && httpDoc.texto === pdfUp2, JSON.stringify([r.status, httpDoc.texto]));

  const perfilUpA = perfil('Carlos Ruiz', '666', 'RC1', 'RUPAT', 'empUpA');
  fake.seed('employees', 'empUpA', perfilUpA);
  fake.seed('vehicles', 'vRUPAT', vehiculo('RUPAT', { chofer: 'Carlos Ruiz', empleadoId: 'empUpA', docsAdjuntos: { registro: { nombre: 'viejo.pdf' } } }));
  await fake.db.collection('vehicles').doc('vRUPAT').collection('docsadjuntos').doc('registro').set({ bytes: Buffer.from('ADJUNTO-VIEJO') });
  const pdfRegUp = '%PDF-1.4\nREG-RUPAT';
  r = await req('POST', '/api/empleados/empUpA/documentos/registro/upload', { as: 'admin', body: { nombre: 'reg.pdf', base64: b64(pdfRegUp) } });
  const vehUpA = fake.dump('vehicles').find(v => v.patente === 'RUPAT');
  const subAdj = await fake.db.collection('vehicles').doc('vRUPAT').collection('docsadjuntos').doc('registro').get();
  report.check('upload empleado asignado guarda en PATENTE/{patente}/ y limpia adjuntos viejos', r.status === 200 && r.json?.ruta === 'PATENTE/RUPAT/registro.pdf' && archivos.get('PATENTE/RUPAT/registro.pdf') === b64(pdfRegUp) && !vehUpA.docsAdjuntos?.registro && !subAdj.exists, JSON.stringify([r.status, vehUpA.docsAdjuntos]));
  httpDoc = await leerPdfHttp('empUpA', 'registro');
  report.check('GET registro del asignado lee el PDF subido de GitHub', httpDoc.status === 200 && httpDoc.texto === pdfRegUp, JSON.stringify(httpDoc));

  const tokGuardado = process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_TOKEN;
  r = await req('POST', '/api/empleados/empUpS/documentos/registro/upload', { as: 'admin', body: { nombre: 'registro.pdf', base64: b64('%PDF-1.4\nX') } });
  process.env.GITHUB_TOKEN = tokGuardado;
  report.check('upload sin GITHUB_TOKEN -> 503', r.status === 503, `status=${r.status}`);

  report.section('GUARDAS sinChofer EN REPORTES');
  limpiarDatos();
  fake.seed('vehicles', 'vSC', vehiculo('SINCH', { documentacion: { dni: { sinChofer: true, noVence: true }, registro: { sinChofer: true, noVence: true } } }));
  r = await req('GET', '/api/vehicles/documentos/reporte', { as: 'user' });
  const filaSC = r.json?.rows?.find(x => x.patente === 'SINCH');
  report.check('reporte documentos marca DNI/Registro sinChofer como presentes', filaSC?.docs?.dni === true && filaSC?.docs?.registro === true && filaSC?.faltantes === 4, JSON.stringify(filaSC));

  r = await req('GET', '/api/admin/report/flota', { as: 'admin' });
  const filaAdmin = r.json?.vehicles?.find(x => x.patente === 'SINCH') || r.json?.flota?.find(x => x.patente === 'SINCH');
  report.check('reporte flota no cuenta DNI/Registro sinChofer como faltantes', !!filaAdmin && filaAdmin.dniSinChofer === true && filaAdmin.registroSinChofer === true && filaAdmin.docs?.dni === true && filaAdmin.docs?.registro === true && filaAdmin.registroFecha === null && filaAdmin.dniFecha === null, JSON.stringify(filaAdmin));

  report.section('TABLA DE EMPLEADOS');
  const rutaJs = path.join(__dirname, '..', 'public', 'js', 'empleados.js');
  const rutaVista = path.join(__dirname, '..', 'views', 'empleados.ejs');
  const jsEmpleados = fs.readFileSync(rutaJs, 'utf8');
  const vistaEmpleados = fs.readFileSync(rutaVista, 'utf8');
  const mFecha = /function fechaEmpleado\(valor\) \{([\s\S]*?)\n\}/.exec(jsEmpleados);
  report.check('helper de fechas extraible del JS', !!mFecha, String(!!mFecha));
  const fechaEmpleado = new Function('valor', mFecha[1]);
  report.check('tabla muestra la fecha cargada', fechaEmpleado('05/05/2029') === '05/05/2029', fechaEmpleado('05/05/2029'));
  report.check('tabla deja vacio el dato invalido', fechaEmpleado('[object Object]') === '' && fechaEmpleado('') === '' && fechaEmpleado('undefined') === '', JSON.stringify([fechaEmpleado('[object Object]'), fechaEmpleado(''), fechaEmpleado('undefined')]));
  const mTraslado = /function choferEnPatente\(patente, idActual\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  report.check('helper de traslado extraible del JS', !!mTraslado, String(!!mTraslado));
  if (mTraslado) {
    const choferEnPatente = new Function('empleadosData', mTraslado[0] + '; return choferEnPatente;')([
      { id: 'empA', nombre: 'Aranda', patenteActual: 'ORIA' },
      { id: 'empB', nombre: 'Quiroz Julian', patenteActual: 'DESTB' }
    ]);
    report.check('detecta chofer desplazado en la patente destino', choferEnPatente('destb', 'empA')?.nombre === 'Quiroz Julian', String(choferEnPatente('destb', 'empA')?.nombre));
    report.check('no marca al mismo empleado como desplazado', choferEnPatente('DESTB', 'empB') === null, String(choferEnPatente('DESTB', 'empB')));
  }
  report.check('cartel de traslado avisa que queda Sin asignar', /quedará Sin asignar/.test(jsEmpleados) && /quedó Sin asignar/.test(jsEmpleados), String(/quedará Sin asignar/.test(jsEmpleados) && /quedó Sin asignar/.test(jsEmpleados)));
  let vistaOk = true;
  try { require('ejs').compile(vistaEmpleados, { filename: rutaVista }); } catch { vistaOk = false; }
  report.check('vista compila y usa maestro-detalle de 4 columnas', vistaOk && /Venc\. DNI/.test(vistaEmpleados) && /Venc\. Registro/.test(vistaEmpleados) && /colspan="4"/.test(vistaEmpleados) && /FICHA DEL EMPLEADO/.test(vistaEmpleados), String(vistaOk));
  report.check('JS mantiene seleccion, ficha y acordeon de documentos', /empleados-tbody/.test(jsEmpleados) && /function seleccionarEmpleado\(/.test(jsEmpleados) && /function renderFichaEmpleado\(/.test(jsEmpleados) && /function toggleDocumentoEmpleado\(/.test(jsEmpleados), String(/function renderFichaEmpleado\(/.test(jsEmpleados)));
  report.check('modal de traslado menciona reemplazar chofer', /Reemplazar chofer, DNI y Registro/.test(vistaEmpleados), String(/Reemplazar chofer, DNI y Registro/.test(vistaEmpleados)));
  report.check('UI tiene boton de desasignar', /desasignarEmpleado\(/.test(jsEmpleados) && /\/api\/empleados\/desasignar/.test(jsEmpleados), String(/desasignarEmpleado\(/.test(jsEmpleados)));

  const mOpciones = /function opcionesPatentes\(flota, empleados\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  report.check('helper de patentes extraible del JS', !!mOpciones, String(!!mOpciones));
  if (mOpciones) {
    const opcionesPatentes = new Function('flota', 'empleados', mOpciones[0] + '; return opcionesPatentes;')();
    const pats = opcionesPatentes([
      { patente: 'AG719US', interno: 'V036' },
      { patente: 'AE947GR', interno: 'V015' },
      { patente: 'BAJA1', interno: 'V001', estadoGeneral: 'Baja' },
      { patente: 'OFF1', interno: 'V002', deshabilitado: true }
    ], [{ patentes: [{ patente: 'LEGACY1', interno: 'V010' }] }]).map(o => o.patente);
    report.check('selector incluye camiones sin empleado y excluye bajas', pats.join(',') === 'AE947GR,AG719US,LEGACY1', pats.join(','));
  }
  report.check('patente de origen es editable y tiene sugerencias', !/id="emp-traslado-origen"[^>]*readonly/.test(vistaEmpleados) && /id="emp-flota-patentes"/.test(vistaEmpleados) && /list="emp-flota-patentes"/.test(vistaEmpleados), String(/list="emp-flota-patentes"/.test(vistaEmpleados)));
  report.check('selector de destino se arma desde la flota real', /fetch\('\/api\/vehicles'/.test(jsEmpleados) && /opcionesPatentes\(flotaData/.test(jsEmpleados), String(/fetch\('\/api\/vehicles'/.test(jsEmpleados)));
  report.check('UI tiene accion de asignar sin origen', /abrirTraslado\('[^']*', 'asignar'\)/.test(jsEmpleados) && /Confirmar asignación/.test(jsEmpleados), String(/'asignar'/.test(jsEmpleados)));

  const columnasOrden = ['nombre', 'dni', 'registro', 'vencimientoDNI', 'vencimientoRegistro', 'patentes', 'documentos', 'estado'];
  const cabecerasOrdenables = columnasOrden.every(c => vistaEmpleados.includes(`ordenarEmpleados('${c}')`) && vistaEmpleados.includes(`data-emp-sort="${c}"`));
  report.check('cabeceras de empleados son ordenables', cabecerasOrdenables, String(cabecerasOrdenables));
  const mFechaOrden = /function fechaOrdenEmpleado\(valor\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  const mValorOrden = /function valorOrdenEmpleado\(e, col\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  report.check('helpers de orden extraibles del JS', !!mFechaOrden && !!mValorOrden, String(!!mFechaOrden && !!mValorOrden));
  if (mFechaOrden && mValorOrden) {
    const valorOrdenEmpleado = new Function('estadoTexto', mFechaOrden[0] + mValorOrden[0] + '; return valorOrdenEmpleado;')(() => 'Asignado');
    report.check('orden de vencimientos usa anio-mes-dia', valorOrdenEmpleado({ vencimientoDNI: '05/05/2029' }, 'vencimientoDNI') === '2029-05-05', valorOrdenEmpleado({ vencimientoDNI: '05/05/2029' }, 'vencimientoDNI'));
    report.check('orden por nombre usa el texto del empleado', valorOrdenEmpleado({ nombre: 'Torres Brain Andres' }, 'nombre') === 'Torres Brain Andres', valorOrdenEmpleado({ nombre: 'Torres Brain Andres' }, 'nombre'));
    report.check('orden por documentos cuenta los presentes', valorOrdenEmpleado({ documentos: { dni: { presente: true }, registro: { presente: false } } }, 'documentos') === 1, String(valorOrdenEmpleado({ documentos: { dni: { presente: true }, registro: { presente: false } } }, 'documentos')));
  }

  const mEstado = /function estadoTexto\(e\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  const mClasePill = /function clasePillEmpleado\(e\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  const mBadges = /function badgesEmpleadoHtml\(e\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  report.check('helpers de estado extraibles del JS', !!mEstado && !!mClasePill && !!mBadges, String(!!mEstado && !!mClasePill && !!mBadges));
  if (mEstado && mClasePill && mBadges) {
    const estadoTexto = new Function('e', mEstado[0] + '; return estadoTexto;')();
    const clasePillEmpleado = new Function('e', mClasePill[0] + '; return clasePillEmpleado;')();
    const badgesEmpleadoHtml = new Function('e', mBadges[0] + '; return badgesEmpleadoHtml;')();
    const baja = { activo: false, sinAsignar: true, virtual: false, conflictos: [] };
    report.check('dado de baja muestra solo "Dado de baja" (no "Sin asignar")', estadoTexto(baja) === 'Dado de baja' && !/Sin asignar/.test(estadoTexto(baja)), estadoTexto(baja));
    report.check('activo sin asignar conserva "Sin asignar"', estadoTexto({ activo: true, sinAsignar: true }) === 'Sin asignar', estadoTexto({ activo: true, sinAsignar: true }));
    report.check('activo asignado conserva "Asignado"', estadoTexto({ activo: true, sinAsignar: false }) === 'Asignado', estadoTexto({ activo: true, sinAsignar: false }));
    report.check('pill de dado de baja usa estilo inactive', clasePillEmpleado(baja) === 'emp-pill emp-pill--inactive', clasePillEmpleado(baja));
    report.check('badges no repiten el estado "Sin asignar" (sale una sola vez en el pill)', !/Sin asignar/.test(badgesEmpleadoHtml(baja)) && !/Sin asignar/.test(badgesEmpleadoHtml({ activo: true, sinAsignar: true, virtual: false, conflictos: [] })), badgesEmpleadoHtml({ activo: true, sinAsignar: true, virtual: false, conflictos: [] }));
  }
  const mFiltrar = /function filtrarEmpleados\(\) \{[\s\S]*?\n\}/.exec(jsEmpleados);
  report.check('helper de filtro extraible del JS', !!mFiltrar, String(!!mFiltrar));
  if (mFiltrar) {
    const datosPrueba = [
      { nombre: 'Activo Asignado', activo: true, sinAsignar: false, conflictos: [] },
      { nombre: 'Activo Sin Asignar', activo: true, sinAsignar: true, conflictos: [] },
      { nombre: 'Baja Sin Asignar', activo: false, sinAsignar: true, conflictos: [] }
    ];
    const filtrarCon = (filtro) => new Function('empleadosData', 'filtro', mFiltrar[0] + '; return filtrarEmpleados;')(datosPrueba, filtro)();
    report.check('filtro Sin asignar excluye dados de baja', filtrarCon({ search: '', estado: 'sinAsignar' }).map(e => e.nombre).join(',') === 'Activo Sin Asignar', filtrarCon({ search: '', estado: 'sinAsignar' }).map(e => e.nombre).join(','));
    report.check('filtro Asignados excluye dados de baja', filtrarCon({ search: '', estado: 'asignados' }).map(e => e.nombre).join(',') === 'Activo Asignado', filtrarCon({ search: '', estado: 'asignados' }).map(e => e.nombre).join(','));
    report.check('filtro Dado de baja lista solo bajas', filtrarCon({ search: '', estado: 'dadoBaja' }).map(e => e.nombre).join(',') === 'Baja Sin Asignar', filtrarCon({ search: '', estado: 'dadoBaja' }).map(e => e.nombre).join(','));
  }
  const cssEmpleados = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'empleados.css'), 'utf8');
  report.check('KPIs Asignados y Sin asignar excluyen dados de baja', /!e\.sinAsignar && e\.activo !== false/.test(jsEmpleados) && /e\.sinAsignar && e\.activo !== false/.test(jsEmpleados), String(/e\.sinAsignar && e\.activo !== false/.test(jsEmpleados)));
  report.check('fila completa se grisa para dado de baja', /is-baja/.test(jsEmpleados) && /tr\.is-baja\s*\{[^}]*opacity/.test(cssEmpleados) && /tr\.is-baja\s*\{[^}]*grayscale/.test(cssEmpleados), String(/tr\.is-baja/.test(cssEmpleados)));
  report.check('ficha del dado de baja tambien se grisa', /getElementById\('emp-ficha'\)\?\.classList\.toggle\('is-baja', e\.activo === false\)/.test(jsEmpleados) && /\.emp-detail-panel\.is-baja\s*\{[^}]*grayscale/.test(cssEmpleados), String(/\.emp-detail-panel\.is-baja/.test(cssEmpleados)));
  report.check('checkbox del modal dice solo "Activo" y explica como asignar', /<span class="text-sm text-slate-100">Activo<\/span>/.test(vistaEmpleados) && /botón <strong>Asignar<\/strong> o <strong>Trasladar<\/strong>/.test(vistaEmpleados), String(/botón <strong>Asignar<\/strong>/.test(vistaEmpleados)));
  report.check('dado de baja no ofrece botones Asignar/Trasladar', /if \(e\.activo !== false\) \{\s*if \(e\.patenteActual\)/.test(jsEmpleados), String(/if \(e\.activo !== false\)/.test(jsEmpleados)));
  report.check('selector ofrece filtro Dado de baja', /value="dadoBaja"/.test(vistaEmpleados), String(/value="dadoBaja"/.test(vistaEmpleados)));
  report.check('UI tiene botones Subir e inputs de PDF para DNI y Registro',
    /id="emp-doc-dni-subir"/.test(vistaEmpleados) && /id="emp-doc-registro-subir"/.test(vistaEmpleados) &&
    /id="emp-file-dni"[^>]*accept="\.pdf,application\/pdf"/.test(vistaEmpleados) &&
    /id="emp-file-registro"[^>]*accept="\.pdf,application\/pdf"/.test(vistaEmpleados) &&
    /onclick="elegirDocumentoSubir\('dni'\)"/.test(vistaEmpleados) &&
    /onclick="elegirDocumentoSubir\('registro'\)"/.test(vistaEmpleados),
    'botones/inputs en EJS');
  report.check('JS conecta subida PDF con la API /upload', /function subirDocumentoEmpleadoEmp\(/.test(jsEmpleados) && /\/upload`/.test(jsEmpleados) && /function elegirDocumentoSubir\(/.test(jsEmpleados), String(/subirDocumentoEmpleadoEmp/.test(jsEmpleados)));
  report.check('botones Subir fuera del boton acordeon (no botones anidados)', !/<button[^>]*class="emp-doc-toggle"[^>]*>[\s\S]*?emp-doc-dni-subir/.test(vistaEmpleados.split('id="emp-doc-dni"')[0]), 'sin anidar');

  report.done();
})().catch(e => { console.error(e); process.exit(1); });
