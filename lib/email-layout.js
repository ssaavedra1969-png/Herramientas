'use strict';

const MARCA = 'GRUPO FALPAT SRL — CONTROL DE FLOTA';
const SISTEMA = 'Sistema de Control de Flota — Grupo Falpat SRL';

const TONOS = {
  critico: { fondo: '#fee2e2', texto: '#991b1b', borde: '#fecaca' },
  alerta: { fondo: '#fef3c7', texto: '#92400e', borde: '#fde68a' },
  ok: { fondo: '#dcfce7', texto: '#166534', borde: '#bbf7d0' },
  info: { fondo: '#e0f2fe', texto: '#075985', borde: '#bae6fd' },
  neutro: { fondo: '#f1f5f9', texto: '#334155', borde: '#e2e8f0' }
};

function escapeHtml(valor) {
  return String(valor == null ? '' : valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parrafos(texto) {
  return String(texto || '')
    .split(/\n+/)
    .map((linea) => linea.trim())
    .filter(Boolean)
    .map((linea) => `<p style="margin:0 0 12px;font-size:14px;line-height:21px;color:#334155;">${escapeHtml(linea)}</p>`)
    .join('');
}

function badge(texto, tono = 'neutro') {
  const c = TONOS[tono] || TONOS.neutro;
  return `<span style="display:inline-block;padding:2px 8px;border-radius:4px;background:${c.fondo};border:1px solid ${c.borde};color:${c.texto};font-size:12px;line-height:18px;font-weight:bold;white-space:nowrap;">${escapeHtml(texto)}</span>`;
}

function dato(texto) {
  return `<span style="display:inline-block;padding:1px 6px;border-radius:4px;background:#f1f5f9;border:1px solid #e2e8f0;color:#334155;font-size:12px;line-height:18px;">${escapeHtml(texto)}</span>`;
}

function tituloSeccion(texto) {
  return `<h2 style="margin:24px 0 10px;padding:0 0 6px;border-bottom:1px solid #e2e8f0;font-size:14px;line-height:20px;letter-spacing:0.06em;text-transform:uppercase;color:#0f172a;">${escapeHtml(texto)}</h2>`;
}

function fila(texto) {
  return `<p style="margin:0 0 9px;font-size:13px;line-height:20px;color:#334155;">${texto}</p>`;
}

function vacio(texto) {
  return `<p style="margin:0 0 9px;font-size:13px;line-height:20px;color:#64748b;font-style:italic;">${escapeHtml(texto)}</p>`;
}

function nota(texto, tono = 'info') {
  const c = TONOS[tono] || TONOS.info;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 4px;"><tr><td style="padding:12px 14px;background:${c.fondo};border-left:3px solid ${c.texto};border-radius:4px;color:${c.texto};font-size:13px;line-height:20px;font-weight:bold;">${escapeHtml(texto)}</td></tr></table>`;
}

function barraResumen(items) {
  const lista = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!lista.length) return '';
  const ancho = Math.floor(100 / lista.length);
  const celdas = lista.map((item) => {
    const c = TONOS[item.tono] || TONOS.neutro;
    const valor = escapeHtml(item.valor == null ? '0' : item.valor);
    const etiqueta = escapeHtml(item.etiqueta || '');
    return `<td width="${ancho}%" valign="top" style="padding:4px;background:#ffffff;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.fondo};border:1px solid ${c.borde};border-radius:6px;"><tr><td style="padding:10px 8px;text-align:center;font-family:Arial,Helvetica,sans-serif;"><div style="font-size:20px;line-height:24px;font-weight:bold;color:${c.texto};">${valor}</div><div style="margin-top:2px;font-size:10px;line-height:14px;text-transform:uppercase;letter-spacing:0.04em;color:${c.texto};">${etiqueta}</div></td></tr></table></td>`;
  }).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0;padding:0;background:#f8fafc;"><tr>${celdas}</tr></table>`;
}

function renderEmailLayout({ titulo, subtitulo, badgesResumen = [], contenidoHtml = '', notaPie = '', tipoEnvio = 'manual' } = {}) {
  const tipo = escapeHtml(tipoEnvio || 'manual');
  const tituloLimpio = escapeHtml(titulo || 'Informe de flota');
  const subtituloLimpio = escapeHtml(subtitulo || '');
  const pie = notaPie ? `${escapeHtml(notaPie)}<br>` : '';
  return '<!doctype html>\n' +
    '<html lang="es">\n' +
    '<head>\n' +
    '<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    `<title>${tituloLimpio}</title>\n` +
    '</head>\n' +
    '<body style="margin:0;padding:0;background:#f4f6f9;">\n' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f4f6f9;">\n' +
    '<tr><td align="center" style="padding:24px 12px;">\n' +
    '<table role="presentation" width="680" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:680px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;font-family:Arial,Helvetica,sans-serif;">\n' +
    '<tr><td style="padding:24px 24px 20px;background:#0f172a;border-radius:8px 8px 0 0;">\n' +
    `<div style="margin-bottom:8px;font-size:10px;line-height:14px;letter-spacing:0.12em;text-transform:uppercase;color:#94a3b8;">${escapeHtml(MARCA)}</div>\n` +
    `<div style="font-size:22px;line-height:28px;font-weight:bold;color:#ffffff;">${tituloLimpio}</div>\n` +
    (subtituloLimpio ? `<div style="margin-top:6px;font-size:13px;line-height:19px;color:#cbd5e1;">${subtituloLimpio}</div>\n` : '') +
    '</td></tr>\n' +
    (barraResumen(badgesResumen) ? `<tr><td style="padding:0;">${barraResumen(badgesResumen)}</td></tr>\n` : '') +
    '<tr><td style="padding:8px 24px 24px;">' + String(contenidoHtml || '') + '</td></tr>\n' +
    '<tr><td style="padding:18px 24px 22px;border-top:1px solid #e2e8f0;background:#f8fafc;border-radius:0 0 8px 8px;font-size:11px;line-height:17px;color:#64748b;">\n' +
    pie +
    `Envío ${tipo} · ${escapeHtml(SISTEMA)}\n` +
    '</td></tr>\n' +
    '</table>\n' +
    '</td></tr>\n' +
    '</table>\n' +
    '</body>\n' +
    '</html>';
}

function renderVencimientosEmail({ asunto, cuerpo, stats = {}, dias, fecha, tipoEnvio = 'manual' } = {}) {
  const total = Number(stats.total || 0);
  const hoy = Number(stats.hoy || 0);
  const flota = Number(stats.flota || 0);
  const resumen = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 12px;"><tr><td style="padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:13px;line-height:20px;color:#334155;">Vencimientos detectados: <strong style="color:#991b1b;">${total}</strong>${hoy ? ` · Vencen hoy: <strong style="color:#991b1b;">${hoy}</strong>` : ''} · Flota habilitada: <strong style="color:#0f172a;">${flota}</strong></td></tr></table>`;
  const contenido = parrafos(cuerpo) + resumen + nota('El PDF detallado se encuentra adjunto a este correo.', 'info');
  return renderEmailLayout({
    titulo: asunto || 'Informe de vencimientos',
    subtitulo: `Ventana de ${escapeHtml(dias)} días · Fecha ${escapeHtml(fecha)}`,
    badgesResumen: [
      { etiqueta: 'Vencimientos', valor: total, tono: 'alerta' },
      { etiqueta: 'Vencen hoy', valor: hoy, tono: 'critico' },
      { etiqueta: 'Flota', valor: flota, tono: 'info' }
    ],
    contenidoHtml: contenido,
    tipoEnvio
  });
}

module.exports = {
  MARCA,
  SISTEMA,
  TONOS,
  escapeHtml,
  parrafos,
  badge,
  dato,
  tituloSeccion,
  fila,
  vacio,
  nota,
  renderEmailLayout,
  renderVencimientosEmail
};
