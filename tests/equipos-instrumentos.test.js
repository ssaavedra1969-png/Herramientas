'use strict';

const fs = require('fs');
const path = require('path');
const { req, makeReporter } = require('./helpers');
const { check, section, done } = makeReporter('Equipos e Instrumentos');

const baseEquipo = {
  codigo: 'MED-001',
  nombre: 'Balanza Moretti',
  planta: 'Luján',
  sector: 'Laboratorio',
  marcaModelo: 'Moretti M-30',
  numeroSerie: 'SER-001',
  rango: '0 a 30 kg',
  resolucion: '1 g',
  tolerancia: 0.1,
  estado: 'en uso',
  pruebas: ['Peso']
};

(async () => {
  let equipoId;
  let registroId;

  section('Catálogos');
  let r = await req('GET', '/api/equipos-instrumentos/catalogos');
  check('GET catálogos responde 200', r.status === 200, JSON.stringify(r.json));
  const cat = r.json.catalogos;
  check('Humedad no está en el catálogo', !cat.pruebas.includes('Humedad'));
  check('Probetas no está en el catálogo', !cat.pruebas.some((p) => /probeta/i.test(p)));
  check('Correctivo está en los tipos de mantenimiento', cat.tiposMant.includes('Mantenimiento Correctivo'));
  check('Calibración no está duplicada en el filtro', cat.tiposMant.filter((t) => t === 'Calibración').length === 1);
  check('Peso y Presión son las únicas pruebas', cat.pruebas.length === 2 && cat.pruebas.includes('Peso') && cat.pruebas.includes('Presión'));
  check('Sector Planta existe', cat.sectores.includes('Planta'));
  check('Responsable del SGC renombrado (sin RGC)', cat.responsables.includes('Responsable del SGC') && !cat.responsables.includes('RGC'));
  check('Tipos de verificación del FO incluidos', ['Verificación de malla','Verificación contra patrón','Verificación dimensional','Verificación interna'].every((t) => cat.tiposMant.includes(t)));
  check('Catálogo expone tipos/unidades de tolerancia', Array.isArray(cat.tiposTolerancia) && Array.isArray(cat.unidadesTolerancia) && cat.unidadesTolerancia.includes('°C'));

  section('Inventario de equipos');
  r = await req('POST', '/api/equipos-instrumentos/equipos', { body: baseEquipo });
  check('Alta de equipo con todos los campos', r.status === 201, JSON.stringify(r.json));
  equipoId = r.json.equipo && r.json.equipo.id;
  check('Guarda código, serie, marca/modelo, rango y resolución', ['codigo', 'numeroSerie', 'marcaModelo', 'rango', 'resolucion'].every((k) => r.json.equipo[k] === baseEquipo[k]));
  check('Equipo nace en uso', r.json.equipo.estado === 'en uso');
  check('Auditoría de creación con responsable', r.json.equipo.auditoria.some((a) => a.campo === 'creacion' && a.por.includes('Administración')));

  r = await req('GET', '/api/equipos-instrumentos/equipos/' + equipoId);
  check('GET /equipos/:id devuelve la auditoría', r.status === 200 && (r.json.equipo.auditoria || []).some((a) => a.campo === 'creacion'), JSON.stringify(r.json));

  r = await req('POST', '/api/equipos-instrumentos/equipos', { body: baseEquipo });
  check('Código duplicado se rechaza con 409', r.status === 409, JSON.stringify(r.json));

  r = await req('POST', '/api/equipos-instrumentos/equipos', {
    body: Object.assign({}, baseEquipo, { codigo: 'MED-002', nombre: 'Balanza UTEST', numeroSerie: 'SER-002', pruebas: ['Peso'] })
  });
  check('Balanza UTEST se da de alta para Peso', r.status === 201 && r.json.equipo.pruebas.includes('Peso'));

  r = await req('POST', '/api/equipos-instrumentos/equipos', {
    body: Object.assign({}, baseEquipo, { codigo: 'MED-003', nombre: 'Balanza Casilda', planta: 'Campana', sector: 'Balanza', numeroSerie: 'SER-003' })
  });
  check('Báscula de Balanza se da de alta con Peso', r.status === 201 && r.json.equipo.sector === 'Balanza');

  section('Mantenimiento correctivo');
  const correctivo = {
    parte: 'mant',
    equipoId,
    tipoMant: 'Mantenimiento Correctivo',
    fecha: '2026-11-30',
    periodicidad: 90,
    docs: ['informe_correctivo.pdf'],
    falla: 'La balanza no vuelve a cero',
    causa: 'Celda de carga descalibrada',
    accionCorrectiva: 'Se reemplazó la celda y se recalibró',
    fechaVueltaServicio: '2026-11-30'
  };
  r = await req('POST', '/api/equipos-instrumentos/registros', { body: correctivo, as: 'user' });
  check('Correctivo completo se guarda', r.status === 201, JSON.stringify(r.json));
  check('Guarda falla, causa, qué se hizo y vuelta a servicio', ['falla', 'causa', 'accionCorrectiva', 'fechaVueltaServicio'].every((k) => r.json.registro[k] === correctivo[k]));
  check('Registro firmado por el usuario responsable', r.json.registro.creadoPor.includes('Laboratorio'));

  r = await req('POST', '/api/equipos-instrumentos/registros', { body: Object.assign({}, correctivo, { causa: '' }) });
  check('Correctivo sin causa se rechaza', r.status === 400, JSON.stringify(r.json));

  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: Object.assign({}, correctivo, { tipoMant: 'Calibración' })
  });
  check('Calibración sin laboratorio externo se guarda', r.status === 201);

  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: Object.assign({}, correctivo, { tipoMant: 'Calibración', calibracionExterna: true })
  });
  check('Calibración externa sin laboratorio se rechaza', r.status === 400);
  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: Object.assign({}, correctivo, { tipoMant: 'Calibración', calibracionExterna: true, laboratorioCalibrador: 'Laboratorio externo SRL' })
  });
  check('Calibración externa con laboratorio se guarda', r.status === 201 && r.json.registro.laboratorioCalibrador === 'Laboratorio externo SRL');

  section('Pruebas, No apto y fuera de servicio');
  const pruebaNoApta = {
    parte: 'prueba',
    equipoId,
    prueba: 'Peso',
    fecha: '2026-11-30',
    periodicidad: 30,
    docs: ['ensayo_peso.pdf'],
    resultado: 20,
    referencia: 20.5,
    accionTomada: 'Recalibración',
    impactoEnsayos: 'Revisar las probetas del 20/11/2026',
    afectaProducto: true,
    noConformidad: 'NC-2026-014'
  };
  r = await req('POST', '/api/equipos-instrumentos/registros', { body: pruebaNoApta });
  check('Prueba No apto con acción e impacto se guarda', r.status === 201, JSON.stringify(r.json));
  registroId = r.json.registro && r.json.registro.id;
  const creado = r.json.registro;
  check('El sistema calcula desviación y estado', creado.desviacion > 0 && creado.estado === 'No apto');
  check('Marca el equipo fuera de servicio', creado.fueraDeServicio === true);
  r = await req('GET', '/api/equipos-instrumentos/registros/' + registroId);
  check('GET /registros/:id devuelve la auditoría', r.status === 200 && (r.json.registro.auditoria || []).some((a) => a.campo === 'creacion'), JSON.stringify(r.json));

  r = await req('GET', '/api/equipos-instrumentos/equipos');
  check('El inventario refleja "fuera de servicio"', r.json.equipos.find((e) => e.id === equipoId).estado === 'fuera de servicio');

  r = await req('POST', '/api/equipos-instrumentos/registros', { body: Object.assign({}, pruebaNoApta, { impactoEnsayos: '' }) });
  check('No apto sin evaluación de ensayos se rechaza', r.status === 400, JSON.stringify(r.json));
  r = await req('POST', '/api/equipos-instrumentos/registros', { body: Object.assign({}, pruebaNoApta, { accionTomada: '' }) });
  check('No apto sin acción tomada se rechaza', r.status === 400);
  r = await req('POST', '/api/equipos-instrumentos/registros', { body: Object.assign({}, pruebaNoApta, { prueba: 'Presión' }) });
  check('Presión se rechaza en una balanza', r.status === 400);
  r = await req('POST', '/api/equipos-instrumentos/registros', { body: Object.assign({}, pruebaNoApta, { prueba: 'Humedad' }) });
  check('Humedad ya no existe como prueba', r.status === 400);

  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: Object.assign({}, pruebaNoApta, { prueba: 'Peso', equipoId: r.json && registroId ? equipoId : equipoId, resultado: 20.5 })
  });
  check('Resultado en tolerancia vuelve a Apto', r.status === 201 && r.json.registro.estado === 'Apto');

  section('Auditoría y vuelta a servicio');
  r = await req('PUT', '/api/equipos-instrumentos/registros/' + registroId, {
    body: { resultado: 20.5, referencia: 20.5, accionTomada: '', impactoEnsayos: '', fueraDeServicio: false }
  });
  check('Editar el registro responde 200', r.status === 200, JSON.stringify(r.json));
  check('Auditoría guarda quién y cuándo cambió el resultado', r.json.registro.auditoria.some((a) => a.campo === 'resultado' && a.por.includes('Administración') && a.en));

  r = await req('GET', '/api/equipos-instrumentos/equipos');
  check('Sin No aptos vigentes el equipo vuelve a "en uso"', r.json.equipos.find((e) => e.id === equipoId).estado === 'en uso');

  section('Permisos e importación del FO 07-01');
  r = await req('POST', '/api/equipos-instrumentos/equipos/import', { body: { equipos: [] }, as: 'user' });
  check('Usuario no Admin no puede importar el listado', r.status === 403);

  r = await req('POST', '/api/equipos-instrumentos/equipos/import', {
    body: {
      equipos: [
        Object.assign({}, baseEquipo, { codigo: 'MED-010', nombre: 'Dosificadora Luján', numeroSerie: 'SER-010', pruebas: ['Peso'] }),
        Object.assign({}, baseEquipo, { codigo: 'MED-011', nombre: 'Dosificadora Campana', planta: 'Campana', numeroSerie: 'SER-011', pruebas: ['Peso'] }),
        Object.assign({}, baseEquipo, { codigo: 'MED-012', nombre: 'Termómetro digital', numeroSerie: 'SER-012', pruebas: [] }),
        Object.assign({}, baseEquipo, { codigo: 'MED-013', nombre: 'Cono Marshall', numeroSerie: 'SER-013', pruebas: [] }),
        Object.assign({}, baseEquipo, { codigo: 'MED-014', nombre: 'Tamiz 10.30', numeroSerie: 'SER-014', pruebas: [] })
      ]
    }
  });
  check('Importación masiva de equipos faltantes', r.status === 200 && r.json.resultado.creados === 5 && r.json.resultado.errores.length === 0, JSON.stringify(r.json));

  r = await req('GET', '/api/equipos-instrumentos/equipos');
  const nombres = r.json.equipos.map((e) => e.nombre);
  check('Dosificadoras, termómetros, conos y tamices quedan en el inventario', ['Dosificadora Luján', 'Dosificadora Campana', 'Termómetro digital', 'Cono Marshall', 'Tamiz 10.30'].every((n) => nombres.includes(n)));

  section('Ajustes 2026-12: tolerancia, docs link, liberar e import FO');
  r = await req('POST', '/api/equipos-instrumentos/equipos', {
    body: { codigo: 'MED-20', nombre: 'Termómetro piscina', planta: 'Luján', sector: 'Laboratorio', responsable: 'Laboratorio', tolerancia: 0.5, toleranciaTipo: 'absoluta', toleranciaUnidad: '°C', frecuenciaMeses: 6, estado: 'en uso', pruebas: ['Peso'] }
  });
  check('Alta con tolerancia absoluta y código 2 dígitos', r.status === 201 && r.json.equipo.codigo === 'MED-20' && r.json.equipo.toleranciaTipo === 'absoluta', JSON.stringify(r.json));
  const termId = r.json.equipo.id;

  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: { parte: 'prueba', equipoId: termId, prueba: 'Peso', fecha: '2026-12-01', periodicidad: 180, docs: [{ nombre: 'Certificado', url: 'https://drive.example/cert.pdf' }], resultado: 20.3, referencia: 20.0, accionTomada: 'Recalibración', impactoEnsayos: 'Sin impacto', afectaProducto: false, noConformidad: '' }
  });
  check('Ensayo con tolerancia absoluta calcula No apto (desvío 0.3 <= 0.5? apto)', r.status === 201 && r.json.registro.estado === 'Apto' && r.json.registro.desviacion === 0.3, JSON.stringify(r.json));

  r = await req('POST', '/api/equipos-instrumentos/registros', {
    body: { parte: 'prueba', equipoId: termId, prueba: 'Peso', fecha: '2026-12-02', periodicidad: 180, docs: [{ nombre: 'Ensayo', url: 'https://drive.example/noapto.pdf' }], resultado: 21.0, referencia: 20.0, accionTomada: 'Ajuste', impactoEnsayos: 'Se revisaron mediciones del día', afectaProducto: false, noConformidad: '' }
  });
  check('Desvío absoluto 1.0 > 0.5 queda No apto', r.status === 201 && r.json.registro.estado === 'No apto', JSON.stringify(r.json));
  const regNoApto = r.json.registro.id;

  r = await req('POST', '/api/equipos-instrumentos/registros/' + regNoApto + '/liberar', { body: { evidencia: 'https://drive.example/calibracion-ok.pdf', comentario: 'Calibrado y verificado' }, as: 'user' });
  check('Usuario Laboratorio puede liberar No apto', r.status === 200 && r.json.registro.activo === false, JSON.stringify(r.json));
  check('Liberación queda auditada', r.json.registro.auditoria.some((a) => a.campo === 'liberacion' && String(a.despues).includes('https://drive.example/calibracion-ok.pdf')));

  r = await req('GET', '/api/equipos-instrumentos/equipos');
  check('Equipo vuelve a en uso después de liberar', r.json.equipos.find((e) => e.id === termId).estado === 'en uso');

  r = await req('POST', '/api/equipos-instrumentos/registros/' + regNoApto + '/liberar', { body: { evidencia: 'otra' } });
  check('No se puede liberar un registro ya liberado', r.status === 400);

  r = await req('POST', '/api/equipos-instrumentos/equipos', {
    body: { codigo: 'MED-21', nombre: 'Balanza Planta', planta: 'Luján', sector: 'Planta', responsable: 'Jefe de planta', tolerancia: 1, toleranciaTipo: 'porcentaje', toleranciaUnidad: '%', frecuenciaMeses: 12, estado: 'en uso', pruebas: ['Peso'] }
  });
  check('Alta en sector Planta con responsable del equipo', r.status === 201 && r.json.equipo.sector === 'Planta' && r.json.equipo.responsable === 'Jefe de planta');

  r = await req('POST', '/api/equipos-instrumentos/equipos/import/fo', {
    body: {
      filas: [
        { 'Código': 'MED-30', 'Equipo': 'Cono de Abrams Luján', 'Planta': 'Luján', 'Responsable': 'Laboratorio', 'Tipo de control': 'Verificación dimensional', 'Tolerancia admitida': '', 'Frecuencia (meses)': '12' },
        { 'Código': 'MED-31', 'Equipo': 'Termómetro Laboratorio', 'Planta': 'Luján', 'Responsable': 'Laboratorista', 'Tipo de control': 'Verificación contra patrón', 'Tolerancia admitida': '± 0,5 °C', 'Frecuencia (meses)': '6' },
        { 'Código': '', 'Equipo': 'Sin código', 'Planta': 'Luján', 'Responsable': 'Laboratorio', 'Tipo de control': 'Calibración externa', 'Frecuencia (meses)': '12' }
      ]
    }
  });
  check('Import FO reporta errores por fila', r.status === 200 && r.json.resultado.errores.length === 1 && r.json.resultado.errores[0].fila && r.json.resultado.errores[0].motivo, JSON.stringify(r.json));
  check('Import FO crea el equipo válido', r.json.resultado.creados >= 2);
  check('FO "Laboratorista" se normaliza a responsable Laboratorio', r.json.resultado.errores.every((e) => e.codigo !== 'MED-31'));
  let eqLab = await req('GET', '/api/equipos-instrumentos/equipos');
  const med31 = eqLab.json.equipos.find((e) => e.codigo === 'MED-31');
  check('MED-31 queda con responsable Laboratorio y tolerancia absoluta °C', !!med31 && med31.responsable === 'Laboratorio' && med31.toleranciaTipo === 'absoluta' && med31.toleranciaUnidad === '°C');

  r = await req('POST', '/api/equipos-instrumentos/registros/' + registroId + '/liberar', { body: { evidencia: 'x' }, as: 'userNoLab' });
  check('Solo Admin/Laboratorio puede liberar (usuario común no)', r.status === 403);

  section('UI de importación');
  const vista = fs.readFileSync(path.join(__dirname, '..', 'views', 'equipos-instrumentos.ejs'), 'utf8');
  check('La vista espera getAuthHeaders (es async)', vista.includes('await window.getAuthHeaders()'));
  check('La vista pasa un headers resuelto al fetch de la API', /headers:\s*await eiHeaders\(\)/.test(vista));
  check('La vista carga la librería XLSX', vista.includes('xlsx.full.min.js'));
  check('La vista llama al endpoint FO 07-01', vista.includes("'/equipos/import/fo'"));
  check('El historial usa el nombre del equipo guardado en el registro', vista.includes('r.equipoNombre'));

  const fmtSrc = (vista.match(/const fmtFecha = \(v\) => \{[\s\S]*?\n  \};/) || [])[0];
  let fmtFecha = null;
  try {
    fmtFecha = new Function('return (' + fmtSrc.replace('const fmtFecha = ', '').replace(/;\s*$/, '') + ')')();
  } catch (_) {}
  check('fmtFecha no corre la fecha ISO un día por zona horaria', fmtFecha && fmtFecha('2026-01-29') === '29/1/2026', fmtFecha && fmtFecha('2026-01-29'));
  check('fmtFecha mantiene las fechas con hora en formato local', fmtFecha && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(fmtFecha('2026-01-29T15:00:00.000Z')));

  done();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
