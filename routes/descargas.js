'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');
const { db } = require('../config/firebase');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const { esDeshabilitado } = require('../lib/utils');
const gh = require('../lib/github-docs');
const { obtenerEmpleados, obtenerDocumentoEmpleado } = require('../lib/empleados');

const router = express.Router();

const DOCS_DIR = path.join(process.cwd(), 'PATENTE');
const EXT_PRIORIDAD = ['pdf', 'jpg', 'jpeg', 'png'];

function safeName(s) {
  return String(s || '')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/g, '') || 'SIN_NOMBRE';
}

function extDe(nombre, mime) {
  const e = path.parse(String(nombre || '')).ext.toLowerCase();
  if (e) return e;
  const m = String(mime || '').toLowerCase();
  if (m.includes('png')) return '.png';
  if (m.includes('jpeg') || m.includes('jpg')) return '.jpg';
  return '.pdf';
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
  }
  return (~c) >>> 0;
}

function dosDateTime(date) {
  const d = date instanceof Date && !isNaN(date) ? date : new Date();
  const year = Math.max(1980, d.getFullYear());
  const dosTime = ((d.getHours() & 0x1f) << 11) | ((d.getMinutes() & 0x3f) << 5) | ((Math.floor(d.getSeconds() / 2)) & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | (((d.getMonth() + 1) & 0x0f) << 5) | (d.getDate() & 0x1f);
  return { dosTime, dosDate };
}

function makeZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  const now = dosDateTime(new Date());
  for (const f of files) {
    const nameBuf = Buffer.from(String(f.name), 'utf8');
    const data = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data || []);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(now.dosTime, 10);
    local.writeUInt16LE(now.dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(now.dosTime, 12);
    central.writeUInt16LE(now.dosDate, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);
    offset += local.length + nameBuf.length + data.length;
  }
  const centralBuf = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBuf, end]);
}

async function leerDesdeGitHub(patente, tipo) {
  const leido = await gh.leerArchivo(patente, tipo).catch(() => null);
  if (!leido) return null;
  if (leido.download_url) {
    const raw = await fetch(leido.download_url);
    if (!raw.ok) return null;
    return { buffer: Buffer.from(await raw.arrayBuffer()), nombre: leido.nombre || `${tipo}.pdf` };
  }
  if (leido.content && leido.content.length > 0) {
    const buffer = leido.encoding === 'base64'
      ? Buffer.from(String(leido.content).replace(/\s/g, ''), 'base64')
      : Buffer.from(leido.content, 'utf8');
    return { buffer, nombre: leido.nombre || `${tipo}.pdf` };
  }
  return null;
}

function leerDesdeCarpeta(patente, tipo) {
  const carpeta = path.join(DOCS_DIR, String(patente || '').toUpperCase());
  if (!fs.existsSync(carpeta)) return null;
  const archivos = fs.readdirSync(carpeta);
  const candidatos = archivos.filter(n => gh.esDeTipo(n, tipo));
  if (!candidatos.length) return null;
  candidatos.sort((a, b) => {
    const ea = EXT_PRIORIDAD.indexOf(path.parse(a).ext.toLowerCase().replace('.', ''));
    const eb = EXT_PRIORIDAD.indexOf(path.parse(b).ext.toLowerCase().replace('.', ''));
    return (ea === -1 ? 99 : ea) - (eb === -1 ? 99 : eb) || a.length - b.length;
  });
  const nombre = candidatos[0];
  return { buffer: fs.readFileSync(path.join(carpeta, nombre)), nombre };
}

async function leerDesdeAdjunto(vehicleId, tipo) {
  const ref = db.collection('vehicles').doc(vehicleId).collection('docsadjuntos').doc(tipo);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const d = snap.data() || {};
  if (!d.bytes) return null;
  const buffer = Buffer.isBuffer(d.bytes) ? d.bytes : Buffer.from(d.bytes);
  return { buffer, nombre: d.nombre || `${tipo}.pdf`, mime: d.mime || '' };
}

async function leerDocVehiculo(vehicle, tipo) {
  const patente = String(vehicle.patente || '').toUpperCase();
  const local = leerDesdeCarpeta(patente, tipo);
  if (local) return local;
  const remoto = await leerDesdeGitHub(patente, tipo).catch(() => null);
  if (remoto) return remoto;
  const adj = await leerDesdeAdjunto(vehicle.id, tipo).catch(() => null);
  if (adj) return adj;
  return null;
}

async function manifestChoferes() {
  const empleados = await obtenerEmpleados(db);
  const items = [];
  for (const emp of empleados) {
    if (emp.activo === false) continue;
    const nombre = safeName(emp.nombre);
    for (const tipo of ['dni', 'registro']) {
      const meta = (emp.documentos || {})[tipo] || {};
      if (emp.id) {
        if (meta.presente === false && !emp.patenteActual) continue;
        items.push({ name: `${nombre} - ${tipo.toUpperCase()}.pdf`, url: `/api/empleados/${emp.id}/documentos/${tipo}` });
      } else if (emp.patenteActual) {
        const vehiculoId = (emp.patentes && emp.patentes.find(p => p.patente === emp.patenteActual) || {}).vehiculoId || '';
        if (vehiculoId) items.push({ name: `${nombre} - ${tipo.toUpperCase()}.pdf`, url: `/api/vehicles/${vehiculoId}/documentos/adjunto/${tipo}` });
      }
    }
  }
  return { items, nombre: `documentos-choferes-${new Date().toISOString().slice(0,10)}.zip` };
}

async function manifestCamiones() {
  const snap = await db.collection('vehicles').get();
  const vehiculos = snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(v => v.estadoGeneral !== 'Baja' && !esDeshabilitado(v) && String(v.patente || '').trim())
    .sort((a, b) => String(a.patente || '').localeCompare(String(b.patente || ''), 'es', { numeric: true }));
  const tipos = [
    { key: 'vtv', label: 'VTV' },
    { key: 'seguro', label: 'SEGURO' },
    { key: 'titulo', label: 'TITULO' },
    { key: 'cedula', label: 'CEDULA' }
  ];
  const items = [];
  for (const v of vehiculos) {
    const patente = safeName(String(v.patente || '').toUpperCase());
    for (const t of tipos) {
      items.push({ name: `${patente} - ${t.label}.pdf`, url: `/api/vehicles/${v.id}/documentos/adjunto/${t.key}` });
    }
  }
  return { items, nombre: `documentos-camiones-${new Date().toISOString().slice(0,10)}.zip` };
}

async function zipChoferes() {
  const empleados = await obtenerEmpleados(db);
  const files = [];
  const faltantes = [];
  for (const emp of empleados) {
    if (emp.activo === false) continue;
    const nombre = safeName(emp.nombre);
    for (const tipo of ['dni', 'registro']) {
      const meta = (emp.documentos || {})[tipo] || {};
      let doc = null;
      if (emp.id) {
        doc = await obtenerDocumentoEmpleado(db, emp.id, tipo).catch(() => null);
        if (doc) doc = { buffer: doc.buffer, nombre: doc.nombre, mime: doc.mime };
      }
      if (!doc && emp.patenteActual) {
        const vehiculoId = (emp.patentes && emp.patentes.find(p => p.patente === emp.patenteActual) || {}).vehiculoId || '';
        doc = await leerDocVehiculo({ id: vehiculoId, patente: emp.patenteActual }, tipo);
      }
      if (!doc) { if (meta.presente !== false || emp.patenteActual || emp.id) faltantes.push(`${nombre} - ${tipo.toUpperCase()}`); continue; }
      const ext = extDe(doc.nombre, doc.mime);
      files.push({ name: `${nombre} - ${tipo.toUpperCase()}${ext}`, data: doc.buffer });
    }
  }
  return { files, faltantes, nombre: `documentos-choferes-${new Date().toISOString().slice(0,10)}.zip` };
}

async function zipCamiones() {
  const snap = await db.collection('vehicles').get();
  const vehiculos = snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(v => v.estadoGeneral !== 'Baja' && !esDeshabilitado(v) && String(v.patente || '').trim())
    .sort((a, b) => String(a.patente || '').localeCompare(String(b.patente || ''), 'es', { numeric: true }));
  const tipos = [
    { key: 'vtv', label: 'VTV' },
    { key: 'seguro', label: 'SEGURO' },
    { key: 'titulo', label: 'TITULO' },
    { key: 'cedula', label: 'CEDULA' }
  ];
  const files = [];
  const faltantes = [];
  for (const v of vehiculos) {
    const patente = safeName(String(v.patente || '').toUpperCase());
    for (const t of tipos) {
      const doc = await leerDocVehiculo(v, t.key);
      if (!doc) { faltantes.push(`${patente} - ${t.label}`); continue; }
      const ext = extDe(doc.nombre, doc.mime);
      files.push({ name: `${patente} - ${t.label}${ext}`, data: doc.buffer });
    }
  }
  return { files, faltantes, nombre: `documentos-camiones-${new Date().toISOString().slice(0,10)}.zip` };
}

router.get('/masiva', verifyToken, requireAdmin, async (req, res) => {
  try {
    const tipo = String(req.query.tipo || '').toLowerCase();
    const formato = String(req.query.formato || '').toLowerCase();
    if (!['choferes', 'camiones'].includes(tipo)) {
      return res.status(400).json({ error: 'Tipo inv?lido. Us? choferes o camiones.' });
    }

    if (formato === 'manifest') {
      const resultado = tipo === 'choferes' ? await manifestChoferes() : await manifestCamiones();
      if (!resultado.items.length) {
        return res.status(404).json({ error: 'No se encontraron documentos para descargar.', faltantes: [] });
      }
      return res.json({ ok: true, nombre: resultado.nombre, items: resultado.items });
    }

    const resultado = tipo === 'choferes' ? await zipChoferes() : await zipCamiones();
    if (!resultado.files.length) {
      return res.status(404).json({ error: 'No se encontraron documentos para descargar.', faltantes: resultado.faltantes });
    }
    const zip = makeZip(resultado.files);
    res.set('Content-Type', 'application/zip');
    res.set('Content-Disposition', `attachment; filename="${resultado.nombre}"`);
    res.set('X-Descarga-Archivos', String(resultado.files.length));
    res.set('X-Descarga-Faltantes', String(resultado.faltantes.length));
    res.send(zip);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
