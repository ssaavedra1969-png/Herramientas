let empleadosData = [];
let flotaData = [];
let filtro = { search: '', estado: '' };
let historialData = [];
let urlDocumentoActual = null;
let documentoActual = null;
let ordenEmpleadosState = { col: 'nombre', asc: true };
let empleadoSeleccionadoRef = null;
const urlsVistaPreviaDocumento = { dni: null, registro: null };

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  document.getElementById('emp-search')?.addEventListener('input', (e) => {
    filtro.search = e.target.value.trim().toLowerCase();
    renderEmpleados();
  });
  document.getElementById('emp-filter')?.addEventListener('change', (e) => {
    filtro.estado = e.target.value;
    renderEmpleados();
  });
  document.getElementById('empleados-tbody')?.addEventListener('click', (evento) => {
    if (evento.target.closest('button,a')) return;
    const fila = evento.target.closest('tr[data-emp-ref]');
    if (fila) seleccionarEmpleado(fila.dataset.empRef);
  });
  document.getElementById('btn-nuevo-empleado')?.addEventListener('click', abrirNuevoEmpleado);
  document.getElementById('btn-sincronizar')?.addEventListener('click', sincronizarEmpleados);
  document.getElementById('btn-exportar')?.addEventListener('click', exportarEmpleados);
  document.getElementById('btn-imprimir')?.addEventListener('click', imprimirEmpleados);
  document.getElementById('btn-descargar-documento')?.addEventListener('click', descargarDocumentoActual);
  document.getElementById('form-empleado')?.addEventListener('submit', guardarEmpleado);
  document.getElementById('emp-traslado-confirmar')?.addEventListener('click', confirmarTraslado);
  ['dni', 'registro'].forEach(tipo => {
    document.getElementById(`emp-file-${tipo}`)?.addEventListener('change', (ev) => subirDocumentoEmpleadoEmp(tipo, ev.target));
  });
  cargarFlota();
  cargarEmpleados();
});

function initMobileMenu() {
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.remove('hidden');
  });
  document.getElementById('mobile-menu-backdrop')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
}

function escEmp(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function fechaEmpleado(valor) {
  const s = String(valor == null ? '' : valor).trim();
  if (!s || /\[object Object\]|\b(?:invalid date|nan|null|undefined)\b/i.test(s)) return '';
  return s;
}

function resolverEmpleado(ref) {
  if (ref === null || ref === undefined || ref === '') return null;
  return empleadosData.find(e => String(e.id) === String(ref)) || empleadosData[Number(ref)] || null;
}

function refEmpleado(e) {
  return e.id || String(empleadosData.indexOf(e));
}

async function cargarFlota() {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/vehicles', { headers });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    flotaData = Array.isArray(data) ? data : (Array.isArray(data?.vehicles) ? data.vehicles : []);
  } catch (e) {
    flotaData = [];
  }
}

function opcionesPatentes(flota, empleados) {
  const mapa = new Map();
  (Array.isArray(flota) ? flota : []).forEach(v => {
    const patente = String(v?.patente || '').trim().toUpperCase();
    if (!patente || v?.estadoGeneral === 'Baja' || v?.deshabilitado === true || v?.deshabilitado === 'true') return;
    if (!mapa.has(patente)) mapa.set(patente, { patente, interno: String(v?.interno || '').trim() });
  });
  (Array.isArray(empleados) ? empleados : []).forEach(e => {
    (Array.isArray(e?.patentes) ? e.patentes : []).forEach(p => {
      const patente = String(p?.patente || '').trim().toUpperCase();
      if (patente && !mapa.has(patente)) mapa.set(patente, { patente, interno: String(p?.interno || '').trim() });
    });
  });
  return [...mapa.values()].sort((a, b) => a.patente.localeCompare(b.patente, undefined, { numeric: true }));
}

function estadoTexto(e) {
  if (e.activo === false) return 'Dado de baja';
  return e.sinAsignar ? 'Sin asignar' : 'Asignado';
}

function inicialesEmpleado(e) {
  return String(e?.nombre || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('') || '?';
}

function textoDatoEmpleado(valor) {
  const s = String(valor == null ? '' : valor).trim();
  return s && s !== '-' ? escEmp(s) : 'Sin dato';
}

function claseDatoEmpleado(valor) {
  const s = String(valor == null ? '' : valor).trim();
  return s && s !== '-' ? 'emp-subcard-value' : 'emp-subcard-value emp-subcard-value--muted';
}

function clasePillEmpleado(e) {
  if (e.activo === false) return 'emp-pill emp-pill--inactive';
  if (e.sinAsignar) return 'emp-pill emp-pill--amber';
  return 'emp-pill';
}

function estadoPillEmpleado(e) {
  return `<span class="${clasePillEmpleado(e)}">${estadoTexto(e)}</span>`;
}

function patentesEmpleadoHtml(e) {
  return (e.patentes || []).map(p => p.vehiculoId
    ? `<a href="/vehicle/${escEmp(p.vehiculoId)}" class="emp-badge" title="${escEmp(p.interno || '')}">${escEmp(p.patente || '—')}</a>`
    : `<span class="emp-badge">${escEmp(p.patente || '—')}</span>`).join('') || '<span class="emp-subcard-value emp-subcard-value--muted">Sin dato</span>';
}

function badgesEmpleadoHtml(e) {
  const badges = [];
  if (e.virtual) badges.push('<span class="emp-chip emp-chip--violet">Virtual</span>');
  if ((e.conflictos || []).length) badges.push(`<span class="emp-chip emp-chip--red" title="${escEmp(e.conflictos.join(' · '))}">Conflictos (${e.conflictos.length})</span>`);
  return badges.join('');
}

function botonesAccionEmpleado(e, compacta = false) {
  const accionCls = compacta ? 'emp-action-btn' : 'emp-action-btn';
  const acciones = [];
  if (isAdmin()) {
    if (e.id) {
      acciones.push(`<button type="button" onclick="editarEmpleado('${escEmp(e.id)}')" class="${accionCls}" title="Editar"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>Editar</button>`);
      if (e.activo !== false) {
        if (e.patenteActual) {
          acciones.push(`<button type="button" onclick="abrirTraslado('${escEmp(e.id)}')" class="${accionCls}" title="Trasladar"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14m-6-6 6 6-6 6"/></svg>Trasladar</button>`);
        } else {
          acciones.push(`<button type="button" onclick="abrirTraslado('${escEmp(e.id)}', 'asignar')" class="${accionCls}" title="Asignar a un camión"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v14m-7-7h14"/></svg>Asignar</button>`);
        }
      }
      if ((e.patentes || []).length) acciones.push(`<button type="button" onclick="desasignarEmpleado('${escEmp(e.id)}')" class="${accionCls}" title="Desasignar"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2-11H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/></svg>Desasignar</button>`);
    } else {
      acciones.push(`<button type="button" onclick="sincronizarEmpleados()" class="${accionCls}" title="Crear perfil desde los vehículos"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5M4 13a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5"/></svg>Sincronizar</button>`);
    }
  }
  acciones.push(e.id
    ? `<button type="button" onclick="verHistorial('${escEmp(e.id)}')" class="${accionCls}" title="Historial"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 2m6-2a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z"/></svg>Historial</button>`
    : `<button type="button" disabled class="emp-action-btn" title="Sincronizá el perfil para ver el historial"><svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 2m6-2a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z"/></svg>Historial</button>`);
  return acciones.join('');
}

function fechaOrdenEmpleado(valor) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(valor == null ? '' : valor).trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

function valorOrdenEmpleado(e, col) {
  if (col === 'vencimientoDNI' || col === 'vencimientoRegistro') return fechaOrdenEmpleado(e[col]);
  if (col === 'patentes') return (e.patentes || []).map(p => String(p.patente || '')).join(' ');
  if (col === 'documentos') return ['dni', 'registro'].filter(t => !!(e.documentos && e.documentos[t] && e.documentos[t].presente)).length;
  if (col === 'estado') return estadoTexto(e);
  return String(e[col] == null ? '' : e[col]);
}

function ordenarEmpleados(col) {
  if (ordenEmpleadosState.col === col) ordenEmpleadosState.asc = !ordenEmpleadosState.asc;
  else {
    ordenEmpleadosState.col = col;
    ordenEmpleadosState.asc = true;
  }
  renderEmpleados();
}

function actualizarIndicadoresOrden() {
  document.querySelectorAll('[data-emp-sort]').forEach(el => {
    el.textContent = el.dataset.empSort === ordenEmpleadosState.col ? (ordenEmpleadosState.asc ? ' ▲' : ' ▼') : '';
  });
}

async function cargarEmpleados() {
  const tbody = document.getElementById('empleados-tbody');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/empleados', { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'HTTP ' + res.status);
    }
    const data = await res.json();
    empleadosData = Array.isArray(data.empleados) ? data.empleados : (Array.isArray(data) ? data : []);
    renderEmpleados();
  } catch (e) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="emp-empty">Error al cargar empleados: ' + escEmp(e.message) + '</td></tr>';
    showToast('Error al cargar empleados: ' + e.message, 'error');
  }
}

function filtrarEmpleados() {
  let lista = empleadosData.slice();
  if (filtro.search) {
    const s = filtro.search;
    lista = lista.filter(e =>
      [e.nombre, e.dni, e.registro, e.patenteActual].join(' ').toLowerCase().includes(s) ||
      (e.patentes || []).some(p => String(p.patente || '').toLowerCase().includes(s))
    );
  }
  if (filtro.estado === 'asignados') lista = lista.filter(e => !e.sinAsignar && e.activo !== false);
  if (filtro.estado === 'sinAsignar') lista = lista.filter(e => e.sinAsignar && e.activo !== false);
  if (filtro.estado === 'dadoBaja') lista = lista.filter(e => e.activo === false);
  if (filtro.estado === 'conflictos') lista = lista.filter(e => (e.conflictos || []).length > 0);
  return lista;
}

function renderEmpleados() {
  const totalEl = document.getElementById('emp-total');
  const asignadosEl = document.getElementById('emp-asignados');
  const sinAsignarEl = document.getElementById('emp-sin-asignar');
  const conflictosEl = document.getElementById('emp-conflictos');
  if (totalEl) totalEl.textContent = empleadosData.length;
  if (asignadosEl) asignadosEl.textContent = empleadosData.filter(e => !e.sinAsignar && e.activo !== false).length;
  if (sinAsignarEl) sinAsignarEl.textContent = empleadosData.filter(e => e.sinAsignar && e.activo !== false).length;
  if (conflictosEl) conflictosEl.textContent = empleadosData.filter(e => (e.conflictos || []).length > 0).length;

  const tbody = document.getElementById('empleados-tbody');
  if (!tbody) return;
  const lista = filtrarEmpleados();
  const dir = ordenEmpleadosState.asc ? 1 : -1;
  lista.sort((a, b) => {
    const va = valorOrdenEmpleado(a, ordenEmpleadosState.col);
    const vb = valorOrdenEmpleado(b, ordenEmpleadosState.col);
    return String(va).localeCompare(String(vb), 'es', { numeric: true, sensitivity: 'base' }) * dir ||
      String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { numeric: true, sensitivity: 'base' });
  });
  actualizarIndicadoresOrden();
  if (!lista.length) {
    empleadoSeleccionadoRef = null;
    tbody.innerHTML = '<tr><td colspan="4" class="emp-empty">No hay empleados para mostrar</td></tr>';
    renderFichaEmpleado();
    return;
  }
  const refs = lista.map(e => String(refEmpleado(e)));
  if (!empleadoSeleccionadoRef || !refs.includes(String(empleadoSeleccionadoRef))) {
    empleadoSeleccionadoRef = refEmpleado(lista[0]);
  }
  tbody.innerHTML = lista.map(e => {
    const ref = escEmp(refEmpleado(e));
    const activo = String(empleadoSeleccionadoRef) === String(refEmpleado(e)) ? ' is-active' : '';
    const baja = e.activo === false ? ' is-baja' : '';
    return `
      <tr data-emp-ref="${ref}" class="${activo}${baja}">
        <td><div class="emp-name"><span class="emp-avatar">${inicialesEmpleado(e)}</span><span>${escEmp(e.nombre || '—')}</span></div></td>
        <td><div class="emp-badges">${patentesEmpleadoHtml(e)}</div></td>
        <td>${estadoPillEmpleado(e)}${badgesEmpleadoHtml(e) ? `<div class="emp-badges">${badgesEmpleadoHtml(e)}</div>` : ''}</td>
        <td class="no-print"><div class="emp-actions">${botonesAccionEmpleado(e, true)}</div></td>
      </tr>`;
  }).join('');
  renderFichaEmpleado();
}

function seleccionarEmpleado(ref) {
  if (String(empleadoSeleccionadoRef) === String(ref)) return;
  empleadoSeleccionadoRef = ref;
  document.querySelectorAll('#empleados-tbody tr[data-emp-ref]').forEach(fila => {
    fila.classList.toggle('is-active', String(fila.dataset.empRef) === String(ref));
  });
  renderFichaEmpleado();
}

function renderFichaEmpleado() {
  limpiarVistasPrevias();
  const e = resolverEmpleado(empleadoSeleccionadoRef);
  ['dni', 'registro'].forEach(tipo => {
    const btnSubir = document.getElementById(`emp-doc-${tipo}-subir`);
    if (btnSubir) {
      const sePuede = isAdmin() && !!(e && e.id);
      btnSubir.disabled = !sePuede;
      btnSubir.title = e && e.id ? `Subir PDF de ${tipo.toUpperCase()}` : 'Sincronizá el perfil del empleado antes de subir documentos';
    }
  });
  const setTexto = (id, texto) => {
    const el = document.getElementById(id);
    if (el) el.textContent = texto;
  };
  const setHtml = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };
  if (!e) {
    document.getElementById('emp-ficha')?.classList.remove('is-baja');
    setTexto('emp-ficha-subtitulo', '— · Chofer seleccionado');
    setTexto('emp-ficha-avatar', '?');
    setTexto('emp-ficha-nombre', '—');
    setHtml('emp-ficha-patentes', '');
    ['dni', 'registro', 'vencimiento-dni', 'vencimiento-registro', 'patentes'].forEach(id => setTexto(`emp-detalle-${id}`, '—'));
    const estados = ['emp-ficha-estado', 'emp-detalle-estado', 'emp-doc-dni-estado', 'emp-doc-registro-estado'];
    estados.forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.className = 'emp-pill emp-pill--amber'; el.textContent = '—'; }
    });
    setHtml('emp-ficha-acciones', '');
    return;
  }
  const ref = escEmp(refEmpleado(e));
  document.getElementById('emp-ficha')?.classList.toggle('is-baja', e.activo === false);
  setTexto('emp-ficha-subtitulo', `${e.nombre || '—'} · Chofer seleccionado`);
  setTexto('emp-ficha-avatar', inicialesEmpleado(e));
  setTexto('emp-ficha-nombre', e.nombre || '—');
  ['emp-ficha-estado', 'emp-detalle-estado'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.className = clasePillEmpleado(e); el.textContent = estadoTexto(e); }
  });
  setHtml('emp-ficha-patentes', patentesEmpleadoHtml(e));
  setHtml('emp-detalle-patentes', patentesEmpleadoHtml(e));
  [
    ['emp-detalle-dni', e.dni],
    ['emp-detalle-registro', e.registro],
    ['emp-detalle-vencimiento-dni', fechaEmpleado(e.vencimientoDNI)],
    ['emp-detalle-vencimiento-registro', fechaEmpleado(e.vencimientoRegistro)]
  ].forEach(([id, valor]) => {
    const el = document.getElementById(id);
    if (el) { el.className = claseDatoEmpleado(valor); el.textContent = textoDatoEmpleado(valor); }
  });
  ['dni', 'registro'].forEach(tipo => {
    const doc = e.documentos && e.documentos[tipo];
    const presente = !!(doc && doc.presente);
    const fecha = fechaEmpleado(tipo === 'dni' ? e.vencimientoDNI : e.vencimientoRegistro);
    const estado = document.getElementById(`emp-doc-${tipo}-estado`);
    if (estado) {
      estado.className = presente ? 'emp-pill' : 'emp-pill emp-pill--amber';
      estado.textContent = presente
        ? (fecha ? `Presente · Vence ${fecha}` : 'Presente')
        : (fecha ? `Faltante · Vencía ${fecha}` : 'Faltante');
    }
    const ampliar = document.getElementById(`emp-doc-${tipo}-ampliar`);
    if (ampliar) ampliar.setAttribute('onclick', `verDocumento('${ref}','${tipo}')`);
  });
  setHtml('emp-ficha-acciones', botonesAccionEmpleado(e));
}

function limpiarVistasPrevias() {
  ['dni', 'registro'].forEach(tipo => {
    if (urlsVistaPreviaDocumento[tipo]) {
      URL.revokeObjectURL(urlsVistaPreviaDocumento[tipo]);
      urlsVistaPreviaDocumento[tipo] = null;
    }
    const frame = document.getElementById(`emp-doc-${tipo}-frame`);
    if (frame) frame.src = 'about:blank';
    const cuerpo = document.getElementById(`emp-doc-${tipo}`);
    if (cuerpo) cuerpo.classList.add('hidden');
    const boton = document.getElementById(`emp-acordeon-${tipo}`);
    if (boton) { boton.classList.remove('open'); boton.setAttribute('aria-expanded', 'false'); }
    const mensaje = document.getElementById(`emp-doc-${tipo}-mensaje`);
    if (mensaje) mensaje.textContent = '';
  });
  documentoActual = null;
}

async function cargarVistaPreviaDocumento(tipo) {
  const e = resolverEmpleado(empleadoSeleccionadoRef);
  const frame = document.getElementById(`emp-doc-${tipo}-frame`);
  const mensaje = document.getElementById(`emp-doc-${tipo}-mensaje`);
  if (!frame) return;
  if (!e || !e.id) {
    frame.src = 'about:blank';
    if (mensaje) mensaje.textContent = 'Sin perfil sincronizado para este documento.';
    return;
  }
  const doc = e.documentos && e.documentos[tipo];
  if (!doc || !doc.presente) {
    frame.src = 'about:blank';
    if (mensaje) mensaje.textContent = 'Documento no cargado.';
    return;
  }
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/empleados/${encodeURIComponent(e.id)}/documentos/${encodeURIComponent(tipo)}`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'HTTP ' + res.status);
    }
    if (urlsVistaPreviaDocumento[tipo]) URL.revokeObjectURL(urlsVistaPreviaDocumento[tipo]);
    urlsVistaPreviaDocumento[tipo] = URL.createObjectURL(await res.blob());
    frame.src = urlsVistaPreviaDocumento[tipo];
    documentoActual = { id: e.id, tipo, nombre: e.nombre || '' };
    if (mensaje) mensaje.textContent = '';
  } catch (err) {
    frame.src = 'about:blank';
    if (mensaje) mensaje.textContent = 'No se pudo cargar la vista previa: ' + err.message;
  }
}

function toggleDocumentoEmpleado(tipo) {
  const cuerpo = document.getElementById(`emp-doc-${tipo}`);
  const boton = document.getElementById(`emp-acordeon-${tipo}`);
  if (!cuerpo || !boton) return;
  const abrir = cuerpo.classList.contains('hidden');
  cuerpo.classList.toggle('hidden', !abrir);
  boton.classList.toggle('open', abrir);
  boton.setAttribute('aria-expanded', String(abrir));
  if (abrir) cargarVistaPreviaDocumento(tipo);
}

function elegirDocumentoSubir(tipo) {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  const e = resolverEmpleado(empleadoSeleccionadoRef);
  if (!e || !e.id) return showToast('Sincronizá el perfil del empleado antes de subir documentos', 'error');
  document.getElementById(`emp-file-${tipo}`)?.click();
}

function leerArchivoComoBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado'));
    reader.readAsDataURL(file);
  });
}

async function subirDocumentoEmpleadoEmp(tipo, input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  try {
    if (!isAdmin()) throw new Error('No tenés permisos para esta acción');
    const e = resolverEmpleado(empleadoSeleccionadoRef);
    if (!e || !e.id) throw new Error('Sincronizá el perfil del empleado antes de subir documentos');
    if (!/\.pdf$/i.test(file.name || '')) throw new Error('Solo se permiten archivos PDF (.pdf)');
    if (file.size > 5 * 1024 * 1024) throw new Error('Archivo muy grande (máx 5MB)');
    const etiqueta = tipo === 'dni' ? 'DNI' : 'Registro';
    if (e.documentos && e.documentos[tipo] && e.documentos[tipo].presente) {
      const conf = await Swal.fire({
        title: `¿Reemplazar ${etiqueta}?`,
        text: `${e.nombre || 'Este empleado'} ya tiene ${etiqueta} cargado. ¿Reemplazarlo por "${file.name}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Reemplazar',
        cancelButtonText: 'Cancelar'
      });
      if (!conf || !conf.isConfirmed) return;
    }
    const base64 = await leerArchivoComoBase64(file);
    const boton = document.getElementById(`emp-doc-${tipo}-subir`);
    if (boton) { boton.disabled = true; boton.textContent = 'Subiendo...'; }
    const destinoTxt = e.patenteActual ? `la patente ${e.patenteActual}` : 'la carpeta del empleado';
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/empleados/${encodeURIComponent(e.id)}/documentos/${encodeURIComponent(tipo)}/upload`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ nombre: file.name, mime: file.type || 'application/pdf', base64 })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
      const empId = e.id;
      await cargarEmpleados();
      empleadoSeleccionadoRef = empId;
      renderEmpleados();
      const cuerpo = document.getElementById(`emp-doc-${tipo}`);
      const acordeon = document.getElementById(`emp-acordeon-${tipo}`);
      if (cuerpo) cuerpo.classList.remove('hidden');
      if (acordeon) { acordeon.classList.add('open'); acordeon.setAttribute('aria-expanded', 'true'); }
      await cargarVistaPreviaDocumento(tipo);
      showToast(`${etiqueta} subido correctamente a ${destinoTxt}`);
    } finally {
      if (boton) { boton.disabled = false; boton.textContent = 'Subir'; }
    }
  } catch (err) {
    showToast('Error al subir: ' + err.message, 'error');
  } finally {
    if (input) input.value = '';
  }
}

function abrirNuevoEmpleado() {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  document.getElementById('form-empleado').reset();
  document.getElementById('emp-id').value = '';
  document.getElementById('emp-activo').checked = true;
  showModal('modal-empleado');
}

function editarEmpleado(ref) {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  const e = resolverEmpleado(ref);
  if (!e) return showToast('No se encontró el empleado', 'error');
  document.getElementById('form-empleado').reset();
  document.getElementById('emp-id').value = e.id || '';
  document.getElementById('emp-nombre').value = e.nombre || '';
  document.getElementById('emp-dni').value = e.dni || '';
  document.getElementById('emp-registro').value = e.registro || '';
  document.getElementById('emp-vencimiento-dni').value = e.vencimientoDNI || '';
  document.getElementById('emp-vencimiento-registro').value = e.vencimientoRegistro || '';
  document.getElementById('emp-activo').checked = e.activo !== false;
  showModal('modal-empleado');
}

async function guardarEmpleado(event) {
  event.preventDefault();
  const id = document.getElementById('emp-id').value.trim();
  const nombre = document.getElementById('emp-nombre').value.trim();
  if (!nombre) return showToast('El nombre es obligatorio', 'error');
  const body = {
    nombre,
    dni: document.getElementById('emp-dni').value.trim(),
    registro: document.getElementById('emp-registro').value.trim(),
    vencimientoDNI: document.getElementById('emp-vencimiento-dni').value.trim(),
    vencimientoRegistro: document.getElementById('emp-vencimiento-registro').value.trim(),
    activo: document.getElementById('emp-activo').checked
  };
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(id ? `/api/empleados/${encodeURIComponent(id)}` : '/api/empleados', {
      method: id ? 'PUT' : 'POST',
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    hideModal('modal-empleado');
    showToast(id ? 'Empleado actualizado' : 'Empleado creado');
    await cargarEmpleados();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function sincronizarEmpleados() {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  const pregunta = await Swal.fire({
    title: 'Sincronizar empleados',
    text: 'Se crean y actualizan los perfiles desde los choferes cargados en los vehículos.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Sincronizar',
    cancelButtonText: 'Cancelar'
  });
  if (!pregunta.isConfirmed) return;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/empleados/sincronizar', { method: 'POST', headers, body: '{}' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    const conflictos = Array.isArray(data.conflictos) ? data.conflictos : [];
    if (conflictos.length) {
      await Swal.fire({
        title: 'Sincronización con conflictos',
        text: 'Posibles duplicados por DNI distinto: ' + conflictos.join(', '),
        icon: 'warning'
      });
    } else {
      showToast(`Creados: ${data.creados || 0} · Actualizados: ${data.actualizados || 0}`);
    }
    await cargarEmpleados();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function choferEnPatente(patente, idActual) {
  const destino = String(patente || '').trim().toUpperCase();
  if (!destino) return null;
  return empleadosData.find(e =>
    String(e.id || '') !== String(idActual || '') &&
    String(e.patenteActual || '').toUpperCase() === destino
  ) || null;
}

async function abrirTraslado(ref, modo = 'trasladar') {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  const e = resolverEmpleado(ref);
  if (!e) return showToast('No se encontró el empleado', 'error');
  if (!e.id) return showToast('Sincronizá este perfil antes de asignarlo', 'error');
  if (!flotaData.length) await cargarFlota();
  const opciones = opcionesPatentes(flotaData, empleadosData);
  const etiquetas = opciones.map(o => `<option value="${escEmp(o.patente)}">${escEmp(o.patente)}${o.interno ? ' · ' + escEmp(o.interno) : ''}</option>`).join('');
  const sel = document.getElementById('emp-traslado-patente');
  sel.innerHTML = '<option value="">Seleccionar patente...</option>' + etiquetas;
  sel.value = '';
  const lista = document.getElementById('emp-flota-patentes');
  if (lista) lista.innerHTML = opciones.map(o => `<option value="${escEmp(o.patente)}">${escEmp(o.interno || o.patente)}</option>`).join('');
  const esAsignacion = modo === 'asignar';
  document.getElementById('emp-traslado-id').value = e.id;
  document.getElementById('emp-traslado-origen').value = esAsignacion ? '' : (e.patenteActual || '');
  document.getElementById('emp-traslado-titulo').textContent = esAsignacion ? 'Asignar empleado a un camión' : 'Trasladar empleado';
  document.getElementById('emp-traslado-confirmar').textContent = esAsignacion ? 'Asignar' : 'Confirmar traslado';
  document.getElementById('emp-traslado-reemplazar').checked = false;
  showModal('modal-traslado');
}

async function confirmarTraslado() {
  const id = document.getElementById('emp-traslado-id').value.trim();
  const patenteDestino = document.getElementById('emp-traslado-patente').value.trim().toUpperCase();
  const patenteOrigen = document.getElementById('emp-traslado-origen').value.trim().toUpperCase();
  const reemplazar = document.getElementById('emp-traslado-reemplazar').checked;
  if (!id || !patenteDestino) return showToast('Seleccioná la patente destino', 'error');
  const desplazado = choferEnPatente(patenteDestino, id);
  const nombreDesplazado = escEmp(desplazado?.nombre || 'El chofer asignado');
  const avisoDesplazado = desplazado
    ? (reemplazar
      ? `<br><br><span class="text-amber-300 font-semibold">${nombreDesplazado}</span> quedará Sin asignar; sus documentos DNI y Registro se guardarán en su carpeta de empleado.`
      : `<br><br><span class="text-amber-300 font-semibold">${nombreDesplazado}</span> está asignado a ${escEmp(patenteDestino)}. Marcá «Reemplazar» para desplazarlo.`)
    : '';
  const notaOrigen = patenteOrigen
    ? `Se moverá al empleado de <strong>${escEmp(patenteOrigen)}</strong> a <strong>${escEmp(patenteDestino)}</strong>, junto con sus documentos DNI y Registro.`
    : `Se asignará al empleado a <strong>${escEmp(patenteDestino)}</strong>. Sus documentos DNI y Registro se tomarán de su carpeta de empleado.<br><br><span class="text-slate-400">Si ya figuraba en otro camión, volvé y cargá esa patente en «Patente de origen» para mover también sus documentos.</span>`;
  const confirmacion = await Swal.fire({
    title: patenteOrigen ? 'Confirmar traslado' : 'Confirmar asignación',
    html: `${notaOrigen}${avisoDesplazado}`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Trasladar',
    cancelButtonText: 'Cancelar'
  });
  if (!confirmacion.isConfirmed) return;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/empleados/mover', {
      method: 'POST',
      headers,
      body: JSON.stringify({ empleadoId: id, patenteDestino, patenteOrigen, reemplazar })
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 409) {
      const conflictos = Array.isArray(data.conflictos) && data.conflictos.length ? data.conflictos.join('\n') : (data.error || 'Conflicto en el traslado');
      showToast('Conflicto: ' + conflictos, 'error', 6000);
      await Swal.fire({ title: 'No se pudo trasladar', text: conflictos, icon: 'error' });
      await cargarEmpleados();
      return;
    }
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    hideModal('modal-traslado');
    const nombreMovido = String(data.empleado?.nombre || '').trim();
    const nombreDesplazadoReal = String(data.desplazado?.nombre || (desplazado && desplazado.nombre) || '').trim();
    let mensaje = patenteOrigen ? 'Traslado realizado' : 'Empleado asignado';
    if (nombreMovido) mensaje += `: ${nombreMovido} → ${patenteDestino}`;
    if (nombreDesplazadoReal) mensaje += `. ${nombreDesplazadoReal} quedó Sin asignar`;
    showToast(mensaje);
    await cargarEmpleados();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function desasignarEmpleado(ref) {
  if (!isAdmin()) return showToast('No tenés permisos para esta acción', 'error');
  const e = resolverEmpleado(ref);
  if (!e) return showToast('No se encontró el empleado', 'error');
  if (!e.id) return showToast('Sincronizá este perfil antes de desasignarlo', 'error');
  const patentes = [...new Set((e.patentes || []).map(p => p.patente).filter(Boolean))];
  if (!patentes.length) return showToast('El empleado ya no figura en ninguna patente', 'error');
  const confirmacion = await Swal.fire({
    title: 'Desasignar empleado',
    html: `<strong>${escEmp(e.nombre || '—')}</strong> quedará <span class="text-amber-300 font-semibold">Sin asignar / Disponible</span>.<br><br>Se limpiarán ${patentes.map(p => `<strong>${escEmp(p)}</strong>`).join(', ')} y sus documentos DNI y Registro se guardarán en la carpeta del empleado.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Desasignar',
    cancelButtonText: 'Cancelar'
  });
  if (!confirmacion.isConfirmed) return;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/empleados/desasignar', {
      method: 'POST',
      headers,
      body: JSON.stringify({ empleadoId: e.id })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    const nombre = String(data.empleado?.nombre || e.nombre || '').trim();
    const lista = Array.isArray(data.patentes) && data.patentes.length ? data.patentes.join(', ') : patentes.join(', ');
    showToast(`${nombre || 'Empleado'} desasignado de ${lista}. Quedó Sin asignar`);
    await cargarEmpleados();
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function verHistorial(id) {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/empleados/${encodeURIComponent(id)}`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'HTTP ' + res.status);
    }
    const data = await res.json();
    const empleado = data.empleado || {};
    historialData = Array.isArray(empleado.historial) ? empleado.historial : [];
    const body = document.getElementById('emp-historial-body');
    if (!historialData.length) {
      body.innerHTML = '<p class="text-center py-6 text-[#4a5568]">Sin movimientos registrados</p>';
    } else {
      body.innerHTML = `<p class="mb-3 text-[#ffffff] font-semibold">${escEmp(empleado.nombre || '')}</p>
        <div class="overflow-x-auto"><table class="w-full text-xs min-w-[560px]">
          <thead><tr class="border-b border-white/10 text-[10px] uppercase tracking-widest text-[#4a5568]">
            <th class="px-2 py-2 text-left">Desde</th><th class="px-2 py-2 text-left">Hasta</th>
            <th class="px-2 py-2 text-left">Patente</th><th class="px-2 py-2 text-left">Interno</th>
            <th class="px-2 py-2 text-left">Motivo</th><th class="px-2 py-2 no-print"></th>
          </tr></thead><tbody>${historialData.map(h => `
            <tr class="border-b border-white/5">
              <td class="px-2 py-2">${escEmp(h.desde || '—')}</td>
              <td class="px-2 py-2">${h.hasta ? escEmp(h.hasta) : '<span class="text-[#34D399]">Actual</span>'}</td>
              <td class="px-2 py-2 font-mono text-[#60A5FA]">${escEmp(h.patente || '—')}</td>
              <td class="px-2 py-2">${escEmp(h.interno || '—')}</td>
              <td class="px-2 py-2">${escEmp(h.motivo || '—')}</td>
              <td class="px-2 py-2 no-print">${isAdmin() ? `<button type="button" onclick="editarHistorial('${escEmp(id)}','${escEmp(h.id)}')" class="text-[#8b9bb4] hover:text-[#ffffff]">Editar</button>` : ''}</td>
            </tr>`).join('')}</tbody></table></div>`;
    }
    showModal('modal-historial');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function editarHistorial(empleadoId, histId) {
  const h = historialData.find(x => String(x.id) === String(histId));
  if (!h) return showToast('No se encontró el registro', 'error');
  const resultado = await Swal.fire({
    title: 'Editar registro del historial',
    html: `<div class="text-left space-y-2">
      <input id="eh-desde" class="swal2-input" placeholder="Desde (aaaa-mm-dd)" value="${escEmp(h.desde || '')}">
      <input id="eh-hasta" class="swal2-input" placeholder="Hasta (aaaa-mm-dd, vacío = actual)" value="${escEmp(h.hasta || '')}">
      <input id="eh-patente" class="swal2-input" placeholder="Patente" value="${escEmp(h.patente || '')}">
      <input id="eh-interno" class="swal2-input" placeholder="Interno" value="${escEmp(h.interno || '')}">
      <input id="eh-motivo" class="swal2-input" placeholder="Motivo" value="${escEmp(h.motivo || '')}">
    </div>`,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'Guardar',
    cancelButtonText: 'Cancelar',
    preConfirm: () => ({
      desde: document.getElementById('eh-desde').value.trim(),
      hasta: document.getElementById('eh-hasta').value.trim(),
      patente: document.getElementById('eh-patente').value.trim(),
      interno: document.getElementById('eh-interno').value.trim(),
      motivo: document.getElementById('eh-motivo').value.trim()
    })
  });
  if (!resultado.isConfirmed) return;
  const valores = resultado.value;
  const body = {
    desde: valores.desde || null,
    hasta: valores.hasta || null,
    patente: valores.patente,
    interno: valores.interno,
    motivo: valores.motivo
  };
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/empleados/${encodeURIComponent(empleadoId)}/historial/${encodeURIComponent(histId)}`, {
      method: 'PATCH', headers, body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    showToast('Historial actualizado');
    await verHistorial(empleadoId);
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function verDocumento(ref, tipo) {
  const e = resolverEmpleado(ref);
  if (!e || !e.id) return showToast('No se puede abrir el documento de un perfil sin sincronizar', 'error');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/empleados/${encodeURIComponent(e.id)}/documentos/${encodeURIComponent(tipo)}`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'HTTP ' + res.status);
    }
    const blob = await res.blob();
    if (urlDocumentoActual) URL.revokeObjectURL(urlDocumentoActual);
    urlDocumentoActual = URL.createObjectURL(blob);
    const frame = document.getElementById('emp-documento-iframe');
    if (frame) frame.src = urlDocumentoActual;
    const titulo = document.getElementById('emp-documento-titulo');
    if (titulo) titulo.textContent = `${e.nombre || ''} — ${tipo.toUpperCase()}`;
    documentoActual = { id: e.id, tipo, nombre: e.nombre || '' };
    showModal('modal-documento');
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

async function descargarDocumentoActual() {
  if (!documentoActual) return showToast('No hay documento abierto', 'error');
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/empleados/${encodeURIComponent(documentoActual.id)}/documentos/${encodeURIComponent(documentoActual.tipo)}?descargar=1`, { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'HTTP ' + res.status);
    }
    const disposition = res.headers.get('Content-Disposition') || '';
    const coincidencia = /filename="?([^";]+)"?/i.exec(disposition);
    const base = String(documentoActual.nombre || 'empleado')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase() || 'empleado';
    const nombre = coincidencia ? coincidencia[1] : `${base}_${documentoActual.tipo}.pdf`;
    const url = URL.createObjectURL(await res.blob());
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (err) {
    showToast('Error: ' + err.message, 'error');
  }
}

function cerrarDocumento() {
  const frame = document.getElementById('emp-documento-iframe');
  if (frame) frame.src = 'about:blank';
  if (urlDocumentoActual) URL.revokeObjectURL(urlDocumentoActual);
  urlDocumentoActual = null;
  documentoActual = null;
  hideModal('modal-documento');
}

function columnasExport() {
  return filtrarEmpleados().map(e => ({
    Nombre: e.nombre || '',
    DNI: e.dni || '',
    Registro: e.registro || '',
    Patentes: (e.patentes || []).map(p => p.patente).filter(Boolean).join(' '),
    Estado: estadoTexto(e),
    'Venc. DNI': fechaEmpleado(e.vencimientoDNI),
    'Venc. Registro': fechaEmpleado(e.vencimientoRegistro),
    Documentos: ['dni', 'registro'].filter(t => e.documentos && e.documentos[t] && e.documentos[t].presente).map(t => t.toUpperCase()).join(' / ') || '—'
  }));
}

function exportarEmpleados() {
  const filas = columnasExport();
  if (!filas.length) return showToast('No hay empleados para exportar', 'error');
  const cabeceras = ['Nombre', 'DNI', 'Registro', 'Patentes', 'Estado', 'Venc. DNI', 'Venc. Registro', 'Documentos'];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(filas, { header: cabeceras });
  ws['!cols'] = [{ wch: 28 }, { wch: 14 }, { wch: 16 }, { wch: 24 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Empleados');
  XLSX.writeFile(wb, `EMPLEADOS_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

function imprimirEmpleados() {
  const filas = columnasExport();
  if (!filas.length) return showToast('No hay empleados para imprimir', 'error');
  if (!window.jspdf || !window.jspdf.jsPDF) return showToast('No se pudo cargar jsPDF', 'error');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFontSize(12);
  doc.text('Empleados - Grupo Falpat SRL', 14, 14);
  doc.setFontSize(8);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-AR')} · ${filas.length} registros`, 14, 19);
  doc.autoTable({
    head: [['Nombre', 'DNI', 'Registro', 'Patentes', 'Estado', 'Venc. DNI', 'Venc. Registro', 'Documentos']],
    body: filas.map(f => [f.Nombre, f.DNI, f.Registro, f.Patentes, f.Estado, f['Venc. DNI'], f['Venc. Registro'], f.Documentos]),
    startY: 23,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8 }
  });
  doc.save(`EMPLEADOS_${new Date().toISOString().slice(0, 10)}.pdf`);
}
