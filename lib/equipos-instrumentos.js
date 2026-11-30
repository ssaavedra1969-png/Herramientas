'use strict';

const COL_EQUIPOS = 'equiposInstrumentos';
const COL_REGISTROS = 'eqRegistros';

const PLANTAS = ['Luján', 'Campana'];
const SECTORES = ['Laboratorio', 'Balanza'];
const RESPONSABLES = ['Laboratorio', 'Jefe de planta', 'Mantenimiento', 'RGC', 'Asesor técnico', 'Administración'];
const TIPOS_CONTROL = ['Mantenimiento de Instrumentos', 'Pruebas/Ensayos'];
const TIPOS_MANT = ['Calibración', 'Mantenimiento Preventivo', 'Mantenimiento Correctivo', 'Chequeo de sensores'];
const PRUEBAS = ['Peso', 'Presión'];
const PERIODICIDADES = [1, 7, 30, 90, 180, 365];
const ACCIONES = ['Recalibración', 'Ajuste', 'Reparación', 'Reposición', 'Observación / seguimiento', 'Otro'];
const ESTADOS_EQUIPO = ['en uso', 'fuera de servicio'];
const CAMPOS_EQUIPO = ['codigo', 'nombre', 'planta', 'sector', 'marcaModelo', 'numeroSerie', 'rango', 'resolucion', 'tolerancia', 'estado', 'pruebas'];
const CAMPOS_REGISTRO = ['parte', 'codigo', 'planta', 'sector', 'equipoId', 'equipoNombre', 'tipoMant', 'calibracionExterna', 'laboratorioCalibrador', 'falla', 'causa', 'accionCorrectiva', 'fechaVueltaServicio', 'prueba', 'resultado', 'referencia', 'tolerancia', 'desviacion', 'estado', 'accionTomada', 'fueraDeServicio', 'impactoEnsayos', 'afectaProducto', 'noConformidad', 'fecha', 'periodicidad', 'proximo', 'docs'];

function ahora() {
  return new Date().toISOString();
}

function txt(v) {
  return String(v == null ? '' : v).trim();
}

function num(v) {
  if (v === '' || v == null) return NaN;
  return Number(v);
}

function addDays(iso, dias) {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + Number(dias));
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function esFecha(v) {
  return /^\d{4}-\d{2}-\d{2}$/.test(txt(v));
}

function firmaTexto(f) {
  const nombre = txt(f && f.nombre) || 'sistema';
  const resp = txt(f && f.responsable);
  return resp ? nombre + ' · ' + resp : nombre;
}

function erroresDeValidacion(code, errores) {
  const e = new Error(errores.join('. '));
  e.code = code;
  return e;
}

function diff(before, after, campos) {
  const salida = [];
  for (const campo of campos) {
    const a = before ? before[campo] : undefined;
    const b = after[campo];
    const igual = JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
    if (!igual) salida.push({ campo, antes: a == null ? null : a, despues: b == null ? null : b });
  }
  return salida;
}

async function guardarAuditoria(db, coleccion, id, entradas, firma) {
  if (!entradas.length) return;
  const ref = db.collection(coleccion).doc(id).collection('auditoria');
  const por = firmaTexto(firma);
  for (const e of entradas) {
    await ref.add({ campo: e.campo, antes: e.antes, despues: e.despues, por, en: ahora() });
  }
}

function catalogos() {
  return {
    plantas: PLANTAS,
    sectores: SECTORES,
    responsables: RESPONSABLES,
    tiposControl: TIPOS_CONTROL,
    tiposMant: TIPOS_MANT,
    pruebas: PRUEBAS,
    periodicidades: PERIODICIDADES,
    acciones: ACCIONES,
    estadosEquipo: ESTADOS_EQUIPO
  };
}

function pruebasPermitidas(equipo) {
  const nombre = txt(equipo && equipo.nombre).toLocaleLowerCase('es');
  if (nombre.includes('prensa') || nombre.includes('cosacob')) return ['Presión'];
  const propias = ((equipo && equipo.pruebas) || []).filter((p) => PRUEBAS.includes(p));
  return propias.length ? propias : ['Peso'];
}

function validarEquipo(datos, base) {
  const d = Object.assign({}, base || {}, datos || {});
  const valor = {
    codigo: txt(d.codigo),
    nombre: txt(d.nombre),
    planta: txt(d.planta),
    sector: txt(d.sector),
    marcaModelo: txt(d.marcaModelo),
    numeroSerie: txt(d.numeroSerie),
    rango: txt(d.rango),
    resolucion: txt(d.resolucion),
    tolerancia: num(d.tolerancia),
    estado: txt(d.estado) || 'en uso',
    pruebas: Array.isArray(d.pruebas) ? d.pruebas.filter((p) => PRUEBAS.includes(p)) : (d.prueba ? [d.prueba].filter((p) => PRUEBAS.includes(p)) : [])
  };
  const errores = [];
  if (!valor.codigo) errores.push('El código del FO 07-01 es obligatorio');
  if (!valor.nombre) errores.push('El nombre del equipo es obligatorio');
  if (!PLANTAS.includes(valor.planta)) errores.push('La planta debe ser Luján o Campana');
  if (!SECTORES.includes(valor.sector)) errores.push('El sector debe ser Laboratorio o Balanza');
  if (!Number.isFinite(valor.tolerancia) || valor.tolerancia < 0) errores.push('La tolerancia debe ser un número mayor o igual a cero');
  if (!ESTADOS_EQUIPO.includes(valor.estado)) errores.push('El estado debe ser "en uso" o "fuera de servicio"');
  return { valor, errores };
}

async function codigoDuplicado(db, codigo, idActual) {
  const snap = await db.collection(COL_EQUIPOS).where('codigo', '==', codigo).get();
  return snap.docs.some((d) => d.id !== idActual);
}

async function listarEquipos(db) {
  const snap = await db.collection(COL_EQUIPOS).orderBy('codigo', 'asc').get();
  const salida = [];
  for (const doc of snap.docs) {
    const datos = doc.data();
    const aud = await db.collection(COL_EQUIPOS).doc(doc.id).collection('auditoria').orderBy('en', 'asc').get();
    salida.push(Object.assign({ id: doc.id, auditoria: aud.docs.map((a) => a.data()) }, datos));
  }
  return salida;
}

async function crearEquipo(db, datos, firma) {
  const { valor, errores } = validarEquipo(datos);
  if (errores.length) throw erroresDeValidacion('VALIDACION', errores);
  if (await codigoDuplicado(db, valor.codigo)) throw erroresDeValidacion('CONFLICTO', ['Ya existe un equipo con ese código']);
  const doc = Object.assign({}, valor, {
    activo: true,
    creadoPor: firmaTexto(firma),
    creadoEn: ahora(),
    actualizadoPor: '',
    actualizadoEn: null
  });
  const ref = await db.collection(COL_EQUIPOS).add(doc);
  await guardarAuditoria(db, COL_EQUIPOS, ref.id, [{ campo: 'creacion', antes: null, despues: valor.codigo }], firma);
  const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
  return Object.assign({ id: ref.id, auditoria: aud.docs.map((a) => a.data()) }, doc);
}

async function actualizarEquipo(db, id, datos, firma) {
  const ref = db.collection(COL_EQUIPOS).doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw erroresDeValidacion('NO_ENCONTRADO', ['Equipo no encontrado']);
  const base = snap.data();
  const { valor, errores } = validarEquipo(datos, base);
  if (errores.length) throw erroresDeValidacion('VALIDACION', errores);
  if (await codigoDuplicado(db, valor.codigo, id)) throw erroresDeValidacion('CONFLICTO', ['Ya existe un equipo con ese código']);
  const cambios = diff(base, valor, CAMPOS_EQUIPO);
  if (cambios.length) {
    const patch = {};
    cambios.forEach((c) => { patch[c.campo] = valor[c.campo]; });
    patch.actualizadoPor = firmaTexto(firma);
    patch.actualizadoEn = ahora();
    await ref.update(patch);
    await guardarAuditoria(db, COL_EQUIPOS, id, cambios, firma);
  }
  const actualizado = await ref.get();
  const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
  return Object.assign({ id, auditoria: aud.docs.map((a) => a.data()) }, actualizado.data());
}

async function importarEquipos(db, lista, firma) {
  if (!Array.isArray(lista)) throw erroresDeValidacion('VALIDACION', ['El listado debe ser un array de equipos']);
  const resultado = { creados: 0, actualizados: 0, errores: [] };
  for (let i = 0; i < lista.length; i++) {
    try {
      const item = lista[i] || {};
      const snap = await db.collection(COL_EQUIPOS).where('codigo', '==', txt(item.codigo)).get();
      if (snap.empty) {
        await crearEquipo(db, item, firma);
        resultado.creados++;
      } else {
        await actualizarEquipo(db, snap.docs[0].id, item, firma);
        resultado.actualizados++;
      }
    } catch (e) {
      resultado.errores.push({ fila: i + 1, error: e.message });
    }
  }
  return resultado;
}

async function numeroRegistro(db, parte) {
  const prefijo = parte === 'mant' ? 'M' : 'P';
  const snap = await db.collection(COL_REGISTROS).get();
  const maximos = snap.docs
    .map((d) => txt(d.data().codigo || d.id))
    .filter((c) => c.startsWith(prefijo + '-'))
    .map((c) => Number(c.slice(2)) || 0);
  const siguiente = Math.max(0, ...maximos) + 1;
  return prefijo + '-' + String(siguiente).padStart(3, '0');
}

async function validarRegistro(db, datos, base) {
  const d = Object.assign({}, base || {}, datos || {});
  const errores = [];
  const valor = {};

  valor.parte = d.parte === 'prueba' ? 'prueba' : 'mant';
  valor.codigo = txt(d.codigo);
  valor.equipoId = txt(d.equipoId);
  valor.planta = txt(d.planta);
  valor.sector = txt(d.sector);
  valor.fecha = txt(d.fecha);
  valor.periodicidad = num(d.periodicidad);
  valor.proximo = txt(d.proximo) || (esFecha(valor.fecha) && Number.isFinite(valor.periodicidad) ? addDays(valor.fecha, valor.periodicidad) : '');
  valor.docs = Array.isArray(d.docs) ? d.docs.map(txt).filter(Boolean) : [];

  if (!valor.equipoId) errores.push('El equipo es obligatorio');
  if (!esFecha(valor.fecha)) errores.push('La fecha de control debe estar en formato AAAA-MM-DD');
  if (!PERIODICIDADES.includes(valor.periodicidad)) errores.push('La periodicidad no es válida');
  if (!esFecha(valor.proximo)) errores.push('El próximo control no es válido');
  if (!valor.docs.length) errores.push('Adjuntá al menos un certificado o documento de respaldo');

  const eqSnap = await db.collection(COL_EQUIPOS).doc(valor.equipoId).get();
  if (!eqSnap.exists) {
    errores.push('El equipo seleccionado no existe');
    return { valor, errores, equipo: null };
  }
  const equipo = eqSnap.data();
  if (!valor.planta) valor.planta = txt(equipo.planta);
  if (!valor.sector) valor.sector = txt(equipo.sector);
  valor.equipoNombre = txt(equipo.nombre);

  if (valor.parte === 'mant') {
    valor.tipoMant = txt(d.tipoMant);
    valor.calibracionExterna = d.calibracionExterna === true || d.calibracionExterna === 'true';
    valor.laboratorioCalibrador = txt(d.laboratorioCalibrador);
    valor.falla = txt(d.falla);
    valor.causa = txt(d.causa);
    valor.accionCorrectiva = txt(d.accionCorrectiva);
    valor.fechaVueltaServicio = txt(d.fechaVueltaServicio);
    if (!TIPOS_MANT.includes(valor.tipoMant)) errores.push('El tipo de mantenimiento no es válido');
    if (valor.tipoMant === 'Calibración' && valor.calibracionExterna && !valor.laboratorioCalibrador) errores.push('Indicá el laboratorio que calibró');
    if (valor.tipoMant === 'Mantenimiento Correctivo') {
      if (!valor.falla) errores.push('La falla es obligatoria en el mantenimiento correctivo');
      if (!valor.causa) errores.push('La causa es obligatoria en el mantenimiento correctivo');
      if (!valor.accionCorrectiva) errores.push('Qué se hizo es obligatorio en el mantenimiento correctivo');
      if (!esFecha(valor.fechaVueltaServicio)) errores.push('La fecha de vuelta a servicio es obligatoria');
    }
    for (const k of ['prueba', 'resultado', 'referencia', 'desviacion', 'accionTomada', 'impactoEnsayos', 'noConformidad', 'afectaProducto', 'fueraDeServicio']) delete valor[k];
    valor.estado = '';
  } else {
    valor.prueba = txt(d.prueba);
    valor.resultado = num(d.resultado);
    valor.referencia = num(d.referencia);
    valor.tolerancia = num(equipo.tolerancia);
    if (!pruebasPermitidas(equipo).includes(valor.prueba)) errores.push('La prueba no corresponde al equipo seleccionado');
    if (!Number.isFinite(valor.resultado)) errores.push('Completá el valor medido');
    if (!Number.isFinite(valor.referencia) || valor.referencia === 0) errores.push('La referencia del patrón debe ser distinto de cero');
    if (!Number.isFinite(valor.tolerancia)) errores.push('La tolerancia del equipo no es válida');
    if (errores.length) return { valor, errores, equipo };
    valor.desviacion = Number((Math.abs(valor.resultado - valor.referencia) / Math.abs(valor.referencia) * 100).toFixed(2));
    valor.estado = valor.desviacion <= valor.tolerancia ? 'Apto' : 'No apto';
    valor.accionTomada = txt(d.accionTomada);
    valor.impactoEnsayos = txt(d.impactoEnsayos);
    valor.afectaProducto = d.afectaProducto === true || d.afectaProducto === 'true';
    valor.noConformidad = txt(d.noConformidad);
    valor.fueraDeServicio = valor.estado === 'No apto';
    if (valor.estado === 'No apto') {
      if (!ACCIONES.includes(valor.accionTomada)) errores.push('La acción tomada es obligatoria cuando da No apto');
      if (!valor.impactoEnsayos) errores.push('Evaluá si afectó los ensayos desde el último control');
      if (valor.afectaProducto && !valor.noConformidad) errores.push('Registrá la no conformidad (PG 06)');
    } else {
      valor.accionTomada = '';
      valor.noConformidad = '';
    }
    for (const k of ['tipoMant', 'calibracionExterna', 'laboratorioCalibrador', 'falla', 'causa', 'accionCorrectiva', 'fechaVueltaServicio']) delete valor[k];
  }
  return { valor, errores, equipo };
}

async function listarRegistros(db) {
  const snap = await db.collection(COL_REGISTROS).orderBy('fecha', 'desc').get();
  const salida = [];
  for (const doc of snap.docs) {
    const datos = doc.data();
    const aud = await db.collection(COL_REGISTROS).doc(doc.id).collection('auditoria').orderBy('en', 'asc').get();
    salida.push(Object.assign({ id: doc.id, auditoria: aud.docs.map((a) => a.data()) }, datos));
  }
  return salida;
}

async function recalcularEstadoEquipo(db, equipoId, firma) {
  if (!equipoId) return;
  const ref = db.collection(COL_EQUIPOS).doc(equipoId);
  const eq = await ref.get();
  if (!eq.exists) return;
  const pendientes = await db.collection(COL_REGISTROS)
    .where('equipoId', '==', equipoId)
    .where('estado', '==', 'No apto')
    .where('activo', '==', true)
    .get();
  const estado = pendientes.empty ? 'en uso' : 'fuera de servicio';
  if (eq.data().estado !== estado) {
    await ref.update({ estado, actualizadoPor: firmaTexto(firma), actualizadoEn: ahora() });
    await guardarAuditoria(db, COL_EQUIPOS, equipoId, [{ campo: 'estado', antes: eq.data().estado, despues: estado }], firma);
  }
}

async function crearRegistro(db, datos, firma) {
  const { valor, errores, equipo } = await validarRegistro(db, datos);
  if (errores.length) throw erroresDeValidacion('VALIDACION', errores);
  if (!valor.codigo) valor.codigo = await numeroRegistro(db, valor.parte);
  const doc = Object.assign({}, valor, {
    activo: true,
    creadoPor: firmaTexto(firma),
    creadoEn: ahora(),
    actualizadoPor: '',
    actualizadoEn: null
  });
  const ref = await db.collection(COL_REGISTROS).add(doc);
  await guardarAuditoria(db, COL_REGISTROS, ref.id, [{ campo: 'creacion', antes: null, despues: valor.codigo }], firma);
  await recalcularEstadoEquipo(db, valor.equipoId, firma);
  const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
  return Object.assign({ id: ref.id, auditoria: aud.docs.map((a) => a.data()), equipo: equipo && equipo.nombre }, doc);
}

async function actualizarRegistro(db, id, datos, firma) {
  const ref = db.collection(COL_REGISTROS).doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw erroresDeValidacion('NO_ENCONTRADO', ['Registro no encontrado']);
  const base = snap.data();
  const { valor, errores, equipo } = await validarRegistro(db, datos, base);
  if (errores.length) throw erroresDeValidacion('VALIDACION', errores);
  const cambios = diff(base, valor, CAMPOS_REGISTRO);
  if (cambios.length) {
    const patch = {};
    cambios.forEach((c) => { patch[c.campo] = valor[c.campo]; });
    patch.actualizadoPor = firmaTexto(firma);
    patch.actualizadoEn = ahora();
    await ref.update(patch);
    await guardarAuditoria(db, COL_REGISTROS, id, cambios, firma);
  }
  await recalcularEstadoEquipo(db, valor.equipoId, firma);
  const actualizado = await ref.get();
  const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
  return Object.assign({ id, auditoria: aud.docs.map((a) => a.data()), equipo: equipo && equipo.nombre }, actualizado.data());
}

module.exports = {
  COL_EQUIPOS,
  COL_REGISTROS,
  catalogos,
  pruebasPermitidas,
  listarEquipos,
  crearEquipo,
  actualizarEquipo,
  importarEquipos,
  listarRegistros,
  crearRegistro,
  actualizarRegistro,
  recalcularEstadoEquipo,
  addDays
};
