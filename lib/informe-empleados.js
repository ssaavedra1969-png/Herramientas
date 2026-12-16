'use strict';

const { db } = require('../config/firebase');
const { fechaDesdeValor } = require('./utils');
const { renderEmailLayout, escapeHtml, badge, dato, tituloSeccion, fila, vacio } = require('./email-layout');

const CONFIG_ID = 'informesEmpleados';
const DIAS_INICIALES = 7;
const DIAS_VENCER = 90;
const MS_DIA = 24 * 60 * 60 * 1000;

function aFecha(valor) {
  return fechaDesdeValor(valor);
}

function fechaTexto(valor) {
  const f = aFecha(valor);
  if (!f) return '';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(f);
}

function diasHasta(valor, fin) {
  const f = aFecha(valor);
  if (!f) return null;
  const a = Date.UTC(f.getFullYear(), f.getMonth(), f.getDate());
  const b = Date.UTC(fin.getFullYear(), fin.getMonth(), fin.getDate());
  return Math.round((a - b) / MS_DIA);
}

function enVentana(fecha, desde, fin) {
  if (!fecha) return false;
  const t = fecha.getTime();
  const d = desde.getTime();
  const h = fin.getTime();
  return t > d && t <= h;
}

function texto(valor, max) {
  return String(valor == null ? '' : valor).trim().slice(0, max || 120);
}

async function mapaVehiculos() {
  const snap = await db.collection('vehicles').get();
  const mapa = new Map();
  snap.docs.forEach((doc) => {
    const v = doc.data() || {};
    const patente = String(v.patente || '').toUpperCase();
    if (!patente) return;
    mapa.set(patente, { patente, interno: String(v.interno || '') });
  });
  return mapa;
}

function camion(patente, vehiculos) {
  const p = String(patente || '').toUpperCase();
  if (!p) return 'Sin asignar';
  const v = vehiculos.get(p);
  return v && v.interno ? `${p} (${v.interno})` : p;
}

function historialOrdenado(historial) {
  return (historial || []).slice().sort((a, b) => {
    const da = aFecha(a.desde);
    const dbFecha = aFecha(b.desde);
    return (da ? da.getTime() : 0) - (dbFecha ? dbFecha.getTime() : 0);
  });
}

function anteriorDelHistorial(historial, tipo) {
  const clave = tipo === 'DNI' ? 'vencimientoDNIAnterior' : 'vencimientoRegistroAnterior';
  const encontrado = historialOrdenado(historial).reverse().find((h) => h && h[clave]);
  return encontrado ? fechaTexto(encontrado[clave]) : '';
}

async function obtenerNovedades({ hasta = new Date() } = {}) {
  const fin = aFecha(hasta);
  if (!fin) throw new Error('La fecha de corte del informe no es válida.');

  const configSnap = await db.collection('config').doc(CONFIG_ID).get();
  const guardado = configSnap.exists ? configSnap.data() || {} : {};
  const ultimoEnvio = guardado.ultimoEnvio ? aFecha(guardado.ultimoEnvio) : null;
  if (guardado.ultimoEnvio && !ultimoEnvio) {
    throw new Error('La fecha del último envío de choferes no es válida.');
  }
  const desde = ultimoEnvio || new Date(fin.getTime() - DIAS_INICIALES * MS_DIA);
  const snapshot = await db.collection('employees').get();
  const vehiculos = await mapaVehiculos();
  const anteriores = guardado.ultimosVencimientos || {};

  const altas = [];
  const movimientos = [];
  const cambiosVencimiento = [];
  const vencidos = [];
  const proximos = [];
  const vencimientosSnapshot = {};

  for (const doc of snapshot.docs) {
    const emp = doc.data() || {};
    const id = doc.id;
    const nombre = texto(emp.nombre, 120) || 'Sin nombre';
    const dni = texto(emp.dni, 40);
    const histSnap = await db.collection(`employees/${id}/historial`).get();
    const historial = histSnap.docs.map((h) => ({ id: h.id, ...h.data() })).filter(Boolean);

    const creado = aFecha(emp.creadoEn) || aFecha(emp.fechaAlta);
    const camionActual = emp.patenteActual || (historialOrdenado(historial).slice(-1)[0] || {}).patente || '';
    if (enVentana(creado, desde, fin)) {
      altas.push({
        nombre,
        dni,
        creadoPor: texto(emp.creadoPor, 120) || 'sistema',
        camion: camion(camionActual, vehiculos),
        fecha: fechaTexto(creado)
      });
    }

    // Punto de enganche futuro: cuando Camiones registre cambios de chofer fuera
    // del módulo Empleados, sumarlos acá a `movimientos` sin tocar el envío.
    const ordenado = historialOrdenado(historial);
    ordenado.forEach((h, i) => {
      const desdeHist = aFecha(h.desde);
      const hastaHist = aFecha(h.hasta);
      const anterior = i > 0 ? ordenado[i - 1] : null;
      const motivo = texto(h.motivo, 80);
      if (enVentana(desdeHist, desde, fin) && h.patente) {
        movimientos.push({
          nombre,
          dni,
          tipo: anterior && anterior.patente ? 'Traslado' : 'Asignación',
          origen: camion(anterior && anterior.patente, vehiculos),
          destino: camion(h.patente, vehiculos),
          fecha: fechaTexto(desdeHist),
          motivo
        });
      } else if (enVentana(hastaHist, desde, fin) && !ordenado.slice(i + 1).some((otro) => {
        const sig = aFecha(otro.desde);
        return !!otro.patente && !!sig && Math.abs(sig.getTime() - hastaHist.getTime()) <= MS_DIA;
      })) {
        movimientos.push({
          nombre,
          dni,
          tipo: 'Desasignación',
          origen: camion(h.patente, vehiculos),
          destino: 'Sin asignar',
          fecha: fechaTexto(hastaHist),
          motivo
        });
      } else if (enVentana(desdeHist, desde, fin) && !h.patente) {
        movimientos.push({
          nombre,
          dni,
          tipo: 'Desasignación',
          origen: camion(anterior && anterior.patente, vehiculos),
          destino: 'Sin asignar',
          fecha: fechaTexto(desdeHist),
          motivo
        });
      }
    });

    const actualizado = aFecha(emp.actualizadoEn);
    const altaEnPeriodo = !!creado && enVentana(creado, desde, fin);
    ['DNI', 'Registro'].forEach((tipo) => {
      const campo = tipo === 'DNI' ? 'vencimientoDNI' : 'vencimientoRegistro';
      const nueva = fechaTexto(emp[campo]);
      vencimientosSnapshot[id] = vencimientosSnapshot[id] || {};
      vencimientosSnapshot[id][tipo] = nueva;
      if (!enVentana(actualizado, desde, fin) || altaEnPeriodo) return;
      const guardada = (anteriores[id] || {})[tipo] || anteriorDelHistorial(historial, tipo);
      if (!nueva || guardada === nueva) return;
      cambiosVencimiento.push({
        nombre,
        dni,
        tipo,
        anterior: guardada || '',
        nueva
      });
    });

    if (emp.activo === false) continue;
    ['DNI', 'Registro'].forEach((tipo) => {
      const campo = tipo === 'DNI' ? 'vencimientoDNI' : 'vencimientoRegistro';
      const fecha = aFecha(emp[campo]);
      if (!fecha) return;
      const dias = diasHasta(fecha, fin);
      if (dias === null) return;
      const fila = {
        nombre,
        dni,
        tipo,
        camion: camion(camionActual, vehiculos),
        fecha: fechaTexto(fecha),
        dias
      };
      if (dias < 0) vencidos.push(fila);
      else if (dias <= DIAS_VENCER) proximos.push(fila);
    });
  }

  const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, 'es');
  const porFecha = (a, b) => (aFecha(a.fecha)?.getTime() || 0) - (aFecha(b.fecha)?.getTime() || 0);
  altas.sort((a, b) => porFecha(a, b) || porNombre(a, b));
  movimientos.sort(porFecha);
  cambiosVencimiento.sort(porNombre);
  vencidos.sort((a, b) => a.dias - b.dias || porNombre(a, b));
  proximos.sort((a, b) => a.dias - b.dias || porNombre(a, b));

  return {
    desde,
    hasta: fin,
    primerEnvio: !ultimoEnvio,
    altas,
    movimientos,
    cambiosVencimiento,
    vencimientos: { vencidos, proximos },
    vencimientosSnapshot
  };
}

function armarCorreo(novedades) {
  const fecha = fechaTexto(novedades.hasta);
  const asunto = `Choferes y movimientos - ${fecha}`;
  const altas = novedades.altas || [];
  const movimientos = novedades.movimientos || [];
  const cambios = novedades.cambiosVencimiento || [];
  const vencimientos = novedades.vencimientos || {};
  const vencidos = vencimientos.vencidos || [];
  const proximos = vencimientos.proximos || [];

  const lineas = [
    'CHOFERES Y MOVIMIENTOS',
    `Período: ${fechaTexto(novedades.desde)} al ${fecha}`
  ];

  lineas.push('', `ALTAS: ${altas.length}`);
  if (!altas.length) lineas.push('- Sin altas en el período.');
  altas.forEach((a) => {
    lineas.push(`- ${a.nombre} | DNI ${a.dni || 'sin dato'} | cargado por ${a.creadoPor} | camión ${a.camion} | ${a.fecha}`);
  });

  lineas.push('', `MOVIMIENTOS: ${movimientos.length}`);
  if (!movimientos.length) lineas.push('- Sin movimientos en el período.');
  movimientos.forEach((m) => {
    const motivo = m.motivo ? ` | motivo: ${m.motivo}` : '';
    lineas.push(`- ${m.nombre} | ${m.tipo} | ${m.origen} → ${m.destino} | ${m.fecha}${motivo}`);
  });

  lineas.push('', `CAMBIOS DE VENCIMIENTO (DNI / REGISTRO): ${cambios.length}`);
  if (!cambios.length) lineas.push('- Sin cambios de vencimiento en el período.');
  cambios.forEach((c) => {
    const detalle = c.anterior
      ? `${c.anterior} → ${c.nueva}`
      : `se actualizó a ${c.nueva} (sin registro del valor anterior)`;
    lineas.push(`- ${c.nombre} | ${c.tipo} | ${detalle}`);
  });

  lineas.push('', 'VENCIMIENTOS DE CHOFERES ACTIVOS');
  lineas.push(`Vencidos: ${vencidos.length}`);
  if (!vencidos.length) lineas.push('- Ninguno.');
  vencidos.forEach((v) => {
    lineas.push(`- ${v.nombre} | ${v.tipo} | ${v.camion} | vencido el ${v.fecha} (${v.dias} días)`);
  });
  lineas.push(`Próximos a vencer (${DIAS_VENCER} días): ${proximos.length}`);
  if (!proximos.length) lineas.push('- Ninguno.');
  proximos.forEach((v) => {
    lineas.push(`- ${v.nombre} | ${v.tipo} | ${v.camion} | vence el ${v.fecha} (${v.dias} días)`);
  });

  lineas.push('', 'Este resumen se envió manualmente desde el sistema de control de flota.');

  const periodo = `${fechaTexto(novedades.desde)} al ${fecha}`;
  let contenido = `<p style="margin:0 0 12px;font-size:13px;line-height:20px;color:#64748b;">Período: ${escapeHtml(periodo)}</p>`;

  contenido += tituloSeccion(`Altas (${altas.length})`);
  if (!altas.length) {
    contenido += vacio('Sin altas en el período.');
  } else {
    altas.forEach((a) => {
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(a.nombre)}</strong> | DNI ${dato(a.dni || 'sin dato')} | cargado por ${escapeHtml(a.creadoPor)} | camión ${dato(a.camion)} | ${escapeHtml(a.fecha)} ${badge('Alta', 'ok')}`);
    });
  }

  contenido += tituloSeccion(`Movimientos (${movimientos.length})`);
  if (!movimientos.length) {
    contenido += vacio('Sin movimientos en el período.');
  } else {
    movimientos.forEach((m) => {
      const motivo = m.motivo ? ` | motivo: ${escapeHtml(m.motivo)}` : '';
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(m.nombre)}</strong> | ${badge(m.tipo, 'info')} | ${escapeHtml(m.origen)} → ${escapeHtml(m.destino)} | ${escapeHtml(m.fecha)}${motivo}`);
    });
  }

  contenido += tituloSeccion(`Cambios de vencimiento (DNI / Registro) (${cambios.length})`);
  if (!cambios.length) {
    contenido += vacio('Sin cambios de vencimiento en el período.');
  } else {
    cambios.forEach((c) => {
      const detalle = c.anterior
        ? `${escapeHtml(c.anterior)} → ${escapeHtml(c.nueva)}`
        : `se actualizó a ${escapeHtml(c.nueva)} (sin registro del valor anterior)`;
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(c.nombre)}</strong> | ${badge(c.tipo, 'alerta')} | ${detalle}`);
    });
  }

  contenido += tituloSeccion(`Vencimientos de choferes activos · Vencidos: ${vencidos.length} · Próximos a vencer (${DIAS_VENCER} días): ${proximos.length}`);
  if (!vencidos.length) {
    contenido += vacio('Vencidos: Ninguno.');
  } else {
    contenido += fila(`Vencidos: ${vencidos.length}`);
    vencidos.forEach((v) => {
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(v.nombre)}</strong> | ${badge(v.tipo, 'critico')} | ${escapeHtml(v.camion)} | vencido el ${escapeHtml(v.fecha)} (${badge(`${v.dias} días`, 'critico')})`);
    });
  }
  if (!proximos.length) {
    contenido += vacio(`Próximos a vencer (${DIAS_VENCER} días): Ninguno.`);
  } else {
    contenido += fila(`Próximos a vencer (${DIAS_VENCER} días): ${proximos.length}`);
    proximos.forEach((v) => {
      contenido += fila(`<strong style="color:#0f172a;">${escapeHtml(v.nombre)}</strong> | ${badge(v.tipo, 'alerta')} | ${escapeHtml(v.camion)} | vence el ${escapeHtml(v.fecha)} (${badge(`${v.dias} días`, 'alerta')})`);
    });
  }

  contenido += fila('Este resumen se envió manualmente desde el sistema de control de flota.');
  const html = renderEmailLayout({
    titulo: asunto,
    subtitulo: `Choferes y movimientos · ${periodo}`,
    badgesResumen: [
      { etiqueta: 'Altas', valor: altas.length, tono: 'ok' },
      { etiqueta: 'Movimientos', valor: movimientos.length, tono: 'info' },
      { etiqueta: 'Cambios', valor: cambios.length, tono: 'alerta' },
      { etiqueta: 'Vencidos', valor: vencidos.length, tono: 'critico' }
    ],
    contenidoHtml: contenido,
    tipoEnvio: 'manual'
  });
  return { asunto, texto: lineas.join('\n'), html };
}

function hayParaEnviar(novedades) {
  const vencimientos = novedades.vencimientos || {};
  return Boolean(
    (novedades.altas || []).length ||
    (novedades.movimientos || []).length ||
    (novedades.cambiosVencimiento || []).length ||
    (vencimientos.vencidos || []).length ||
    (vencimientos.proximos || []).length
  );
}

async function guardarEnvio(hasta, usuario, vencimientos) {
  const patch = {
    ultimoEnvio: hasta,
    actualizadoPor: String(usuario || '').slice(0, 120),
    ultimosVencimientos: vencimientos || {}
  };
  await db.collection('config').doc(CONFIG_ID).set(patch, { merge: true });
}

module.exports = {
  CONFIG_ID,
  DIAS_INICIALES,
  DIAS_VENCER,
  obtenerNovedades,
  armarCorreo,
  hayParaEnviar,
  guardarEnvio,
  fechaTexto
};
