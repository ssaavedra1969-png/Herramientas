'use strict';

const { db } = require('../config/firebase');
const githubDocs = require('./github-docs');
const { esDeshabilitado, fechaDesdeValor } = require('./utils');
const { renderEmailLayout, escapeHtml, badge, dato, tituloSeccion, fila, vacio } = require('./email-layout');

const CONFIG_ID = 'informesNovedadesFlota';
const DIAS_INICIALES = 7;
const MS_DIA = 24 * 60 * 60 * 1000;

function aFecha(valor) {
  return fechaDesdeValor(valor);
}

function fechaTexto(valor) {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(valor);
}

const TIPOS_DOC = githubDocs.TIPOS;

function nombreArchivo(archivo) {
  return typeof archivo === 'string' ? archivo : (archivo && archivo.nombre) || '';
}

/* La documentación se controla contra lo que está online: PATENTE/ en GitHub
   (fuente que lee producción) más los PDF subidos desde la ficha (docsAdjuntos).
   No se mira el disco local: en Vercel no está y puede tener archivos sin publicar. */
async function documentacionPendiente(habilitados) {
  const arbol = await githubDocs.listarPatenteGlobal();
  const pendientes = [];

  for (const item of habilitados) {
    const archivos = arbol
      ? (item.patente ? arbol.get(item.patente) || [] : [])
      : (item.patente ? await githubDocs.listarCarpeta(item.patente) : []);
    const subidos = item.v.docsAdjuntos || {};
    const faltantes = TIPOS_DOC.filter((tipo) => {
      if ((tipo === 'dni' || tipo === 'registro') && item.v.documentacion?.[tipo]?.sinChofer === true) return false;
      if (subidos[tipo]) return false;
      return !archivos.some((archivo) => githubDocs.esDeTipo(nombreArchivo(archivo), tipo));
    });
    if (faltantes.length) {
      pendientes.push({
        patente: item.etiqueta,
        interno: String(item.v.interno || ''),
        faltantes
      });
    }
  }

  return pendientes;
}

async function obtenerNovedades({ hasta = new Date() } = {}) {
  const fin = aFecha(hasta);
  if (!fin) throw new Error('La fecha de corte del informe no es válida.');

  const configRef = db.collection('config').doc(CONFIG_ID);
  const configSnap = await configRef.get();
  const guardado = configSnap.exists ? configSnap.data() || {} : {};
  const ultimoEnvio = guardado.ultimoEnvio ? aFecha(guardado.ultimoEnvio) : null;
  if (guardado.ultimoEnvio && !ultimoEnvio) {
    throw new Error('La fecha del último envío de novedades no es válida.');
  }
  const desde = ultimoEnvio || new Date(fin.getTime() - DIAS_INICIALES * MS_DIA);
  const snapshot = await db.collection('vehicles').get();
  const vehiculos = [];
  const habilitados = [];

  snapshot.docs.forEach((doc) => {
    const v = doc.data() || {};
    // Misma regla que el resto de los informes: un vehículo deshabilitado no
    // cuenta (ver esDeshabilitado en lib/utils.js).
    if (esDeshabilitado(v)) return;
    const patente = String(v.patente || '').toUpperCase();
    habilitados.push({ patente, etiqueta: patente || 'Sin patente', v });

    const alta = aFecha(v.createdAt) || aFecha(v.fechaAlta);
    const actualizacion = aFecha(v.updatedAt);
    const fechaCambio = alta && actualizacion
      ? new Date(Math.max(alta.getTime(), actualizacion.getTime()))
      : (actualizacion || alta);
    if (!fechaCambio || fechaCambio <= desde || fechaCambio > fin) return;

    vehiculos.push({
      patente: patente || 'Sin patente',
      interno: String(v.interno || ''),
      accion: alta && alta > desde ? 'Alta' : 'Datos actualizados'
    });
  });
  vehiculos.sort((a, b) => a.patente.localeCompare(b.patente, 'es'));
  habilitados.sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'es'));

  const cambiosDocs = await githubDocs.cambiosDesde(desde.toISOString(), { estricto: true });
  const documentos = Object.keys(cambiosDocs)
    .sort((a, b) => a.localeCompare(b, 'es'))
    .map((patente) => ({
      patente,
      tipos: Array.from(cambiosDocs[patente] || []).sort((a, b) => a.localeCompare(b, 'es'))
    }));

  const pendientes = await documentacionPendiente(habilitados);

  return {
    desde,
    hasta: fin,
    primerEnvio: !ultimoEnvio,
    vehiculos,
    documentos,
    pendientes
  };
}

function armarCorreo(novedades) {
  const fecha = fechaTexto(novedades.hasta);
  const asunto = `Novedades de flota - ${fecha}`;
  const lineas = [
    'NOVEDADES DE FLOTA',
    `Período: ${fechaTexto(novedades.desde)} al ${fecha}`
  ];

  const porPatente = new Map();
  const entrada = (patente, interno) => {
    if (!porPatente.has(patente)) {
      porPatente.set(patente, { patente, interno: String(interno || ''), accion: '', tipos: [] });
    }
    const e = porPatente.get(patente);
    if (!e.interno && interno) e.interno = String(interno);
    return e;
  };

  (novedades.vehiculos || []).forEach((v) => {
    entrada(v.patente, v.interno).accion = v.accion;
  });
  (novedades.documentos || []).forEach((d) => {
    entrada(d.patente, '').tipos = d.tipos;
  });
  const patentes = Array.from(porPatente.keys()).sort((a, b) => a.localeCompare(b, 'es'));

  lineas.push('', `DATOS CARGADOS: ${patentes.length} vehículo(s)`);
  if (!patentes.length) {
    lineas.push('- Sin datos cargados en el período.');
  }
  patentes.forEach((patente) => {
    const e = porPatente.get(patente);
    const partes = [];
    if (e.accion) partes.push(e.accion);
    if (e.tipos.length) partes.push(`Documentación: ${e.tipos.join(', ')}`);
    lineas.push(`- ${e.patente}${e.interno ? ` (Interno ${e.interno})` : ''}: ${partes.join(' · ')}`);
  });

  const pendientes = novedades.pendientes || [];
  lineas.push('', 'DOCUMENTACIÓN PENDIENTE (verificada en línea)');
  if (!pendientes.length) {
    lineas.push('Sin documentación pendiente en la flota habilitada.');
  } else {
    lineas.push(`${pendientes.length} vehículo(s) habilitado(s) con documentación faltante:`);
    pendientes.forEach((p) => {
      lineas.push(`- ${p.patente}${p.interno ? ` (Interno ${p.interno})` : ''}: ${p.faltantes.join(', ')}`);
    });
  }

  lineas.push('', 'Este resumen se envió manualmente desde el sistema de control de flota.');

  const altas = (novedades.vehiculos || []).filter((v) => v.accion === 'Alta');
  const actualizaciones = (novedades.vehiculos || []).filter((v) => v.accion !== 'Alta');
  const documentos = novedades.documentos || [];
  const pendientesHtml = novedades.pendientes || [];
  const periodo = `${fechaTexto(novedades.desde)} al ${fecha}`;
  let contenido = `<p style="margin:0 0 12px;font-size:13px;line-height:20px;color:#64748b;">Período: ${escapeHtml(periodo)}</p>`;

  contenido += tituloSeccion(`Altas de vehículos (${altas.length})`);
  if (!altas.length) {
    contenido += vacio('Sin altas en el período.');
  } else {
    altas.forEach((v) => {
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(v.patente)}</strong> ${v.interno ? dato(`Interno ${v.interno}`) : ''} ${badge('Alta', 'ok')}`);
    });
  }

  contenido += tituloSeccion(`Actualizaciones y documentación (${actualizaciones.length + documentos.length})`);
  if (!actualizaciones.length && !documentos.length) {
    contenido += vacio('Sin datos cargados en el período.');
  } else {
    actualizaciones.forEach((v) => {
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(v.patente)}</strong> ${v.interno ? dato(`Interno ${v.interno}`) : ''} ${badge('Datos actualizados', 'info')}`);
    });
    documentos.forEach((d) => {
      const tipos = (d.tipos || []).map((tipo) => badge(tipo, 'info')).join(' ');
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(d.patente)}</strong>: Documentación: ${tipos || badge('sin tipo', 'neutro')}`);
    });
  }

  contenido += tituloSeccion(`Documentación pendiente (verificada en línea) (${pendientesHtml.length})`);
  if (!pendientesHtml.length) {
    contenido += vacio('Sin documentación pendiente en la flota habilitada.');
  } else {
    contenido += fila(`${pendientesHtml.length} vehículo(s) habilitado(s) con documentación faltante:`);
    pendientesHtml.forEach((p) => {
      const faltantes = (p.faltantes || []).map((tipo) => badge(tipo, 'critico')).join(' ');
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(p.patente)}</strong> ${p.interno ? dato(`Interno ${p.interno}`) : ''} ${faltantes}`);
    });
  }

  contenido += fila('Este resumen se envió manualmente desde el sistema de control de flota.');
  const html = renderEmailLayout({
    titulo: asunto,
    subtitulo: `Novedades de flota · ${periodo}`,
    badgesResumen: [
      { etiqueta: 'Datos cargados', valor: porPatente.size, tono: 'ok' },
      { etiqueta: 'Docs actualizados', valor: documentos.length, tono: 'info' },
      { etiqueta: 'Pendientes', valor: pendientesHtml.length, tono: pendientesHtml.length ? 'alerta' : 'ok' }
    ],
    contenidoHtml: contenido,
    tipoEnvio: 'manual'
  });
  return { asunto, texto: lineas.join('\n'), html };
}

function hayParaEnviar(novedades) {
  return Boolean(
    (novedades.vehiculos || []).length ||
    (novedades.documentos || []).length ||
    (novedades.pendientes || []).length
  );
}

async function guardarEnvio(hasta, usuario) {
  await db.collection('config').doc(CONFIG_ID).set({
    ultimoEnvio: hasta,
    actualizadoPor: String(usuario || '').slice(0, 120)
  }, { merge: true });
}

module.exports = { CONFIG_ID, DIAS_INICIALES, obtenerNovedades, armarCorreo, hayParaEnviar, guardarEnvio, fechaTexto };
