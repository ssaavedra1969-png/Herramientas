'use strict';

const { fake, makeReporter } = require('./helpers');

const {
  CONFIG_ID,
  DIAS_INICIALES,
  DIAS_VENCER,
  obtenerNovedades,
  armarCorreo,
  hayParaEnviar,
  guardarEnvio
} = require('../lib/informe-empleados');

const rep = makeReporter('choferes y movimientos');
const { check, section, done } = rep;

const HASTA = new Date('2026-12-16T12:00:00Z');
const MS_DIA = 86400000;
const fecha = (iso) => new Date(iso);

(async () => {
  section('período y novedades');

  fake.seed('vehicles', 'vOri', { patente: 'ORIA', interno: 'V001' });
  fake.seed('vehicles', 'vDest', { patente: 'DESTB', interno: 'V002' });
  fake.seed('vehicles', 'vVieja', { patente: 'VIEJA', interno: 'V003' });

  fake.seed('employees', 'eAlta', {
    nombre: 'Ana Perez',
    dni: '111',
    vencimientoDNI: '01/01/2030',
    vencimientoRegistro: '02/02/2030',
    activo: true,
    patenteActual: 'ORIA',
    creadoEn: '2026-12-15T10:00:00Z',
    actualizadoEn: '2026-12-15T10:00:00Z',
    creadoPor: 'Admin Test'
  });

  fake.seed('employees', 'eMov', {
    nombre: 'Beto Gomez',
    dni: '222',
    vencimientoDNI: '01/12/2026',
    vencimientoRegistro: '20/12/2026',
    activo: true,
    patenteActual: 'DESTB',
    creadoEn: '2026-01-01T10:00:00Z',
    actualizadoEn: '2026-01-01T10:00:00Z',
    creadoPor: 'sistema'
  });
  fake.seed('employees/eMov/historial', 'h1', {
    desde: '2026-01-01', hasta: '2026-12-14', patente: 'ORIA', interno: 'V001', motivo: 'Traslado cargado'
  });
  fake.seed('employees/eMov/historial', 'h2', {
    desde: '2026-12-14', hasta: null, patente: 'DESTB', interno: 'V002', motivo: 'Traslado cargado'
  });

  fake.seed('employees', 'eDesas', {
    nombre: 'Cara Sola',
    dni: '333',
    vencimientoDNI: '05/05/2029',
    activo: true,
    patenteActual: null,
    creadoEn: '2026-01-01T10:00:00Z',
    actualizadoEn: '2026-01-01T10:00:00Z'
  });
  fake.seed('employees/eDesas/historial', 'h3', {
    desde: '2026-01-01', hasta: '2026-12-13', patente: 'VIEJA', interno: 'V003', motivo: 'Desasignación'
  });

  fake.seed('employees', 'eCambio', {
    nombre: 'Diego Lopez',
    dni: '444',
    vencimientoDNI: '18/05/2028',
    activo: true,
    patenteActual: 'ORIA',
    creadoEn: '2026-01-01T10:00:00Z',
    actualizadoEn: '2026-12-15T10:00:00Z',
    actualizadoPor: 'Admin Test'
  });

  fake.seed('employees', 'eInactivo', {
    nombre: 'Elsa Inactiva',
    dni: '555',
    vencimientoDNI: '01/01/2020',
    activo: false,
    creadoEn: '2026-01-01T10:00:00Z',
    actualizadoEn: '2026-01-01T10:00:00Z'
  });

  const primera = await obtenerNovedades({ hasta: HASTA });

  check('primerEnvio = true', primera.primerEnvio === true);
  check(
    `desde = ${DIAS_INICIALES} días antes`,
    primera.desde.getTime() === HASTA.getTime() - DIAS_INICIALES * MS_DIA,
    primera.desde.toISOString()
  );
  check('hasta respeta el corte', primera.hasta.getTime() === HASTA.getTime());
  check('1 alta detectada', primera.altas.length === 1, JSON.stringify(primera.altas));
  check(
    'alta con nombre, DNI, usuario y camión',
    primera.altas[0].nombre === 'Ana Perez' && primera.altas[0].dni === '111' &&
      primera.altas[0].creadoPor === 'Admin Test' && primera.altas[0].camion === 'ORIA (V001)',
    JSON.stringify(primera.altas[0])
  );
  check('2 movimientos detectados', primera.movimientos.length === 2, JSON.stringify(primera.movimientos));
  check(
    'traslado con origen, destino y fecha',
    primera.movimientos.some((m) => m.nombre === 'Beto Gomez' && m.tipo === 'Traslado' &&
      m.origen === 'ORIA (V001)' && m.destino === 'DESTB (V002)' && m.fecha === '14/12/2026'),
    JSON.stringify(primera.movimientos)
  );
  check(
    'desasignación con destino Sin asignar',
    primera.movimientos.some((m) => m.nombre === 'Cara Sola' && m.tipo === 'Desasignación' &&
      m.origen === 'VIEJA (V003)' && m.destino === 'Sin asignar' && m.fecha === '13/12/2026'),
    JSON.stringify(primera.movimientos)
  );
  check('sin doble conteo por cierre de historial', primera.movimientos.filter((m) => m.nombre === 'Beto Gomez').length === 1);
  check('1 cambio de vencimiento', primera.cambiosVencimiento.length === 1, JSON.stringify(primera.cambiosVencimiento));
  check(
    'cambio sin valor previo se marca como actualización',
    primera.cambiosVencimiento[0].nombre === 'Diego Lopez' && primera.cambiosVencimiento[0].anterior === '' &&
      primera.cambiosVencimiento[0].nueva === '18/05/2028',
    JSON.stringify(primera.cambiosVencimiento[0])
  );
  check('1 vencido activo', primera.vencimientos.vencidos.length === 1, JSON.stringify(primera.vencimientos.vencidos));
  check('vencido es Beto / DNI', primera.vencimientos.vencidos[0].nombre === 'Beto Gomez' && primera.vencimientos.vencidos[0].tipo === 'DNI');
  check('1 próximo a vencer', primera.vencimientos.proximos.length === 1, JSON.stringify(primera.vencimientos.proximos));
  check('próximo es Registro con días dentro del rango', primera.vencimientos.proximos[0].tipo === 'Registro' &&
    primera.vencimientos.proximos[0].dias >= 0 && primera.vencimientos.proximos[0].dias <= DIAS_VENCER,
    JSON.stringify(primera.vencimientos.proximos[0]));
  check('excluye inactivos de vencimientos', !primera.vencimientos.vencidos.some((v) => v.nombre === 'Elsa Inactiva'));

  section('correo');

  const correo = armarCorreo(primera);
  check('asunto con fecha', /^Choferes y movimientos - /.test(correo.asunto), correo.asunto);
  check('incluye período', correo.texto.includes('Período:'));
  check('sección altas', correo.texto.includes('ALTAS: 1') && correo.texto.includes('Ana Perez | DNI 111 | cargado por Admin Test | camión ORIA (V001)'));
  check('sección movimientos', correo.texto.includes('MOVIMIENTOS: 2') && correo.texto.includes('ORIA (V001) → DESTB (V002)'));
  check('sección cambios', correo.texto.includes('CAMBIOS DE VENCIMIENTO') && correo.texto.includes('sin registro del valor anterior'));
  check('vencidos y próximos', correo.texto.includes('VENCIMIENTOS DE CHOFERES ACTIVOS') &&
    correo.texto.includes('Vencidos: 1') && correo.texto.includes(`Próximos a vencer (${DIAS_VENCER} días): 1`));
  check('aclara que fue manual', correo.texto.includes('envió manualmente'));
  check('HTML usa la plantilla corporativa', correo.html.includes('background:#f4f6f9') &&
    correo.html.includes('GRUPO FALPAT SRL — CONTROL DE FLOTA') &&
    correo.html.includes('Sistema de Control de Flota — Grupo Falpat SRL'));
  check('HTML conserva todos los datos del texto', ['Ana Perez', '111', 'Admin Test', 'ORIA (V001)',
    'DESTB (V002)', 'ORIA (V001) → DESTB (V002)', 'sin registro del valor anterior',
    `Vencidos: 1`, `Próximos a vencer (${DIAS_VENCER} días): 1`, 'envió manualmente']
    .every((s) => correo.html.includes(s)));
  check('HTML separa los cuatro bloques', correo.html.includes('Altas (1)') &&
    correo.html.includes('Movimientos (2)') &&
    correo.html.includes('Cambios de vencimiento (DNI / Registro) (1)') &&
    correo.html.includes('Vencimientos de choferes activos'));
  check('HTML usa semáforo', correo.html.includes('#fee2e2') && correo.html.includes('#fef3c7') &&
    correo.html.includes('#dcfce7') && correo.html.includes('#e0f2fe'));

  section('segundo envío: snapshot de vencimientos');

  fake.seed('config', CONFIG_ID, {
    ultimoEnvio: fecha('2026-12-01T00:00:00Z'),
    ultimosVencimientos: { eCambio: { DNI: '31/12/2026' } }
  });

  const segunda = await obtenerNovedades({ hasta: HASTA });
  check('ya no es primer envío', segunda.primerEnvio === false);
  check('cambio con fecha anterior y nueva', segunda.cambiosVencimiento.some((c) =>
    c.nombre === 'Diego Lopez' && c.anterior === '31/12/2026' && c.nueva === '18/05/2028'),
    JSON.stringify(segunda.cambiosVencimiento));
  const correoSegundo = armarCorreo(segunda);
  check('correo muestra anterior → nueva', correoSegundo.texto.includes('31/12/2026 → 18/05/2028'));
  check('HTML muestra anterior → nueva', correoSegundo.html.includes('31/12/2026 → 18/05/2028'));

  await guardarEnvio(HASTA, 'Admin Test', segunda.vencimientosSnapshot);
  const config = fake.dump('config').find((d) => d.id === CONFIG_ID);
  check('guarda ultimoEnvio', config && config.ultimoEnvio.getTime() === HASTA.getTime(), JSON.stringify(config));
  check('guarda autor', config && config.actualizadoPor === 'Admin Test');
  check('guarda snapshot de vencimientos', config && config.ultimosVencimientos.eCambio.DNI === '18/05/2028', JSON.stringify(config.ultimosVencimientos));

  section('reglas de envío y errores');

  check('hayParaEnviar con altas', hayParaEnviar({ altas: [{}], movimientos: [], cambiosVencimiento: [] }) === true);
  check('hayParaEnviar con movimientos', hayParaEnviar({ altas: [], movimientos: [{}], cambiosVencimiento: [] }) === true);
  check('hayParaEnviar con cambios', hayParaEnviar({ altas: [], movimientos: [], cambiosVencimiento: [{}] }) === true);
  check('hayParaEnviar solo con vencimientos = true', hayParaEnviar({
    altas: [], movimientos: [], cambiosVencimiento: [], vencimientos: { vencidos: [{}], proximos: [{}] }
  }) === true);
  check('hayParaEnviar sin nada = false', hayParaEnviar({ altas: [], movimientos: [], cambiosVencimiento: [], vencimientos: { vencidos: [], proximos: [] } }) === false);

  let fechaInvalida = null;
  try {
    await obtenerNovedades({ hasta: new Date('no-es-fecha') });
  } catch (e) {
    fechaInvalida = e;
  }
  check('rechaza un corte inválido', !!fechaInvalida && /corte/i.test(fechaInvalida.message));

  done();
})().catch((e) => {
  console.error('ERROR:', e);
  process.exit(1);
});
