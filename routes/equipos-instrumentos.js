'use strict';

const express = require('express');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const { db } = require('../config/firebase');
const ei = require('../lib/equipos-instrumentos');

const router = express.Router();

function firmar(req) {
  return {
    nombre: req.userData?.displayName || req.user?.email || req.body?.actualizadoPor || 'sistema',
    responsable: req.userData?.responsable || '',
    role: req.userData?.role || 'Usuario'
  };
}

function puedeCatalogo(firma) {
  return firma.role === 'Admin' || ['Laboratorio', 'Jefe de planta', 'Asesor técnico'].includes(firma.responsable);
}

function puedeLiberar(firma) {
  return firma.role === 'Admin' || firma.responsable === 'Laboratorio';
}

function responderError(res, error) {
  if (error.code === 'VALIDACION') return res.status(400).json({ error: error.message });
  if (error.code === 'CONFLICTO') return res.status(409).json({ error: error.message });
  if (error.code === 'NO_ENCONTRADO') return res.status(404).json({ error: error.message });
  return res.status(500).json({ error: error.message });
}

router.get('/catalogos', verifyToken, (req, res) => {
  res.json({ ok: true, catalogos: ei.catalogos() });
});

router.get('/equipos', verifyToken, async (req, res) => {
  try {
    res.json({ ok: true, equipos: await ei.listarEquipos(db) });
  } catch (error) {
    responderError(res, error);
  }
});

router.get('/equipos/:id', verifyToken, async (req, res) => {
  try {
    const ref = db.collection(ei.COL_EQUIPOS).doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Equipo no encontrado' });
    const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
    res.json({ ok: true, equipo: Object.assign({ id: snap.id, auditoria: aud.docs.map((a) => a.data()) }, snap.data()) });
  } catch (error) {
    responderError(res, error);
  }
});

router.post('/equipos', verifyToken, async (req, res) => {
  const f = firmar(req);
  if (!puedeCatalogo(f)) return res.status(403).json({ error: 'Solo Laboratorio, Jefe de planta, Asesor técnico o Admin pueden dar de alta equipos' });
  try {
    res.status(201).json({ ok: true, equipo: await ei.crearEquipo(db, req.body || {}, f) });
  } catch (error) {
    responderError(res, error);
  }
});

router.put('/equipos/:id', verifyToken, async (req, res) => {
  const f = firmar(req);
  if (!puedeCatalogo(f)) return res.status(403).json({ error: 'No tenés permiso para modificar el catálogo de equipos' });
  try {
    res.json({ ok: true, equipo: await ei.actualizarEquipo(db, req.params.id, req.body || {}, f) });
  } catch (error) {
    responderError(res, error);
  }
});

router.post('/equipos/import', verifyToken, requireAdmin, async (req, res) => {
  try {
    const lista = Array.isArray(req.body) ? req.body : (req.body && req.body.equipos);
    res.json({ ok: true, resultado: await ei.importarEquipos(db, lista, firmar(req)) });
  } catch (error) {
    responderError(res, error);
  }
});

router.post('/equipos/import/fo', verifyToken, requireAdmin, async (req, res) => {
  try {
    const filas = Array.isArray(req.body) ? req.body : (req.body && (req.body.filas || req.body.rows));
    res.json({ ok: true, resultado: await ei.importarFoFilas(db, filas, firmar(req)) });
  } catch (error) {
    responderError(res, error);
  }
});

router.get('/registros', verifyToken, async (req, res) => {
  try {
    res.json({ ok: true, registros: await ei.listarRegistros(db) });
  } catch (error) {
    responderError(res, error);
  }
});

router.get('/registros/:id', verifyToken, async (req, res) => {
  try {
    const ref = db.collection(ei.COL_REGISTROS).doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Registro no encontrado' });
    const aud = await ref.collection('auditoria').orderBy('en', 'asc').get();
    res.json({ ok: true, registro: Object.assign({ id: snap.id, auditoria: aud.docs.map((a) => a.data()) }, snap.data()) });
  } catch (error) {
    responderError(res, error);
  }
});

router.post('/registros', verifyToken, async (req, res) => {
  try {
    res.status(201).json({ ok: true, registro: await ei.crearRegistro(db, req.body || {}, firmar(req)) });
  } catch (error) {
    responderError(res, error);
  }
});

router.post('/registros/:id/liberar', verifyToken, async (req, res) => {
  const f = firmar(req);
  if (!puedeLiberar(f)) return res.status(403).json({ error: 'Solo el responsable de Laboratorio o Admin puede liberar un equipo' });
  try {
    res.json({ ok: true, registro: await ei.liberarRegistro(db, req.params.id, req.body || {}, f) });
  } catch (error) {
    responderError(res, error);
  }
});

router.put('/registros/:id', verifyToken, async (req, res) => {
  try {
    res.json({ ok: true, registro: await ei.actualizarRegistro(db, req.params.id, req.body || {}, firmar(req)) });
  } catch (error) {
    responderError(res, error);
  }
});

module.exports = router;
