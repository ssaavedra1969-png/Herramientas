'use strict';

const { makeReporter } = require('./helpers');
const { check, section, done } = makeReporter('email layout html');

const layout = require('../lib/email-layout');

async function main() {
  section('layout base');

  const base = layout.renderEmailLayout({
    titulo: 'Informe <flota>',
    subtitulo: 'Período 16/12/2026',
    badgesResumen: [
      { etiqueta: 'Crítico', valor: 2, tono: 'critico' },
      { etiqueta: 'OK', valor: 5, tono: 'ok' }
    ],
    contenidoHtml: '<p>Contenido</p>',
    notaPie: 'Nota de pie',
    tipoEnvio: 'automático'
  });

  check('doctype y fondo #f4f6f9', base.startsWith('<!doctype html>') && base.includes('background:#f4f6f9'));
  check('tarjeta de hasta 680px con borde', base.includes('max-width:680px') && base.includes('border:1px solid #e2e8f0'));
  check('encabezado corporativo oscuro', base.includes('background:#0f172a') && base.includes('GRUPO FALPAT SRL — CONTROL DE FLOTA'));
  check('título escapado', base.includes('Informe &lt;flota&gt;') && !base.includes('<flota>'));
  check('badges con semáforo', base.includes('#fee2e2') && base.includes('#991b1b') && base.includes('#dcfce7') && base.includes('#166534'));
  check('pie con tipo de envío y sistema', base.includes('Envío automático') && base.includes('Sistema de Control de Flota — Grupo Falpat SRL') && base.includes('Nota de pie'));
  check('sin scripts', !/<script/i.test(base));

  section('cuerpo a párrafos');

  const parrafos = layout.parrafos('Hola <b>\nMundo & Co');
  check('convierte cada línea en párrafo', (parrafos.match(/<p /g) || []).length === 2, parrafos);
  check('escapa HTML del cuerpo', parrafos.includes('Hola &lt;b&gt;') && parrafos.includes('Mundo &amp; Co'), parrafos);

  section('vencimientos');

  const vencimientos = layout.renderVencimientosEmail({
    asunto: 'Vencimientos 16/12/2026',
    cuerpo: 'Total 7\nDetalle del informe',
    stats: { total: 7, hoy: 2, flota: 54 },
    dias: 90,
    fecha: '2026-12-16',
    tipoEnvio: 'automático'
  });
  check('usa el asunto configurado como título', vencimientos.includes('Vencimientos 16/12/2026'));
  check('conserva las líneas del cuerpo', vencimientos.includes('Total 7') && vencimientos.includes('Detalle del informe'));
  check('destaca total y vencidos hoy', vencimientos.includes('Vencimientos detectados: <strong style="color:#991b1b;">7</strong>') && vencimientos.includes('Vencen hoy'));
  check('avisa que el PDF va adjunto', vencimientos.includes('El PDF detallado se encuentra adjunto a este correo.'));
  check('marca envío automático de los lunes', vencimientos.includes('Envío automático'));

  section('mailer con texto y HTML');

  const fetchOriginal = global.fetch;
  const keys = ['BREVO_API_KEY', 'INFORMES_EMAIL_FROM', 'INFORMES_EMAIL_TO'];
  const valores = keys.map((k) => process.env[k]);
  let payload = null;
  process.env.BREVO_API_KEY = 'test-key';
  process.env.INFORMES_EMAIL_FROM = 'informes@falpat.com.ar';
  delete process.env.INFORMES_EMAIL_TO;
  global.fetch = async (url, options) => {
    payload = JSON.parse(options.body);
    return { ok: true, text: async () => '' };
  };
  try {
    const { enviarInforme } = require('../lib/mailer');
    const resultado = await enviarInforme({
      pdf: Buffer.from('%PDF-1.4'),
      filename: 'VENCIMIENTOS_SEMANAL.pdf',
      asunto: 'Asunto',
      texto: 'Texto plano',
      html: '<p>HTML</p>',
      destinatarios: ['destino@falpat.com.ar']
    });
    check('mailer aceptado por Brevo', resultado.enviado === true && resultado.via === 'brevo', JSON.stringify(resultado));
    check('texto plano conservado', payload && payload.textContent === 'Texto plano', JSON.stringify(payload));
    check('HTML enviado junto al texto', payload && payload.htmlContent === '<p>HTML</p>', JSON.stringify(payload));
    check('adjunto conservado', payload && payload.attachment?.[0]?.name === 'VENCIMIENTOS_SEMANAL.pdf', JSON.stringify(payload?.attachment));
  } finally {
    global.fetch = fetchOriginal;
    keys.forEach((k, i) => {
      if (valores[i] === undefined) delete process.env[k];
      else process.env[k] = valores[i];
    });
  }

  done();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
