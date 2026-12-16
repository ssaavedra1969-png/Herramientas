let informesCfg = { destinatarios: [], asunto: '', cuerpo: '', dias: 90, activo: true };
let novedadesFlota = null;
let novedadesEmpleados = null;

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  bindEventos();
  actualizarBotonPrincipal();
  cargarConfig();
});

function initMobileMenu() {
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.remove('hidden');
  });
  document.getElementById('mobile-menu-backdrop')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
}

function bindEventos() {
  document.getElementById('btn-agregar')?.addEventListener('click', agregarDestinatario);
  document.getElementById('nuevo-email')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); agregarDestinatario(); }
  });
  document.getElementById('btn-guardar')?.addEventListener('click', guardar);
  document.getElementById('btn-enviar')?.addEventListener('click', enviar);
  document.getElementById('btn-pdf')?.addEventListener('click', descargarPDF);
  document.getElementById('btn-vista')?.addEventListener('click', vistaPrevia);
  document.getElementById('btn-flota-previa')?.addEventListener('click', revisarNovedadesFlota);
  document.getElementById('btn-flota-enviar')?.addEventListener('click', enviarNovedadesFlota);
  document.getElementById('btn-empleados-previa')?.addEventListener('click', revisarMovimientos);
  document.getElementById('btn-empleados-enviar')?.addEventListener('click', enviarMovimientos);
  document.getElementById('activo')?.addEventListener('change', actualizarBadgeActivo);
  document.getElementById('variables')?.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-var]');
    if (boton) insertarVariable(boton.dataset.var);
  });

  if (window.__DEV_READ_ONLY) {
    ['btn-guardar', 'btn-enviar', 'btn-agregar', 'btn-flota-enviar', 'btn-empleados-enviar'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.disabled = true;
    });
  }
}

function actualizarBotonPrincipal() {
  const el = document.getElementById('btn-enviar-fecha');
  if (!el) return;
  el.textContent = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(new Date());
}

function actualizarBadgeActivo() {
  const badge = document.getElementById('activo-badge');
  if (!badge) return;
  const activo = !!document.getElementById('activo')?.checked;
  badge.textContent = activo ? 'Activo' : 'Apagado';
  badge.className = 'informes-badge ' + (activo ? 'informes-badge-on' : 'informes-badge-off');
}

function insertarVariable(clave) {
  const campo = document.getElementById('cuerpo');
  if (!campo || !clave) return;
  const token = `{{${clave}}}`;
  const inicio = campo.selectionStart == null ? campo.value.length : campo.selectionStart;
  const fin = campo.selectionEnd == null ? inicio : campo.selectionEnd;
  campo.setRangeText(token, inicio, fin, 'end');
  campo.focus();
}

function estado(msg, error) {
  const el = document.getElementById('estado');
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'mt-4 min-h-[20px] border-l-2 pl-3 text-sm ' +
    (error ? 'border-red-400/60 text-red-300' : 'border-transparent text-[#8b9bb4]');
}

function emailValido(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());
}

function renderDestinatarios() {
  const cont = document.getElementById('destinatarios');
  if (!cont) return;
  if (!informesCfg.destinatarios.length) {
    cont.innerHTML = '<span class="text-sm text-[#4a5568]">Sin destinatarios. Agregá al menos uno.</span>';
    return;
  }
  cont.innerHTML = informesCfg.destinatarios.map((email, i) => `
    <span class="informes-chip inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm">
      <svg class="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1"/></svg>
      ${email}
      <button type="button" onclick="quitarDestinatario(${i})" class="text-[#8b9bb4] hover:text-red-400" title="Quitar" ${window.__DEV_READ_ONLY ? 'disabled' : ''}>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </button>
    </span>`).join('');
}

function quitarDestinatario(i) {
  informesCfg.destinatarios.splice(i, 1);
  renderDestinatarios();
}

function agregarDestinatario() {
  const input = document.getElementById('nuevo-email');
  const email = String(input?.value || '').trim();
  if (!emailValido(email)) {
    showToast('Email inválido', 'error');
    return;
  }
  const existe = informesCfg.destinatarios.some((e) => e.toLowerCase() === email.toLowerCase());
  if (existe) {
    showToast('Ese email ya está en la lista', 'error');
    return;
  }
  if (informesCfg.destinatarios.length >= 20) {
    showToast('Máximo 20 destinatarios', 'error');
    return;
  }
  informesCfg.destinatarios.push(email);
  input.value = '';
  renderDestinatarios();
}

function leerFormulario() {
  return {
    destinatarios: informesCfg.destinatarios.slice(),
    asunto: document.getElementById('asunto')?.value || '',
    cuerpo: document.getElementById('cuerpo')?.value || '',
    dias: parseInt(document.getElementById('dias')?.value, 10) || 90,
    activo: !!document.getElementById('activo')?.checked
  };
}

function pintarFormulario(cfg) {
  document.getElementById('asunto').value = cfg.asunto || '';
  document.getElementById('cuerpo').value = cfg.cuerpo || '';
  document.getElementById('dias').value = cfg.dias || 90;
  document.getElementById('activo').checked = cfg.activo !== false;
  actualizarBadgeActivo();
  renderDestinatarios();
}

async function cargarConfig() {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/config', { headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo cargar la configuración');
    informesCfg = data.config;
    pintarFormulario(informesCfg);

    const aviso = document.getElementById('aviso-mail');
    if (aviso) {
      const sm = data.servicioMail || {};
      if (!sm.brevo && !sm.smtp) {
        aviso.classList.remove('hidden');
      } else {
        aviso.classList.add('hidden');
      }
      const rem = document.getElementById('remitente-info');
      if (rem && sm.remitente) rem.textContent = sm.remitente;
    }
    estado('');
  } catch (e) {
    estado('Error al cargar: ' + e.message, true);
  }
}

async function guardar() {
  const payload = leerFormulario();
  if (!payload.destinatarios.length) {
    showToast('Agregá al menos un destinatario', 'error');
    return;
  }
  const btn = document.getElementById('btn-guardar');
  btn.disabled = true;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/config', {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error al guardar');
    informesCfg = data.config;
    pintarFormulario(informesCfg);
    showToast('Configuración guardada');
    estado('Guardado ' + new Date().toLocaleString('es-AR'));
  } catch (e) {
    showToast('Error al guardar: ' + e.message, 'error');
    estado('Error al guardar: ' + e.message, true);
  } finally {
    btn.disabled = !!window.__DEV_READ_ONLY;
  }
}

async function enviar() {
  const payload = leerFormulario();
  if (!payload.destinatarios.length) {
    showToast('Agregá al menos un destinatario', 'error');
    return;
  }
  const confirm = await Swal.fire({
    title: '¿Enviar el informe ahora?',
    html: `<div class="text-left text-sm">Se enviará a:<br><b>${payload.destinatarios.join('<br>')}</b><br><br>Ventana: ${payload.dias} días</div>`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Enviar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#2563EB',
    cancelButtonColor: '#6B7280'
  });
  if (!confirm.isConfirmed) return;

  const btn = document.getElementById('btn-enviar');
  btn.disabled = true;
  estado('Generando y enviando...');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/enviar', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error al enviar');
    estado(`Enviado por ${data.mail.via} a ${data.mail.destinatarios.join(', ')} — ${data.stats.total} vencimientos`);
    showToast('Informe enviado');
  } catch (e) {
    estado('Error al enviar: ' + e.message, true);
    showToast('Error al enviar: ' + e.message, 'error');
  } finally {
    btn.disabled = !!window.__DEV_READ_ONLY;
  }
}

function estadoFlota(msg, error) {
  const el = document.getElementById('estado-flota');
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'mt-3 text-sm ' + (error ? 'text-red-400' : 'text-[#8b9bb4]');
}

function textoNovedadesFlota(data) {
  const destinatarios = (data.destinatarios || []).join(', ') || 'ninguno';
  return `${data.texto || ''}\n\nDestinatarios: ${destinatarios}`;
}

function vistaCorreo(html, texto) {
  if (!html) return `<pre class="informes-preview whitespace-pre-wrap font-sans text-xs">${escapeHtml(texto || '')}</pre>`;
  return `<div class="informes-email-frame-wrap"><iframe class="informes-email-frame" title="Vista previa del correo" sandbox="" srcdoc="${escapeHtml(html)}"></iframe></div>`;
}

async function revisarNovedadesFlota() {
  const btn = document.getElementById('btn-flota-previa');
  const enviarBtn = document.getElementById('btn-flota-enviar');
  const resumen = document.getElementById('resumen-flota');
  if (btn) btn.disabled = true;
  if (enviarBtn) enviarBtn.disabled = true;
  estadoFlota('Consultando cambios de vehículos y documentación...');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/flota/pendientes', { headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudieron consultar las novedades');
    novedadesFlota = data;
    if (resumen) {
      resumen.innerHTML = vistaCorreo(data.html, textoNovedadesFlota(data));
      resumen.classList.remove('hidden');
    }
    const total = data.vehiculos.length + data.documentos.length;
    const pendientes = (data.pendientes || []).length;
    const partes = [];
    if (total) partes.push(`${total} novedad(es) pendiente(s) de envío`);
    if (pendientes) partes.push(`${pendientes} vehículo(s) con documentación pendiente`);
    estadoFlota(partes.length ? `${partes.join(' · ')}.` : 'No hay novedades pendientes.');
    if (enviarBtn) enviarBtn.disabled = (!total && !pendientes) || !!window.__DEV_READ_ONLY;
  } catch (e) {
    novedadesFlota = null;
    if (resumen) resumen.classList.add('hidden');
    estadoFlota('Error al consultar novedades: ' + e.message, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function enviarNovedadesFlota() {
  if (!novedadesFlota) {
    await revisarNovedadesFlota();
    if (!novedadesFlota) return;
  }
  const total = novedadesFlota.vehiculos.length + novedadesFlota.documentos.length;
  const pendientes = (novedadesFlota.pendientes || []).length;
  if (!total && !pendientes) return;

  const confirm = await Swal.fire({
    title: '¿Enviar las novedades de flota?',
    html: `<div class="text-left text-sm">${vistaCorreo(novedadesFlota.html, textoNovedadesFlota(novedadesFlota))}</div>`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Enviar novedades',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#2563EB',
    cancelButtonColor: '#6B7280'
  });
  if (!confirm.isConfirmed) return;

  const btn = document.getElementById('btn-flota-enviar');
  const previaBtn = document.getElementById('btn-flota-previa');
  if (btn) btn.disabled = true;
  if (previaBtn) previaBtn.disabled = true;
  estadoFlota('Enviando resumen...');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/flota/enviar', { method: 'POST', headers, body: '{}' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo enviar el resumen');
    const okMsg = `Enviado por ${data.mail.via} a ${data.mail.destinatarios.join(', ')}.`;
    showToast('Novedades de flota enviadas');
    novedadesFlota = null;
    await revisarNovedadesFlota();
    // revisarNovedadesFlota() pisa #estado-flota con "No hay novedades"; después
    // del envío lo que importa es confirmar a quién se mandó.
    estadoFlota(okMsg);
  } catch (e) {
    estadoFlota('Error al enviar novedades: ' + e.message, true);
    showToast('Error al enviar novedades: ' + e.message, 'error');
    if (btn) btn.disabled = !!window.__DEV_READ_ONLY;
  } finally {
    if (previaBtn) previaBtn.disabled = false;
  }
}

function estadoEmpleados(msg, error) {
  const el = document.getElementById('estado-empleados');
  if (!el) return;
  el.textContent = msg || '';
  el.className = 'mt-3 min-h-[20px] border-l-2 pl-3 text-sm ' +
    (error ? 'border-red-400/60 text-red-300' : 'border-transparent text-[#8b9bb4]');
}

function textoMovimientos(data) {
  return data.texto || '';
}

async function revisarMovimientos() {
  const btn = document.getElementById('btn-empleados-previa');
  const enviarBtn = document.getElementById('btn-empleados-enviar');
  const resumen = document.getElementById('resumen-empleados');
  if (btn) btn.disabled = true;
  if (enviarBtn) enviarBtn.disabled = true;
  estadoEmpleados('Consultando altas, movimientos y vencimientos de choferes...');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/empleados/pendientes', { headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudieron consultar los movimientos');
    novedadesEmpleados = data;
    if (resumen) {
      resumen.innerHTML = vistaCorreo(data.html, textoMovimientos(data));
      resumen.classList.remove('hidden');
    }
    const altas = (data.altas || []).length;
    const movimientos = (data.movimientos || []).length;
    const cambios = (data.cambiosVencimiento || []).length;
    const vencidos = (data.vencimientos?.vencidos || []).length;
    const proximos = (data.vencimientos?.proximos || []).length;
    const partes = [];
    if (altas) partes.push(`${altas} alta(s)`);
    if (movimientos) partes.push(`${movimientos} movimiento(s)`);
    if (cambios) partes.push(`${cambios} cambio(s) de vencimiento`);
    if (vencidos) partes.push(`${vencidos} vencido(s)`);
    if (proximos) partes.push(`${proximos} próximo(s) a vencer`);
    estadoEmpleados(partes.length ? `${partes.join(' · ')}.` : 'No hay novedades de choferes en el período.');
    if (enviarBtn) enviarBtn.disabled = (!altas && !movimientos && !cambios && !vencidos && !proximos) || !!window.__DEV_READ_ONLY;
  } catch (e) {
    novedadesEmpleados = null;
    if (resumen) resumen.classList.add('hidden');
    estadoEmpleados('Error al consultar movimientos: ' + e.message, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function enviarMovimientos() {
  if (!novedadesEmpleados) {
    await revisarMovimientos();
    if (!novedadesEmpleados) return;
  }
  const altas = (novedadesEmpleados.altas || []).length;
  const movimientos = (novedadesEmpleados.movimientos || []).length;
  const cambios = (novedadesEmpleados.cambiosVencimiento || []).length;
  const vencidos = (novedadesEmpleados.vencimientos?.vencidos || []).length;
  const proximos = (novedadesEmpleados.vencimientos?.proximos || []).length;
  if (!altas && !movimientos && !cambios && !vencidos && !proximos) return;

  const confirm = await Swal.fire({
    title: '¿Enviar los movimientos de choferes?',
    html: `<div class="text-left text-sm">${vistaCorreo(novedadesEmpleados.html, textoMovimientos(novedadesEmpleados))}</div>`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Enviar movimientos',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#7c3aed',
    cancelButtonColor: '#6B7280'
  });
  if (!confirm.isConfirmed) return;

  const btn = document.getElementById('btn-empleados-enviar');
  const previaBtn = document.getElementById('btn-empleados-previa');
  if (btn) btn.disabled = true;
  if (previaBtn) previaBtn.disabled = true;
  estadoEmpleados('Enviando resumen...');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/informes/empleados/enviar', { method: 'POST', headers, body: '{}' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo enviar el resumen');
    const okMsg = `Enviado por ${data.mail.via} a ${data.mail.destinatarios.join(', ')}.`;
    showToast('Movimientos de choferes enviados');
    novedadesEmpleados = null;
    await revisarMovimientos();
    estadoEmpleados(okMsg);
  } catch (e) {
    estadoEmpleados('Error al enviar movimientos: ' + e.message, true);
    showToast('Error al enviar movimientos: ' + e.message, 'error');
    if (btn) btn.disabled = !!window.__DEV_READ_ONLY;
  } finally {
    if (previaBtn) previaBtn.disabled = false;
  }
}

async function descargarPDF() {
  const dias = parseInt(document.getElementById('dias')?.value, 10) || 90;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/report/vencimientos/semanal/pdf?dias=${dias}`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'No se pudo generar el PDF');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VENCIMIENTOS_SEMANAL_${new Date().toISOString().slice(0, 10)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch (e) {
    showToast('Error al descargar: ' + e.message, 'error');
  }
}

async function vistaPrevia() {
  const dias = parseInt(document.getElementById('dias')?.value, 10) || 90;
  const asunto = document.getElementById('asunto')?.value || '';
  const cuerpo = document.getElementById('cuerpo')?.value || '';
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams({ dias: String(dias), asunto, cuerpo });
    const res = await fetch(`/api/informes/vista-previa?${params}`, { headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo generar la vista previa');
    Swal.fire({
      title: 'Vista previa',
      html: `<div class="text-left text-sm">
        <p class="font-semibold mb-1">Asunto</p>
        <p class="mb-3">${escapeHtml(data.asunto || asunto)}</p>
        ${vistaCorreo(data.html, data.cuerpo || renderLocal(cuerpo, data.vars))}
        <p class="mt-3 text-xs opacity-70">${data.stats.total} vencimientos en ${data.dias} días</p>
      </div>`,
      confirmButtonText: 'Cerrar',
      confirmButtonColor: '#2563EB'
    });
  } catch (e) {
    showToast('Error en vista previa: ' + e.message, 'error');
  }
}

function renderLocal(texto, vars) {
  return String(texto || '').replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (m, clave) => {
    const v = vars && vars[clave];
    return v === undefined || v === null ? '' : String(v);
  });
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
