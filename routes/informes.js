/* API de Admin → Correos: configuración del informe de vencimientos y envío
   manual. Todo requiere sesión Admin (verifyToken + requireAdmin).

   - GET  /api/informes/config   → configuración efectiva (Firestore + defaults)
   - PUT  /api/informes/config   → guardar destinatarios / asunto / cuerpo / días / activo
   - POST /api/informes/enviar   → genera el PDF y lo envía ahora (ignora el toggle)
   - GET  /api/informes/vista-previa → texto del asunto y cuerpo ya renderizados
     (con datos reales) para revisar antes de enviar.
   - GET  /api/informes/flota/pendientes → novedades de flota (Firestore + PATENTE/)
     desde el último envío aceptado (o los últimos 7 días si es el primero).
   - POST /api/informes/flota/enviar → envía esas novedades y recién si el mail
     fue aceptado guarda la fecha de corte en config/informesNovedadesFlota. */
'use strict';

const express = require('express');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const {
  getInformeConfig,
  guardarInformeConfig,
  resolverEnvio,
  renderPlantilla,
  varsInforme
} = require('../lib/informe-config');
const { armarFilas, generarPDF } = require('../lib/informe-vencimientos');
const { enviarInforme } = require('../lib/mailer');
const { renderVencimientosEmail } = require('../lib/email-layout');
const {
  obtenerNovedades,
  armarCorreo,
  hayParaEnviar,
  guardarEnvio
} = require('../lib/informe-flota');
const {
  obtenerNovedades: obtenerNovedadesEmpleados,
  armarCorreo: armarCorreoEmpleados,
  hayParaEnviar: hayParaEnviarEmpleados,
  guardarEnvio: guardarEnvioEmpleados
} = require('../lib/informe-empleados');

const router = express.Router();

router.get('/config', verifyToken, requireAdmin, async (req, res) => {
  try {
    const cfg = await getInformeConfig();
    res.json({
      ok: true,
      config: cfg,
      servicioMail: {
        brevo: !!process.env.BREVO_API_KEY,
        smtp: !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
        remitente: process.env.INFORMES_EMAIL_FROM || process.env.SMTP_USER || 'grupo@falpat.com.ar'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/config', verifyToken, requireAdmin, async (req, res) => {
  try {
    const cfg = await guardarInformeConfig(req.body || {}, req.userData?.displayName || req.user?.email || '');
    res.json({ ok: true, config: cfg });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/vista-previa', verifyToken, requireAdmin, async (req, res) => {
  try {
    const cfg = await getInformeConfig();
    const dias = Math.max(1, parseInt(req.query.dias, 10) || cfg.dias);
    const asuntoBase = req.query.asunto == null ? cfg.asunto : String(req.query.asunto).slice(0, 200);
    const cuerpoBase = req.query.cuerpo == null ? cfg.cuerpo : String(req.query.cuerpo).slice(0, 5000);
    const { stats } = await armarFilas({ dias });
    const vars = varsInforme({ stats, dias });
    const asunto = renderPlantilla(asuntoBase, vars);
    const cuerpo = renderPlantilla(cuerpoBase, vars);
    const html = renderVencimientosEmail({
      asunto,
      cuerpo,
      stats,
      dias,
      fecha: vars.fecha,
      tipoEnvio: 'manual'
    });
    res.json({
      ok: true,
      stats,
      dias,
      vars,
      asunto,
      cuerpo,
      html
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/enviar', verifyToken, requireAdmin, async (req, res) => {
  try {
    const cfg = await getInformeConfig();

    let envio;
    try {
      envio = resolverEnvio(req.body, cfg);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    const { filas, stats } = await armarFilas({ dias: envio.dias });
    const pdf = generarPDF(filas, { dias: envio.dias, stats });
    const hoy = new Date().toISOString().slice(0, 10);
    const filename = `VENCIMIENTOS_SEMANAL_${hoy}.pdf`;

    const vars = varsInforme({ stats, dias: envio.dias, fecha: hoy });
    const asunto = renderPlantilla(envio.asunto, vars);
    const texto = renderPlantilla(envio.cuerpo, vars);
    const html = renderVencimientosEmail({
      asunto,
      cuerpo: texto,
      stats,
      dias: envio.dias,
      fecha: hoy,
      tipoEnvio: 'manual'
    });

    const mail = await enviarInforme({
      pdf,
      filename,
      asunto,
      texto,
      html,
      destinatarios: envio.destinatarios
    });
    if (!mail.enviado) {
      return res.status(400).json({ error: mail.motivo || 'No se pudo enviar el mail', stats, mail });
    }

    res.json({ ok: true, fecha: hoy, dias: envio.dias, stats, mail, asunto });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/flota/pendientes', verifyToken, requireAdmin, async (req, res) => {
  try {
    const novedades = await obtenerNovedades();
    const cfg = await getInformeConfig();
    const { asunto, texto, html } = armarCorreo(novedades);
    res.json({
      ok: true,
      primerEnvio: novedades.primerEnvio,
      desde: novedades.desde,
      hasta: novedades.hasta,
      destinatarios: cfg.destinatarios,
      vehiculos: novedades.vehiculos,
      documentos: novedades.documentos,
      pendientes: novedades.pendientes,
      asunto,
      texto,
      html
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/flota/enviar', verifyToken, requireAdmin, async (req, res) => {
  try {
    const novedades = await obtenerNovedades();
    if (!hayParaEnviar(novedades)) {
      return res.status(409).json({ error: 'No hay novedades ni documentación pendiente para enviar.' });
    }

    const cfg = await getInformeConfig();
    if (!cfg.destinatarios.length) {
      return res.status(400).json({ error: 'No hay destinatarios configurados en Admin → Correos.' });
    }

    const { asunto, texto, html } = armarCorreo(novedades);
    const mail = await enviarInforme({
      asunto,
      texto,
      html,
      destinatarios: cfg.destinatarios
    });
    if (!mail.enviado) {
      return res.status(400).json({ error: mail.motivo || 'No se pudo enviar el mail', mail });
    }

    try {
      await guardarEnvio(novedades.hasta, req.userData?.displayName || req.user?.email || '');
    } catch (error) {
      return res.status(500).json({
        error: `El correo fue aceptado por el servicio, pero no se pudo registrar el envío: ${error.message}. Si se reintenta, podrían repetirse estas novedades.`,
        mail
      });
    }

    res.json({
      ok: true,
      asunto,
      mail,
      totalVehiculos: novedades.vehiculos.length,
      totalDocumentos: novedades.documentos.length,
      hasta: novedades.hasta
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/empleados/pendientes', verifyToken, requireAdmin, async (req, res) => {
  try {
    const novedades = await obtenerNovedadesEmpleados();
    const cfg = await getInformeConfig();
    const { asunto, texto, html } = armarCorreoEmpleados(novedades);
    res.json({
      ok: true,
      primerEnvio: novedades.primerEnvio,
      desde: novedades.desde,
      hasta: novedades.hasta,
      destinatarios: cfg.destinatarios,
      altas: novedades.altas,
      movimientos: novedades.movimientos,
      cambiosVencimiento: novedades.cambiosVencimiento,
      vencimientos: novedades.vencimientos,
      asunto,
      texto,
      html
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/empleados/enviar', verifyToken, requireAdmin, async (req, res) => {
  try {
    const novedades = await obtenerNovedadesEmpleados();
    if (!hayParaEnviarEmpleados(novedades)) {
      return res.status(409).json({ error: 'No hay altas, movimientos ni cambios de vencimiento para enviar.' });
    }

    const cfg = await getInformeConfig();
    if (!cfg.destinatarios.length) {
      return res.status(400).json({ error: 'No hay destinatarios configurados en Admin → Correos.' });
    }

    const { asunto, texto, html } = armarCorreoEmpleados(novedades);
    const mail = await enviarInforme({
      asunto,
      texto,
      html,
      destinatarios: cfg.destinatarios
    });
    if (!mail.enviado) {
      return res.status(400).json({ error: mail.motivo || 'No se pudo enviar el mail', mail });
    }

    try {
      await guardarEnvioEmpleados(
        novedades.hasta,
        req.userData?.displayName || req.user?.email || '',
        novedades.vencimientosSnapshot
      );
    } catch (error) {
      return res.status(500).json({
        error: `El correo fue aceptado por el servicio, pero no se pudo registrar el envío: ${error.message}. Si se reintenta, podrían repetirse las novedades.`,
        mail
      });
    }

    res.json({
      ok: true,
      asunto,
      mail,
      totalAltas: novedades.altas.length,
      totalMovimientos: novedades.movimientos.length,
      totalCambios: novedades.cambiosVencimiento.length,
      hasta: novedades.hasta
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
