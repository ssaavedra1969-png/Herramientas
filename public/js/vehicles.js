let allVehicles = [];
let editingVehicleId = null;
let csvValidatedData = [];
let patenteSet = new Set();
let selectedIds = new Set();
let viewMode = localStorage.getItem('vehicles-view-mode') || 'card';
let sortField = 'interno';
let sortDir = 'asc';
let trompoFilter = 'all';

const normStr = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const brandLogos = {
  'mercedes benz': '/img/logos/mercedes-benz.svg',
  'scania': '/img/logos/scania.svg',
  'volvo': '/img/logos/volvo.svg',
  'iveco': '/img/logos/iveco.svg',
  'volkswagen': '/img/logos/volkswagen.svg',
  'ford': '/img/logos/ford.svg',
  'chevrolet': '/img/logos/chevrolet.svg',
  'toyota': '/img/logos/toyota.svg',
  'fiat': '/img/logos/fiat.svg',
  'renault': '/img/logos/renault.svg',
  'nissan': '/img/logos/nissan.svg',
  'jcb': '/img/logos/jcb.svg',
  'caterpillar': '/img/logos/caterpillar.svg',
  'komatsu': '/img/logos/komatsu.svg',
  'hyundai': '/img/logos/hyundai.svg',
  'new holland': '/img/logos/new-holland.svg',
  'john deere': '/img/logos/john-deere.svg',
  'case': '/img/logos/case.svg',
  'peugeot': '/img/logos/peugeot.svg'
};

function getBrandLogo(marca) {
  if (!marca) return '';
  return brandLogos[marca.toLowerCase().trim()] || '';
}

const truckFallbackSvg = '<svg class="w-10 h-10 text-[#2563EB]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2-1h2m10 1l2-1V8a1 1 0 00-1-1h-4"/></svg>';

function handlePhotoError(el, brandLogo) {
  const fallback = brandLogo
    ? '<div class="w-full h-40 bg-gradient-to-br from-[#2563EB]/15 via-[#1D4ED8]/5 to-[#2563EB]/10 flex items-center justify-center">' +
      '<div class="card-logo-wrap"><img src="' + brandLogo + '" class="card-logo-img"></div></div>'
    : '<div class="w-full h-40 bg-gradient-to-br from-[#2563EB]/15 via-[#1D4ED8]/5 to-[#2563EB]/10 flex items-center justify-center">' +
      truckFallbackSvg + '</div>';
  el.outerHTML = fallback;
}

function parseTrompoRaw(val) {
  const s = String(val || '').trim().toLowerCase().replace(/['"]/g, '');
  return s === 'si' || s === 'sí';
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initRealtimeListener();
  document.getElementById('form-vehiculo')?.addEventListener('submit', saveVehicle);
  setupModalClose('modal-csv-import');
  setupModalClose('modal-progress');
  document.getElementById('search-vehiculo')?.addEventListener('input', applyFilters);
  document.getElementById('filter-marca')?.addEventListener('change', applyFilters);
  document.getElementById('filter-tipo')?.addEventListener('change', applyFilters);
  document.getElementById('filter-subtipo')?.addEventListener('change', applyFilters);
  document.getElementById('filter-centro')?.addEventListener('change', applyFilters);
  document.getElementById('filter-empresa')?.addEventListener('change', applyFilters);
  document.getElementById('filter-estado')?.addEventListener('change', applyFilters);
  document.querySelectorAll('[data-trompo-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      trompoFilter = btn.dataset.trompoFilter;
      document.querySelectorAll('[data-trompo-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    });
  });
  document.getElementById('v-trompo')?.addEventListener('change', (e) => {
    document.getElementById('v-trompo-fields').classList.toggle('hidden', !e.target.checked);
  });
  setViewMode(viewMode, false);
  initDensity();

  // Export modal: live preview on checkbox/input change (debounced)
  let previewTimeout;
  function schedulePreview() {
    clearTimeout(previewTimeout);
    previewTimeout = setTimeout(updateExportPreview, 300);
  }
  document.querySelectorAll('.export-field').forEach(cb => {
    cb.addEventListener('change', schedulePreview);
  });
  ['exp-empresa', 'exp-direccion', 'exp-telefono', 'exp-titulo', 'exp-subtitulo'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', schedulePreview);
  });
});

function setViewMode(mode, save = true) {
  viewMode = mode;
  if (save) localStorage.setItem('vehicles-view-mode', mode);
  const tableView = document.getElementById('view-table');
  const cardView = document.getElementById('view-card');
  const tableBtn = document.getElementById('view-table-btn');
  const cardBtn = document.getElementById('view-card-btn');
  if (mode === 'card') {
    tableView?.classList.add('hidden');
    cardView?.classList.remove('hidden');
    tableBtn?.classList.remove('active');
    cardBtn?.classList.add('active');
  } else {
    tableView?.classList.remove('hidden');
    cardView?.classList.add('hidden');
    tableBtn?.classList.add('active');
    cardBtn?.classList.remove('active');
  }
  applyFilters();
}

function setDensity(mode) {
  const m = mode === 'compact' ? 'compact' : 'comfortable';
  document.body.setAttribute('data-density', m);
  try { localStorage.setItem('falpat_density', m); } catch (e) {}
  document.getElementById('density-compact')?.classList.toggle('active', m === 'compact');
  document.getElementById('density-comfortable')?.classList.toggle('active', m === 'comfortable');
}

function initDensity() {
  let saved = 'comfortable';
  try { saved = localStorage.getItem('falpat_density') || 'comfortable'; } catch (e) {}
  setDensity(saved);
}

function toggleFilters() {
  const panel = document.getElementById('filter-panel');
  panel?.classList.toggle('hidden');
}

function updateActiveFiltersCount() {
  const marca = document.getElementById('filter-marca')?.value || '';
  const tipo = document.getElementById('filter-tipo')?.value || '';
  const subtipo = document.getElementById('filter-subtipo')?.value || '';
  const centro = document.getElementById('filter-centro')?.value || '';
  const empresa = document.getElementById('filter-empresa')?.value || '';
  const estado = document.getElementById('filter-estado')?.value || '';
  const trompo = trompoFilter;
  const count = [marca, tipo, subtipo, centro, empresa, trompo !== 'all' ? trompo : ''].filter(Boolean).length;
  const badge = document.getElementById('active-filters-count');
  if (badge) {
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function initMobileMenu() {
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.remove('hidden');
  });
  document.getElementById('mobile-menu-backdrop')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
}

function setupModalClose(modalId) {
  document.getElementById(modalId)?.addEventListener('click', (e) => {
    if (e.target === document.getElementById(modalId)) hideModal(modalId);
  });
}

function initRealtimeListener() {
  const tbody = document.getElementById('vehiculos-table-body');
  const grid = document.getElementById('vehiculos-card-grid');
  if (tbody) tbody.innerHTML = Array(5).fill('<tr><td colspan="7"><div class="skeleton skeleton-row"></div></td></tr>').join('');
  if (grid) grid.innerHTML = Array(6).fill('<div><div class="skeleton skeleton-card"></div></div>').join('');

  db.collection('vehicles').orderBy('interno').onSnapshot((snapshot) => {
    allVehicles = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    patenteSet = new Set(allVehicles.map(v => (v.patente || '').toUpperCase()));
    populateFilterDropdowns();
    applyFilters();
    pushVehiclesToCmdk();
  }, (error) => {
    console.error('Error loading vehicles:', error);
    document.getElementById('vehiculos-table-body').innerHTML =
      `<tr><td colspan="7" class="text-center py-8 text-red-500">Error al cargar vehículos</td></tr>`;
  });
}

/* Alimenta la command palette (Cmd/Ctrl+K) con la flota real, para que
   "buscar patente" funcione aunque el usuario esté en otra pantalla. */
function pushVehiclesToCmdk() {
  if (typeof window.setCmdkVehicles !== 'function') return;
  window.setCmdkVehicles(allVehicles.map(v => ({
    id: v.id,
    patente: v.patente || '',
    interno: v.interno || v.numeroInterno || '',
    marca: v.marca || '',
    modelo: v.modelo || '',
    empresa: v.empresa || v.centroTrabajo || '',
    baja: v.estadoGeneral === 'Baja'
  })));
}

function fmap(v) {
  return {
    id: v.id,
    patente: v.patente || '',
    interno: v.interno || v.numeroInterno || '',
    tipo: v.tipo || '',
    subtipo: v.subtipo || '',
    marca: v.marca || '',
    modelo: v.modelo || '',
    año: v.año || v.anio || '',
    chasis: v.chasis || '',
    numeroMotor: v.numeroMotor || '',
    nroBet: v.nroBet || '',
    capacidadCarga: v.capacidadCarga || null,
    trompo: v.trompo === true,
    marcaTrompo: v.marcaTrompo || null,
    serieTrompo: v.serieTrompo || null,
    modeloTrompo: v.modeloTrompo || null,
    cargaM3Trompo: v.cargaM3Trompo || null,
    kilometraje: v.kilometraje || 0,
    horometro: v.horometro || 0,
    estadoGeneral: v.estadoGeneral || v.estado || 'Bueno',
    fechaUltimaRevision: v.fechaUltimaRevision || null,
    deshabilitado: v.deshabilitado === true,
    deshabilitadoMotivo: v.deshabilitadoMotivo || '',
    deshabilitadoAt: v.deshabilitadoAt || null,
    vtv: v.vtv || {
      fechaRealizacion: null,
      fechaVencimiento: v.vencimientoVTV || null,
      costo: null,
      centroMedicion: '',
      resultado: 'Pendiente'
    },
    seguro: v.seguro || { compania: '', poliza: '', tipo: '', fechaVencimiento: null, costo: null },
    matafuego: v.matafuego || { estado: 'Sin Matafuego', fechaControl: null, fechaVto: null },
    proximoServiceKm: v.proximoServiceKm || null,
    proximoServiceFecha: v.proximoServiceFecha || null,
    centroTrabajo: v.centroTrabajo || '',
    chofer: v.chofer || '',
    dni: v.dni || '',
    vencimientoDNI: v.vencimientoDNI || null,
    registro: v.registro || '',
    vencimientoRegistro: v.vencimientoRegistro || null,
    observaciones: v.observaciones || '',
    fotoURL: v.fotoURL || '',
    multas: v.multas || [],
    documentos: v.documentos || [],
    fechaAlta: v.fechaAlta || null
  };
}

function renderVehicles(vehicles) {
  renderVehicleTable(vehicles);
  renderVehicleCards(vehicles);
}

function renderVehicleTable(vehicles) {
  const tbody = document.getElementById('vehiculos-table-body');
  if (!tbody) return;

  const admin = isAdmin();
  const colCount = admin ? 7 : 6;

  if (vehicles.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${colCount}" class="text-center py-8 t-muted">No hay vehículos registrados</td></tr>`;
    return;
  }

  const _esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const _d = raw => {
    if (!raw) return null;
    const t = typeof raw.toDate === 'function' ? raw.toDate() : fechaParaInput(raw);
    if (!t || isNaN(t.getTime())) return null;
    return Math.ceil((t - new Date()) / 86400000);
  };

  tbody.innerHTML = vehicles.map(v => {
    const mv = fmap(v);
    const checked = selectedIds.has(v.id) ? 'checked' : '';
    const checkboxCell = admin ? `<td class="pr-3" onclick="event.stopPropagation()">
      <input type="checkbox" class="row-checkbox accent-[#2563EB]" value="${v.id}" ${checked} onchange="toggleRow('${v.id}', this.checked)">
    </td>` : '';

    /* --- Vehículo: interno + patente + marca/modelo + empresa/centro --- */
    const trompoChip = mv.trompo
      ? `<span class="exc__tag" style="background: var(--ac-soft); color: var(--ac);">Trompo</span>`
      : '';
    // Deshabilitado: sigue en la lista, grisado y con etiqueta, pero no cuenta en
    // ningún informe. El campo deshabilitado lo escribe el admin desde el modal.
    const deshabChip = mv.deshabilitado
      ? `<span class="exc__tag exc__tag--deshab" title="No cuenta en ningún informe${mv.deshabilitadoMotivo ? ' — ' + _esc(mv.deshabilitadoMotivo) : ''}">Deshabilitado</span>`
      : '';
    const unidad = [
      mv.marca, mv.modelo
    ].filter(Boolean).join(' ') || '—';
    const vehCell = `
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="font-mono text-[10px] t-subtle">${_esc(mv.interno || '')}</span>
          <span class="font-mono font-bold text-sm t-strong tracking-wide">${_esc(mv.patente || '—')}</span>
          ${trompoChip}${deshabChip}
        </div>
        <p class="text-xs t-subtle truncate">${_esc(unidad)}</p>
      </div>`;

    const tipoCell = `
      <div class="min-w-0">
        <p class="text-sm t-strong truncate">${_esc(mv.tipo || '—')}</p>
        <p class="text-xs t-subtle truncate">${_esc(mv.subtipo || '—')}</p>
      </div>`;

    const empresaCell = `<span class="text-sm t-muted">${_esc(mv.empresa || mv.centroTrabajo || '—')}</span>`;

    /* --- VTV: semáforo + días + barra de consumed de la ventana de 30d --- */
    const vtvDays = _d(mv.vtv?.fechaVencimiento);
    let vtvCell;
    if (vtvDays === null) {
      vtvCell = `<span class="text-xs t-subtle">Sin fecha</span>`;
    } else {
      const tone = vtvDays <= 0 ? 'dan' : vtvDays <= 7 ? 'dan' : vtvDays <= 30 ? 'warn' : 'ok';
      const label = vtvDays <= 0 ? `Vencido ${Math.abs(vtvDays)}d` : `${vtvDays}d`;
      const pct = vtvDays > 30 ? 100 : Math.max(4, Math.round(((30 - vtvDays) / 30) * 100));
      vtvCell = `
        <div class="flex items-center gap-2 min-w-[132px]">
          <span class="dot dot--${tone}"></span>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold t-strong leading-tight">${label}</p>
            <div class="meter__track mt-1"><div class="meter__fill" style="width:${pct}%; --meter-tone: var(--${tone})"></div></div>
          </div>
        </div>`;
    }

    /* --- Docs: matriz de 5 puntos (VTV · Seguro · Registro · DNI · Matafuego) --- */
    const docs = [
      { n: 'VTV', days: vtvDays },
      { n: 'Seguro', days: _d(mv.seguro?.fechaVencimiento) },
      { n: 'Registro', days: _d(mv.vencimientoRegistro) },
      { n: 'DNI', days: _d(mv.vencimientoDNI) },
      { n: 'Matafuego', days: _d(mv.matafuego?.fechaVto) }
    ];
    const docsOk = docs.filter(x => x.days !== null && x.days > 30).length;
    const docsCell = `
      <div class="flex items-center gap-1.5" title="${docsOk} de 5 al día — ${docs.map(x => x.n + ': ' + (x.days === null ? 'sin cargar' : x.days <= 0 ? 'vencido' : x.days + 'd')).join(' · ')}">
        ${docs.map(x => {
          if (x.days === null) return `<span class="w-2 h-2 rounded-full" style="background: transparent; box-shadow: inset 0 0 0 1.5px var(--bd-strong);"></span>`;
          if (x.days <= 0) return `<span class="w-2 h-2 rounded-full" style="background: var(--dan);"></span>`;
          if (x.days <= 30) return `<span class="w-2 h-2 rounded-full" style="background: var(--warn);"></span>`;
          return `<span class="w-2 h-2 rounded-full" style="background: var(--ok);"></span>`;
        }).join('')}
        <span class="text-[10px] font-mono t-subtle ml-1">${docsOk}/5</span>
      </div>`;

    return `
      <tr class="border-b border-white/5 hover:bg-[#2563EB]/10 cursor-pointer fade-row${mv.deshabilitado ? ' veh-deshab' : ''}" onclick="rowClick('${v.id}', event)">
        ${checkboxCell}
        <td class="pr-3">${vehCell}</td>
        <td class="pr-3">${tipoCell}</td>
        <td class="pr-3">${empresaCell}</td>
        <td class="pr-3">${vtvCell}</td>
        <td class="pr-3">${docsCell}</td>
        <td class="no-print" onclick="event.stopPropagation()"><div class="row-actions justify-end">${createActionButtons(null, `deleteVehicle('${v.id}')`, `viewVehicle('${v.id}')`)}<button onclick="toggleDeshabilitado('${v.id}')" class="btn-xs ${mv.deshabilitado ? 'btn-success' : 'btn-amber'}" title="${mv.deshabilitado ? 'Reactivar' : 'Deshabilitar'}">${mv.deshabilitado ? '↩' : '✕'}</button></div></td>
      </tr>`;
  }).join('');
}

function renderVehicleCards(vehicles) {
  const grid = document.getElementById('vehiculos-card-grid');
  if (!grid) return;

  const admin = isAdmin();

  if (vehicles.length === 0) {
    grid.innerHTML = '<div class="col-span-full text-center py-12 text-[#4a5568]">No hay vehículos registrados</div>';
    return;
  }

  grid.innerHTML = vehicles.map(v => {
    const mv = fmap(v);
    const checked = selectedIds.has(v.id);

    let vtvBadge = '';
    const venc = fechaParaInput(mv.vtv?.fechaVencimiento);
    if (venc && !isNaN(venc.getTime())) {
      const hoy = new Date();
      const dias = Math.ceil((venc - hoy) / (1000 * 60 * 60 * 24));
      if (dias < 0) vtvBadge = `<span class="card-badge vtv-expired">VTV vencida</span>`;
      else if (dias <= 30) vtvBadge = `<span class="card-badge vtv-warn">VTV ${dias}d</span>`;
      else vtvBadge = `<span class="card-badge vtv-ok">VTV OK</span>`;
    }

    const trompoBadge = mv.trompo
      ? '<span class="card-badge trompo-yes">Trompo</span>'
      : '';

    // Igual que en la tabla: el deshabilitado se ve grisado, pero sigue listado.
    const deshabBadge = mv.deshabilitado
      ? `<span class="exc__tag exc__tag--deshab" title="No cuenta en ningún informe${mv.deshabilitadoMotivo ? ' — ' + _esc(mv.deshabilitadoMotivo) : ''}">Deshabilitado</span>`
      : '';

    const checkHtml = admin ? `<label class="card-check"><input type="checkbox" class="row-checkbox accent-[#2563EB]" value="${v.id}" ${checked ? 'checked' : ''} onchange="toggleRow('${v.id}', this.checked)"></label>` : '';

    const hasPhoto = !!mv.fotoURL;
    const brandLogo = getBrandLogo(mv.marca);
    const logoHtml = brandLogo
      ? `<div class="card-logo-wrap"><img src="${brandLogo}" alt="${mv.marca}" class="card-logo-img" onerror="this.parentElement.remove()"></div>`
      : '';
    const fallbackBg = `<div class="w-full h-40 bg-gradient-to-br from-[#2563EB]/8 to-[#2563EB]/5 flex items-center justify-center">${logoHtml || truckFallbackSvg}</div>`;

    const fotoHtml = hasPhoto
      ? `<div class="relative w-full h-40">
           <img src="${mv.fotoURL}" alt="${mv.patente}" class="w-full h-40 object-cover" onerror="handlePhotoError(this, '${brandLogo}')">
         </div>`
      : fallbackBg;

    return `
      <div class="vehicle-card fade-row${mv.deshabilitado ? ' veh-deshab' : ''}" onclick="rowClick('${v.id}', event)">
        ${checkHtml}
        ${fotoHtml}
        <div class="vehicle-card-header">
          <div>
            <div class="card-patente">${mv.patente || '—'}</div>
            <div class="card-marca-modelo">${mv.marca || ''} ${mv.modelo || ''}</div>
          </div>
          <div class="card-interno">${mv.interno || '—'}</div>
        </div>
        <div class="vehicle-card-body">
          <div class="flex items-center gap-2 flex-wrap mb-2">
            ${vtvBadge}
            ${trompoBadge}
            ${deshabBadge}
            ${mv.tipo ? `<span class="card-detail"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>${mv.tipo}</span>` : ''}
          </div>
          <div class="flex flex-col gap-1">
            ${mv.centroTrabajo ? `<div class="card-detail"><svg class="w-3 h-3 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>${mv.centroTrabajo}</div>` : ''}
            ${mv.empresa ? `<div class="card-detail"><svg class="w-3 h-3 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>${mv.empresa}</div>` : ''}
            ${mv.kilometraje ? `<div class="card-detail"><svg class="w-3 h-3 text-[#00E5FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>${Number(mv.kilometraje).toLocaleString('es-AR')} km</div>` : ''}
            ${mv.nroBet ? `<div class="card-detail"><svg class="w-3 h-3 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>BET: ${mv.nroBet}</div>` : ''}
          </div>
        </div>
        <div class="vehicle-card-footer">
          <span class="text-xs text-[#4a5568]">${mv.año || ''}</span>
          <div class="card-actions" onclick="event.stopPropagation()">
            ${admin ? `<button onclick="checkTituloFromCard('${(mv.patente || '').replace(/'/g, "\\'")}')" title="Título de propiedad" class="card-titulo-btn hidden">
              <svg class="w-4 h-4 text-[#00E5FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </button>` : ''}
            <button onclick="viewVehicle('${v.id}')" title="Ver detalle">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
            ${admin ? `<button onclick="deleteVehicle('${v.id}')" title="Eliminar">
              <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  checkAllTitulos();
}

function checkTituloFromCard(patente) {
  if (!patente) return showToast('Vehículo sin patente', 'error');
  fetch('/titulos/' + encodeURIComponent(patente) + '.pdf', { method: 'HEAD' })
    .then(r => {
      if (r.ok) window.open('/titulos/' + encodeURIComponent(patente) + '.pdf', '_blank');
      else showToast('No hay título disponible para ' + patente, 'info');
    })
    .catch(() => showToast('Error al verificar título', 'error'));
}

function checkAllTitulos() {
  document.querySelectorAll('.card-titulo-btn').forEach(btn => {
    const patente = btn.getAttribute('onclick').match(/'([^']+)'/)?.[1];
    if (!patente) return;
    fetch('/titulos/' + encodeURIComponent(patente) + '.pdf', { method: 'HEAD' })
      .then(r => { if (r.ok) btn.classList.remove('hidden'); });
  });
}

function rowClick(id, event) {
  if (event.target.type === 'checkbox') return;
  viewVehicle(id);
}

async function toggleDeshabilitado(id) {
  const v = allVehicles.find(x => x.id === id);
  if (!v) return;
  const nuevo = !v.deshabilitado;
  try {
    await db.collection('vehicles').doc(id).update({
      deshabilitado: nuevo,
      deshabilitadoAt: nuevo ? firebase.firestore.FieldValue.serverTimestamp() : firebase.firestore.FieldValue.delete(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast(nuevo ? 'Vehículo deshabilitado' : 'Vehículo reactivado');
  } catch (e) {
    showToast('Error: ' + e.message);
  }
}

function toggleRow(id, checked) {
  if (checked) selectedIds.add(id);
  else selectedIds.delete(id);
  updateBulkBar();
  const all = document.querySelectorAll('.row-checkbox');
  const allChecked = all.length > 0 && [...all].every(cb => cb.checked);
  document.getElementById('select-all').checked = allChecked;
}

function toggleSelectAll(checked) {
  document.querySelectorAll('.row-checkbox').forEach(cb => {
    cb.checked = checked;
    if (checked) selectedIds.add(cb.value);
    else selectedIds.delete(cb.value);
  });
  updateBulkBar();
}

function updateBulkBar() {
  const bar = document.getElementById('bulk-bar');
  const count = document.getElementById('bulk-count');
  if (!bar || !count) return;
  count.textContent = selectedIds.size;
  bar.classList.toggle('hidden', selectedIds.size === 0);
}

function deleteSelectedVehicles() {
  if (!selectedIds.size) return;
  const ids = [...selectedIds];
  deleteMultipleWithBackup('vehicles', ids, 'Vehículo').then(() => {
    selectedIds.clear();
    document.getElementById('select-all').checked = false;
    updateBulkBar();
  });
}

function hasTrompo(v) {
  return v.trompo === true;
}

function applyFilters() {
  const search = normStr(document.getElementById('search-vehiculo').value);
  const marca = document.getElementById('filter-marca').value;
  const tipo = document.getElementById('filter-tipo').value;
  const subtipo = document.getElementById('filter-subtipo').value;
  const centro = document.getElementById('filter-centro').value;
  const empresa = document.getElementById('filter-empresa').value;
  const estado = document.getElementById('filter-estado')?.value || '';
  // Los deshabilitados NO salen de la lista (el usuario los tiene que ver para
  // poder reactivarlos), pero este filtro es cómodo para no contarlos a mano.
  const soloDeshab = document.getElementById('filter-deshabilitado')?.value || '';
  const trompoFilterLocal = trompoFilter;

  let filtered = allVehicles;
  if (search) {
    filtered = filtered.filter(v =>
      normStr(v.patente).includes(search) ||
      normStr(v.marca).includes(search) ||
      normStr(v.modelo).includes(search) ||
      normStr(v.interno || v.numeroInterno).includes(search) ||
      normStr(v.tipo).includes(search) ||
      normStr(v.subtipo).includes(search) ||
      normStr(v.centroTrabajo).includes(search) ||
      normStr(v.empresa).includes(search) ||
      normStr(v.nroBet).includes(search)
    );
  }
  if (marca) filtered = filtered.filter(v => (v.marca || '') === marca);
  if (tipo) filtered = filtered.filter(v => (v.tipo || '') === tipo);
  if (subtipo) filtered = filtered.filter(v => (v.subtipo || '') === subtipo);
  if (centro) filtered = filtered.filter(v => (v.centroTrabajo || '') === centro);
  if (empresa) filtered = filtered.filter(v => (v.empresa || '') === empresa);
  if (estado) filtered = filtered.filter(v => (v.estadoGeneral === 'Baja' || v.estado === 'Baja' ? 'Baja' : 'Activo') === estado);
  if (soloDeshab === 'no') filtered = filtered.filter(v => v.deshabilitado !== true);
  if (soloDeshab === 'si') filtered = filtered.filter(v => v.deshabilitado === true);
  if (trompoFilterLocal === 'yes') filtered = filtered.filter(v => hasTrompo(v));
  if (trompoFilterLocal === 'no') filtered = filtered.filter(v => !hasTrompo(v));

  document.getElementById('filter-count').textContent = filtered.length;
  document.getElementById('total-vehicles').textContent = filtered.length;
  updateActiveFiltersCount();

  filtered.sort((a, b) => {
    let va = a[sortField] ?? '';
    let vb = b[sortField] ?? '';
    if (sortField === 'marca') { va = `${a.marca || ''} ${a.modelo || ''}`.trim(); vb = `${b.marca || ''} ${b.modelo || ''}`.trim(); }
    if (sortField === 'kilometraje') { va = Number(va) || 0; vb = Number(vb) || 0; }
    if (sortField === 'año') { va = Number(va) || 0; vb = Number(vb) || 0; }
    if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  renderVehicles(filtered);
}

function sortBy(field) {
  if (sortField === field) {
    sortDir = sortDir === 'asc' ? 'desc' : 'asc';
  } else {
    sortField = field;
    sortDir = 'asc';
  }
  document.querySelectorAll('.sort-arrow').forEach(el => {
    el.textContent = '';
    el.classList.remove('text-[#2563EB]');
  });
  const activeArrow = document.querySelector(`.sort-arrow[data-field="${field}"]`);
  if (activeArrow) {
    activeArrow.textContent = sortDir === 'asc' ? '▲' : '▼';
    activeArrow.classList.add('text-[#2563EB]');
  }
  applyFilters();
}

function resetFilters() {
  document.getElementById('search-vehiculo').value = '';
  document.getElementById('filter-marca').value = '';
  document.getElementById('filter-tipo').value = '';
  document.getElementById('filter-subtipo').value = '';
  document.getElementById('filter-centro').value = '';
  document.getElementById('filter-empresa').value = '';
  if (document.getElementById('filter-estado')) document.getElementById('filter-estado').value = '';
  if (document.getElementById('filter-deshabilitado')) document.getElementById('filter-deshabilitado').value = '';
  trompoFilter = 'all';
  document.querySelectorAll('[data-trompo-filter]').forEach((btn, i) => {
    btn.classList.remove('bg-[#2563EB]/30', 'text-[#ffffff]');
    btn.classList.add('text-[#8b9bb4]', 'hover:text-[#ffffff]', 'hover:bg-[#2563EB]/10');
    if (i === 0) {
      btn.classList.add('bg-[#2563EB]/30', 'text-[#ffffff]');
      btn.classList.remove('text-[#8b9bb4]', 'hover:text-[#ffffff]', 'hover:bg-[#2563EB]/10');
    }
  });
  applyFilters();
}

function populateFilterDropdowns() {
  const uniqueValues = (field) => [...new Set(allVehicles.map(v => v[field]).filter(Boolean))].sort();

  populateSelect('filter-marca', 'Todas', uniqueValues('marca'));
  populateSelect('filter-tipo', 'Todos', uniqueValues('tipo'));
  populateSelect('filter-subtipo', 'Todos', uniqueValues('subtipo'));
  populateSelect('filter-centro', 'Todos', uniqueValues('centroTrabajo'));
  populateSelect('filter-empresa', 'Todas', uniqueValues('empresa'));
  populateDatalist('v-marca-list', uniqueValues('marca'), ['Mercedes Benz','Scania','Volvo','Iveco','Volkswagen','Ford','Chevrolet','Toyota','Fiat','Renault','Nissan','JCB','Caterpillar','Komatsu','Hyundai','New Holland','John Deere','Case','Terex','Agrale','Randon']);
  populateDatalist('v-tipo-list', uniqueValues('tipo'), ['Camión volcador','mixer','hormigonera','cisterna','jaula','playo','regador','chasis','Auto','Camioneta','Grua','Utilitario','Carga','Cargadora frontal','Retroexcavadora','Motoniveladora','Excavadora','Minicargadora','Rodillo','Acoplado','Semirremolque','Montacarga','Tolva','Achelo','Camion','Pala mecánica']);
}

function populateSelect(id, defaultLabel, values) {
  const sel = document.getElementById(id);
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = `<option value="" class="bg-[#0a0e17]">${defaultLabel}</option>` +
    values.map(v => `<option value="${v}" class="bg-[#0a0e17]">${v}</option>`).join('');
  if (prev && values.includes(prev)) sel.value = prev;
}

function populateDatalist(id, values, defaults = []) {
  const dl = document.getElementById(id);
  if (!dl) return;
  const all = [...new Set([...(defaults || []), ...(values || [])].filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  dl.innerHTML = all.map(v => `<option value="${String(v).replace(/"/g, '&quot;')}"></option>`).join('');
}

function openVehicleModal(vehicleId = null) {
  if (!isAdmin()) return;
  editingVehicleId = vehicleId;
  document.getElementById('form-vehiculo').reset();
  document.getElementById('vehiculo-id').value = '';
  document.getElementById('modal-vehiculo-title').textContent = 'Nuevo Vehículo';
  document.getElementById('multas-container').innerHTML = '<div class="text-sm text-gray-400 italic">Sin multas registradas</div>';
  document.getElementById('documentos-container').innerHTML = '<div class="text-sm text-gray-400 italic">Sin documentos adjuntos</div>';
  document.getElementById('v-deshabilitado').checked = false;
  document.getElementById('v-deshabilitado-motivo').value = '';
  toggleMotivoDeshabilitado();

  if (vehicleId) {
    const raw = allVehicles.find(x => x.id === vehicleId);
    if (!raw) return;
    const v = fmap(raw);
    document.getElementById('modal-vehiculo-title').textContent = 'Editar Vehículo';
    document.getElementById('vehiculo-id').value = vehicleId;
    document.getElementById('v-patente').value = v.patente;
    document.getElementById('v-interno').value = v.interno;
    document.getElementById('v-interno').readOnly = true;
    document.getElementById('v-marca').value = v.marca || '';
    document.getElementById('v-modelo').value = v.modelo;
    document.getElementById('v-anio').value = v.año;
    document.getElementById('v-chasis').value = v.chasis;
    document.getElementById('v-numeroMotor').value = v.numeroMotor;
    document.getElementById('v-nroBet').value = v.nroBet || '';
    document.getElementById('v-capacidadCarga').value = v.capacidadCarga || '';
    document.getElementById('v-trompo').checked = v.trompo;
    document.getElementById('v-trompo-fields').classList.toggle('hidden', !v.trompo);
    document.getElementById('v-marcaTrompo').value = v.marcaTrompo || '';
    document.getElementById('v-serieTrompo').value = v.serieTrompo || '';
    document.getElementById('v-modeloTrompo').value = v.modeloTrompo || '';
    document.getElementById('v-cargaM3Trompo').value = v.cargaM3Trompo || '';
    document.getElementById('v-tipo').value = v.tipo || '';
    document.getElementById('v-subtipo').value = v.subtipo || '';
    document.getElementById('v-kilometraje').value = v.kilometraje;
    setDateField('v-vtvFechaRealizacion', v.vtv?.fechaRealizacion || null);
    setDateField('v-vencimientoVTV', v.vtv?.fechaVencimiento || v.vencimientoVTV || null);
    document.getElementById('v-vtvCosto').value = v.vtv?.costo || '';
    document.getElementById('v-vtvCentro').value = v.vtv?.centroMedicion || '';
    document.getElementById('v-vtvResultado').value = v.vtv?.resultado || 'Pendiente';
    document.getElementById('v-seguroCompania').value = v.seguro?.compania || v.seguro?.compañía || '';
    document.getElementById('v-seguroPoliza').value = v.seguro?.poliza || '';
    document.getElementById('v-seguroTipo').value = v.seguro?.tipo || '';
    setDateField('v-seguroVencimiento', v.seguro?.fechaVencimiento || null);
    document.getElementById('v-seguroCosto').value = v.seguro?.costo || '';
    document.getElementById('v-matafuegoEstado').value = v.matafuego?.estado || 'Sin Matafuego';
    setDateField('v-matafuegoFechaControl', v.matafuego?.fechaControl || null);
    setDateField('v-matafuegoFechaVto', v.matafuego?.fechaVto || null);
    document.getElementById('v-proximoServiceKm').value = v.proximoServiceKm || '';
    setDateField('v-proximoServiceFecha', v.proximoServiceFecha);
    document.getElementById('v-centroTrabajo').value = v.centroTrabajo;
    document.getElementById('v-chofer').value = v.chofer || '';
    document.getElementById('v-dni').value = v.dni || '';
    setDateField('v-vencimientoDNI', v.vencimientoDNI || null);
    document.getElementById('v-registro').value = v.registro || '';
    setDateField('v-vencimientoRegistro', v.vencimientoRegistro || null);
    document.getElementById('v-observaciones').value = v.observaciones;
    document.getElementById('v-foto').value = v.fotoURL;
    document.getElementById('v-deshabilitado').checked = v.deshabilitado;
    document.getElementById('v-deshabilitado-motivo').value = v.deshabilitadoMotivo || '';
    toggleMotivoDeshabilitado();

    if (v.multas.length) {
      document.getElementById('multas-container').innerHTML = '';
      v.multas.forEach(m => addMultaRow(m));
    }
    if (v.documentos.length) {
      document.getElementById('documentos-container').innerHTML = '';
      v.documentos.forEach(d => addDocumentoRow(d));
    }
  }

  showModal('modal-vehiculo');
}

// El campo "motivo" solo aparece cuando la casilla está marcada.
function toggleMotivoDeshabilitado() {
  const wrap = document.getElementById('v-deshabilitado-motivo-wrap');
  if (wrap) wrap.classList.toggle('hidden', !document.getElementById('v-deshabilitado').checked);
}
document.getElementById('v-deshabilitado')?.addEventListener('change', toggleMotivoDeshabilitado);

function fechaParaInput(val) {
  if (val == null || val === '') return null;
  if (typeof val.toDate === 'function') return val.toDate();
  if (typeof val === 'object' && typeof val.seconds === 'number') {
    return new Date(val.seconds * 1000 + Math.floor((val.nanoseconds || 0) / 1e6));
  }
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  if (typeof val === 'string') {
    const s = val.trim();
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], 12, 0, 0);
    m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0);
  }
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

function fmtDDMMYYYY(d) {
  if (!d || isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function inputFechaTexto(el) {
  if (!el) return null;
  if (el.type === 'date') {
    el.type = 'text';
    el.inputMode = 'numeric';
    el.placeholder = 'dd/mm/aaaa';
  }
  return el;
}

function setDateField(id, val) {
  const el = inputFechaTexto(document.getElementById(id));
  if (!el) return;
  const d = fechaParaInput(val);
  el.value = fmtDDMMYYYY(d);
}

function closeVehicleModal() {
  hideModal('modal-vehiculo');
  editingVehicleId = null;
}

function getDateValue(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const d = fechaParaInput(el.value);
  return d ? firebase.firestore.Timestamp.fromDate(d) : null;
}

function collectMultas() {
  const rows = document.querySelectorAll('#multas-container .multa-row');
  return Array.from(rows).map(row => ({
    fecha: row.querySelector('.multa-fecha')?.value || '',
    importe: parseFloat(row.querySelector('.multa-importe')?.value) || 0,
    concepto: row.querySelector('.multa-concepto')?.value || '',
    pagado: row.querySelector('.multa-pagado')?.checked || false
  }));
}

function collectDocumentos() {
  const rows = document.querySelectorAll('#documentos-container .documento-row');
  return Array.from(rows).map(row => ({
    tipo: row.querySelector('.doc-tipo')?.value || '',
    fechaVencimiento: row.querySelector('.doc-fecha')?.value || '',
    archivoURL: row.querySelector('.doc-url')?.value || ''
  }));
}

async function saveVehicle(e) {
  e.preventDefault();
  if (!isAdmin()) return;

  const id = document.getElementById('vehiculo-id').value;
  const isNew = !id;

  const data = {
    patente: document.getElementById('v-patente').value.trim().toUpperCase(),
    marca: document.getElementById('v-marca').value,
    modelo: document.getElementById('v-modelo').value.trim(),
    año: parseInt(document.getElementById('v-anio').value) || null,
    chasis: document.getElementById('v-chasis').value.trim() || '',
    numeroMotor: document.getElementById('v-numeroMotor').value.trim() || '',
    nroBet: document.getElementById('v-nroBet').value.trim() || '',
    capacidadCarga: parseFloat(document.getElementById('v-capacidadCarga').value) || null,
    trompo: document.getElementById('v-trompo').checked,
    marcaTrompo: document.getElementById('v-trompo').checked ? (document.getElementById('v-marcaTrompo').value.trim() || null) : null,
    serieTrompo: document.getElementById('v-trompo').checked ? (document.getElementById('v-serieTrompo').value.trim() || null) : null,
    modeloTrompo: document.getElementById('v-trompo').checked ? (document.getElementById('v-modeloTrompo').value.trim() || null) : null,
    cargaM3Trompo: document.getElementById('v-trompo').checked ? (document.getElementById('v-cargaM3Trompo').value.trim() || null) : null,
    tipo: document.getElementById('v-tipo').value,
    subtipo: document.getElementById('v-subtipo').value,
    kilometraje: parseInt(document.getElementById('v-kilometraje').value) || 0,
    vtv: {
      fechaRealizacion: getDateValue('v-vtvFechaRealizacion'),
      fechaVencimiento: getDateValue('v-vencimientoVTV'),
      costo: parseFloat(document.getElementById('v-vtvCosto').value) || null,
      centroMedicion: document.getElementById('v-vtvCentro').value.trim() || '',
      resultado: document.getElementById('v-vtvResultado').value || 'Pendiente'
    },
    seguro: {
      compania: document.getElementById('v-seguroCompania').value.trim() || '',
      poliza: document.getElementById('v-seguroPoliza').value.trim() || '',
      tipo: document.getElementById('v-seguroTipo').value || '',
      fechaVencimiento: getDateValue('v-seguroVencimiento'),
      costo: parseFloat(document.getElementById('v-seguroCosto').value) || null
    },
    matafuego: {
      estado: document.getElementById('v-matafuegoEstado').value || 'Sin Matafuego',
      fechaControl: getDateValue('v-matafuegoFechaControl'),
      fechaVto: getDateValue('v-matafuegoFechaVto')
    },
    centroTrabajo: document.getElementById('v-centroTrabajo').value,
    chofer: document.getElementById('v-chofer').value.trim() || '',
    dni: document.getElementById('v-dni').value.trim() || '',
    vencimientoDNI: getDateValue('v-vencimientoDNI'),
    registro: document.getElementById('v-registro').value.trim() || '',
    vencimientoRegistro: getDateValue('v-vencimientoRegistro'),
    empresa: document.getElementById('v-empresa').value.trim() || '',
    observaciones: document.getElementById('v-observaciones').value.trim() || '',
    fotoURL: document.getElementById('v-foto').value.trim() || '',
    multas: collectMultas(),
    documentos: collectDocumentos(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (!data.patente) {
    showToast('La patente es obligatoria', 'error');
    return;
  }

  /* Deshabilitado: conserva todos los datos pero lo saca de todos los informes
     (lo aplica el backend, el dashboard y los scripts de Excel). El motivo es
     opcional; deshabilitadoAt solo se toca cuando el estado cambia, para que
     guardar cualquier otro campo no pise la fecha real del cambio. */
  const deshab = document.getElementById('v-deshabilitado').checked;
  const motivo = document.getElementById('v-deshabilitado-motivo').value.trim();
  data.deshabilitado = deshab;
  if (deshab) {
    if (motivo) data.deshabilitadoMotivo = motivo;
  } else if (!isNew) {
    data.deshabilitadoMotivo = firebase.firestore.FieldValue.delete();
  }

  try {
    showLoading(true);
    if (isNew) {
      const dup = await db.collection('vehicles').where('patente', '==', data.patente).get();
      if (!dup.empty) {
        showToast('Ya existe un vehículo con esa patente', 'error');
        return;
      }
      const seq = await getNextVehicleNumber();
      data.interno = seq.formatted;
      data.fechaAlta = firebase.firestore.FieldValue.serverTimestamp();
      data.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db.collection('vehicles').add(data);
      showToast(`Vehículo creado exitosamente — N° Interno: ${seq.formatted}`);
    } else {
      data.interno = document.getElementById('v-interno').value.trim();
      // deshabilitadoAt solo se toca cuando el estado cambia: si no, cada
      // guardado de cualquier otro campo dejaría la fecha de siempre vieja.
      const previo = allVehicles.find(x => x.id === id);
      const antes = previo && previo.deshabilitado === true;
      if (antes !== data.deshabilitado) {
        data.deshabilitadoAt = firebase.firestore.FieldValue.serverTimestamp();
      } else {
        delete data.deshabilitadoAt;
      }
      await db.collection('vehicles').doc(id).update(data);
      showToast(data.deshabilitado
        ? 'Vehículo actualizado — queda deshabilitado (no cuenta en los informes)'
        : 'Vehículo actualizado exitosamente');
    }
    closeVehicleModal();
  } catch (error) {
    showToast('Error al guardar: ' + error.message, 'error');
  } finally {
    showLoading(false);
  }
}

function addMultaRow(multa) {
  const container = document.getElementById('multas-container');
  const emptyMsg = container.querySelector('.italic');
  if (emptyMsg) emptyMsg.remove();

  const row = document.createElement('div');
  row.className = 'multa-row flex flex-wrap items-end gap-2 p-2 bg-red-900/20 rounded-lg';
  row.innerHTML = `
    <div class="flex-1 min-w-[120px]">
      <label class="block text-xs text-[#8b9bb4] mb-1">Fecha</label>
      <input type="date" class="multa-fecha w-full px-2 py-1.5 input-neon rounded text-sm bg-[#0a0e17]/50 border border-[#2563EB]/20 text-[#ffffff]" value="${multa?.fecha || ''}">
    </div>
    <div class="w-28">
      <label class="block text-xs text-[#8b9bb4] mb-1">Importe ($)</label>
      <input type="number" class="multa-importe w-full px-2 py-1.5 input-neon rounded text-sm bg-[#0a0e17]/50 border border-[#2563EB]/20 text-[#ffffff]" value="${multa?.importe || ''}" step="0.01">
    </div>
    <div class="flex-[2] min-w-[150px]">
      <label class="block text-xs text-[#8b9bb4] mb-1">Concepto</label>
      <input type="text" class="multa-concepto w-full px-2 py-1.5 input-neon rounded text-sm bg-[#0a0e17]/50 border border-[#2563EB]/20 text-[#ffffff]" value="${multa?.concepto || ''}" placeholder="Exceso de velocidad">
    </div>
    <div class="flex items-center gap-1 pb-1.5">
      <input type="checkbox" class="multa-pagado" ${multa?.pagado ? 'checked' : ''}>
      <label class="text-xs text-[#8b9bb4]">Pagado</label>
    </div>
    <button type="button" onclick="this.closest('.multa-row').remove()" class="pb-1.5 text-red-400 hover:text-red-300">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
    </button>`;

  container.appendChild(row);
}

function addDocumentoRow(doc) {
  const container = document.getElementById('documentos-container');
  const emptyMsg = container.querySelector('.italic');
  if (emptyMsg) emptyMsg.remove();

  const row = document.createElement('div');
  row.className = 'documento-row flex flex-wrap items-end gap-2 p-2 bg-teal-900/20 rounded-lg';
  row.innerHTML = `
    <div class="flex-1 min-w-[120px]">
      <label class="block text-xs text-[#8b9bb4] mb-1">Tipo</label>
      <select class="doc-tipo w-full px-2 py-1.5 border border-[#2563EB]/20 rounded text-sm bg-[#0a0e17]/50 text-[#ffffff]">
        <option value="">Seleccionar...</option>
        <option value="VTV" ${doc?.tipo === 'VTV' ? 'selected' : ''}>VTV</option>
        <option value="Cédula" ${doc?.tipo === 'Cédula' ? 'selected' : ''}>Cédula</option>
        <option value="Seguro" ${doc?.tipo === 'Seguro' ? 'selected' : ''}>Seguro</option>
        <option value="Habilitación" ${doc?.tipo === 'Habilitación' ? 'selected' : ''}>Habilitación</option>
        <option value="Otro" ${doc?.tipo === 'Otro' ? 'selected' : ''}>Otro</option>
      </select>
    </div>
    <div class="w-36">
      <label class="block text-xs text-[#8b9bb4] mb-1">Vencimiento</label>
      <input type="date" class="doc-fecha w-full px-2 py-1.5 border border-[#2563EB]/20 rounded text-sm bg-[#0a0e17]/50 text-[#ffffff]" value="${doc?.fechaVencimiento || ''}">
    </div>
    <div class="flex-[2] min-w-[180px]">
      <label class="block text-xs text-[#8b9bb4] mb-1">Archivo URL</label>
      <input type="url" class="doc-url w-full px-2 py-1.5 border border-[#2563EB]/20 rounded text-sm bg-[#0a0e17]/50 text-[#ffffff]" value="${doc?.archivoURL || ''}" placeholder="https://storage.googleapis.com/...">
    </div>
    <button type="button" onclick="this.closest('.documento-row').remove()" class="pb-1.5 text-red-400 hover:text-red-300">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
    </button>`;

  container.appendChild(row);
}

async function deleteVehicle(id) {
  await deleteWithBackup('vehicles', id, 'Vehículo');
}

function viewVehicle(id) {
  window.location.href = `/vehicle/${id}`;
}

/* ───────── CSV Import ───────── */

function openCsvImport() {
  document.getElementById('import-menu')?.classList.add('hidden');
  csvValidatedData = [];
  document.getElementById('csv-file-input').value = '';
  document.getElementById('csv-import-preview').innerHTML = '';
  document.getElementById('btn-execute-csv').classList.add('hidden');
  showModal('modal-csv-import');
}

function closeCsvImport() {
  hideModal('modal-csv-import');
}

function downloadCsvTemplate() {
  const headers = ['patente','interno','marca','modelo','año','chasis','numeroMotor','nroBet','tipo','subtipo','capacidadCarga','trompo','marcaTrompo','serieTrompo','modeloTrompo','cargaM3Trompo','kilometraje','vtvFechaRealizacion','vtvVencimiento','vtvCosto','vtvCentro','vtvResultado','seguroCompania','seguroPoliza','seguroTipo','seguroVencimiento','seguroCosto','chofer','dni','vencimientoDNI','registro','vencimientoRegistro','empresa','centroTrabajo','observaciones'];
  const sample = ['ABC123','V001','Mercedes Benz','Atego 1718','2022','9BM1234567890ABC','Motor XYZ-12345','BET-500','mixer','Indumix','25000','Si','Marina','ST-12345','Modelo X','8 M3','158000','2026-03-15','2026-08-31','25000','Campana','Aprobado','Rivadavia Seguros','POL-2024-12345','Todo Riesgo','2026-09-30','120000','Juan Pérez','30123456','2030-12-31','REG-2024-001','2028-06-30','FRAFIL SRL','Lujan','Último cambio de cubiertas a los 140.000 km'];
  const BOM = '\uFEFF';
  const csv = BOM + headers.join(',') + '\n' + sample.join(',') + '\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'plantilla_vehiculos.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

async function downloadExcelTemplate() {
  try {
    const resp = await fetch('/api/vehicles/template/excel', { headers: await getAuthHeaders() });
    if (!resp.ok) throw new Error('Error al descargar plantilla');
    const blob = await resp.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'plantilla_vehiculos.xlsx';
    link.click();
    URL.revokeObjectURL(link.href);
  } catch (e) {
    showToast('Error al descargar plantilla Excel: ' + e.message, 'error');
  }
}
function parseVehicleRows(rows) {
  const errors = [];
  const valid = [];
  const seen = new Set();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const idx = i + 2;
    const rowErrors = [];

    const patente = (row.patente || '').toString().trim().toUpperCase();
    const interno = (row.interno || '').toString().trim();
    const marca = (row.marca || '').toString().trim();
    const modelo = (row.modelo || '').toString().trim();
    const año = parseInt(row.año);
    const chasis = (row.chasis || '').toString().trim();
    const numeroMotor = (row.numeroMotor || '').toString().trim();
    const nroBet = (row.nroBet || '').toString().trim();
    const tipo = (row.tipo || '').toString().trim();
    const subtipo = (row.subtipo || '').toString().trim();
    const empresa = (row.empresa || '').toString().trim();

    // Skip completely empty rows
    if (!patente && !interno && !marca && !modelo && !chasis && !numeroMotor && !tipo && !subtipo) continue;

    if (!patente) rowErrors.push('patente requerida');
    if (!marca) rowErrors.push('marca requerida');
    if (!modelo) rowErrors.push('modelo requerido');
    if (!año) rowErrors.push('año requerido');
    if (!chasis) rowErrors.push('chasis requerido');
    if (!tipo) rowErrors.push('tipo requerido');

    if (patente && (patenteSet.has(patente) || seen.has(patente))) rowErrors.push('patente duplicada');
    if (patente) seen.add(patente);

    if (rowErrors.length) {
      errors.push({ fila: idx, patente: patente || '(sin patente)', errores: rowErrors.join(', ') });
    } else {
      valid.push({
        patente, interno, marca, modelo, año, chasis, numeroMotor, nroBet, tipo, subtipo,
        capacidadCarga: parseFloat(row.capacidadCarga) || null,
        trompoRaw: (row.trompoRaw || '').toString().trim(),
        marcaTrompo: (row.marcaTrompo || '').toString().trim(),
        serieTrompo: (row.serieTrompo || '').toString().trim(),
        modeloTrompo: (row.modeloTrompo || '').toString().trim(),
        cargaM3Trompo: (row.cargaM3Trompo || '').toString().trim(),
        kilometraje: parseFloat(row.kilometraje) || 0,
        vtvFechaRealizacion: row.vtvFechaRealizacion || '',
        vtvVencimiento: row.vtvVencimiento || '',
        vtvCosto: parseFloat(row.vtvCosto) || null,
        vtvCentro: (row.vtvCentro || '').toString().trim(),
        vtvResultado: (row.vtvResultado || 'Pendiente').toString().trim(),
        seguroCompania: (row.seguroCompania || '').toString().trim(),
        seguroPoliza: (row.seguroPoliza || '').toString().trim(),
        seguroTipo: (row.seguroTipo || '').toString().trim(),
        seguroVencimiento: row.seguroVencimiento || '',
        seguroCosto: parseFloat(row.seguroCosto) || null,
        chofer: (row.chofer || '').toString().trim(),
        dni: (row.dni || '').toString().trim(),
        vencimientoDNI: row.vencimientoDNI || '',
        registro: (row.registro || '').toString().trim(),
        vencimientoRegistro: row.vencimientoRegistro || '',
        empresa: (row.empresa || '').toString().trim(),
        centroTrabajo: (row.centroTrabajo || '').toString().trim(),
        observaciones: (row.observaciones || '').toString().trim()
      });
    }
  }
  return { errors, valid };
}

function showVehicleImportResult(result) {
  const { errors, valid } = result;
  const preview = document.getElementById('csv-import-preview');
  let html = '';

  if (errors.length) {
    html += `<div class="p-3 bg-red-900/30 rounded-lg text-sm text-red-400 mb-3">
      <strong>${errors.length} error(es):</strong>
      <ul class="mt-1 list-disc pl-4">${errors.map(e => `<li>Fila ${e.fila} (${e.patente}): ${e.errores}</li>`).join('')}</ul>
    </div>`;
  }

  if (valid.length) {
    csvValidatedData = valid;
    html += `<div class="p-3 bg-[#1e3a8a]/40 rounded-lg text-sm text-[#00E5FF] mb-3">
      <strong>${valid.length} vehículo(s) válido(s) listos para importar</strong>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-xs">
        <thead><tr class="text-left text-[#8b9bb4] border-b border-white/10">${['Patente','Interno','Marca','Modelo','Tipo'].map(h => `<th class="pb-2 pr-2">${h}</th>`).join('')}</tr></thead>
        <tbody>${valid.slice(0,20).map(v => `<tr class="border-b border-white/5">
          <td class="py-1.5 pr-2">${v.patente}</td>
          <td class="py-1.5 pr-2">${v.interno}</td>
          <td class="py-1.5 pr-2">${v.marca}</td>
          <td class="py-1.5 pr-2">${v.modelo || ''}</td>
          <td class="py-1.5 pr-2">${v.tipo}</td>
        </tr>`).join('')}${valid.length > 20 ? `<tr><td colspan="5" class="py-2 text-[#4a5568]">... y ${valid.length - 20} más</td></tr>` : ''}</tbody>
      </table>
    </div>`;
    document.getElementById('btn-execute-csv').classList.remove('hidden');
  } else {
    document.getElementById('btn-execute-csv').classList.add('hidden');
  }

  if (!html) html = '<div class="p-3 bg-yellow-900/30 rounded-lg text-sm text-yellow-400">No se encontraron datos válidos en el archivo</div>';
  preview.innerHTML = html;
}

function validateCsvImport() {
  try {
    const fileInput = document.getElementById('csv-file-input');
    if (!fileInput || !fileInput.files || !fileInput.files.length) {
      showToast('Seleccioná un archivo CSV o Excel primero', 'error');
      return;
    }

    const file = fileInput.files[0];
    const ext = file.name.split('.').pop().toLowerCase();

    if (typeof Papa === 'undefined' && ext === 'csv') {
      showToast('Error: PapaParse no está cargado. Recargá la página.', 'error');
      return;
    }
    if (typeof XLSX === 'undefined' && ['xlsx', 'xls'].includes(ext)) {
      showToast('Error: La librería XLSX no está cargada. Recargá la página.', 'error');
      return;
    }

    document.getElementById('csv-import-preview').innerHTML = '<div class="text-sm text-[#8b9bb4]">Analizando archivo...</div>';
    document.getElementById('btn-execute-csv').classList.add('hidden');
    csvValidatedData = [];

    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        encoding: 'UTF-8',
        complete: (results) => {
          try {
            if (!results.data || !results.data.length) {
              showToast('El CSV está vacío o no tiene datos válidos', 'error');
              return;
            }
            const result = parseVehicleRows(results.data);
            showVehicleImportResult(result);
          } catch (callbackErr) {
            showToast('Error al procesar CSV: ' + callbackErr.message, 'error');
          }
        },
        error: (err) => {
          showToast('Error al leer el archivo CSV: ' + err.message, 'error');
        }
      });
    } else if (['xlsx', 'xls'].includes(ext)) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          let rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
          if (!rows.length) {
            showToast('El Excel está vacío o no tiene datos válidos', 'error');
            return;
          }
          // Normalize Excel column names to lowercase internal field names
          const headerMap = {
            'id':'interno','patente':'patente','marca':'marca','modelo':'modelo',
            'año':'año','aÃ±o':'año','chasis':'chasis',            'nro motor':'numeroMotor','nro bet':'nroBet',
            'tipo':'tipo','subtipo':'subtipo','capacidad':'capacidadCarga',
            'trompo':'trompoRaw','marca trompo':'marcaTrompo','nro serie trompo':'serieTrompo',
            'modelo trompo':'modeloTrompo','carga m3 trompo':'cargaM3Trompo',
            'kilometraje':'kilometraje',
            'vtv realizacion':'vtvFechaRealizacion','vtv vencimiento':'vtvVencimiento',
            'vtv costo':'vtvCosto','vtv centro':'vtvCentro','vtv resultado':'vtvResultado',
            'seguro compania':'seguroCompania','seguro poliza':'seguroPoliza',
            'seguro tipo':'seguroTipo','seguro vencimiento':'seguroVencimiento',
            'seguro costo':'seguroCosto',
            'conductor':'chofer','chofer':'chofer','dni':'dni','vto dni':'vencimientoDNI',
            'registro':'registro','vto registro':'vencimientoRegistro','empresa':'empresa',
            'centro trabajo':'centroTrabajo','observaciones':'observaciones'
          };
          rows = rows.map(r => {
            const o = {};
            Object.keys(r).forEach(k => {
              const mk = headerMap[k.toLowerCase().trim()] || k.toLowerCase().trim();
              o[mk] = r[k];
            });
            return o;
          });
          const result = parseVehicleRows(rows);
          showVehicleImportResult(result);
        } catch (err) {
          showToast('Error al leer Excel: ' + err.message, 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      document.getElementById('csv-import-preview').innerHTML = '<div class="p-3 bg-red-900/30 rounded-lg text-sm text-red-400">Formato no soportado. Usá archivos .csv, .xlsx o .xls</div>';
    }
  } catch (e) {
    showToast('Error: ' + e.message, 'error');
  }
}

function toTimestamp(val) {
  if (!val && val !== 0) return null;
  let d;
  if (typeof val === 'number') {
    // Excel serial date: days since 1900-01-01
    d = new Date((val - 25569) * 86400 * 1000);
  } else if (val instanceof Date) {
    d = val;
  } else {
    const s = String(val).trim();
    if (!s) return null;
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) d = fechaParaInput(s);
    else d = s.includes('T') ? new Date(s) : new Date(s + 'T00:00:00');
  }
  if (isNaN(d.getTime())) return null;
  return firebase.firestore.Timestamp.fromDate(d);
}

async function executeCsvImport() {
  if (!csvValidatedData.length) return;
  let seq = await getNextVehicleNumber();
  let seqNum = seq.number;
  let maxNum = seqNum - 1;

  // Build items and check for interno conflicts
  const items = [];
  const internosUsar = [];
  for (const row of csvValidatedData) {
    let interno;
    if (row.interno && /^V\d{3}$/i.test(String(row.interno).trim())) {
      interno = String(row.interno).trim().toUpperCase();
    } else {
      interno = `V${String(seqNum).padStart(3, '0')}`;
      seqNum++;
    }
    internosUsar.push(interno);
  }
  // Conflictos 1) contra los vehículos YA existentes en Firestore.
  const existentes = new Set();
  for (let i = 0; i < internosUsar.length; i += 30) {
    const chunk = internosUsar.slice(i, i + 30);
    const snap = await db.collection('vehicles').where('interno', 'in', chunk).get();
    snap.forEach(d => existentes.add(d.data().interno));
  }
  // Conflictos 2) DENTRO del propio lote. Sin esto, un Excel con dos filas que
  // ya traen "V055" escrito no colisiona con nadie en Firestore (todavía no
  // existe) y las dos se guardan con el mismo interno.
  const vistosEnLote = new Map();
  const duplicados = new Map();
  internosUsar.forEach((interno, idx) => {
    if (vistosEnLote.has(interno)) {
      if (!duplicados.has(interno)) duplicados.set(interno, [vistosEnLote.get(interno)]);
      duplicados.get(interno).push(idx);
    } else {
      vistosEnLote.set(interno, idx);
    }
  });

  const conflictos = csvValidatedData
    .map((r, idx) => ({ interno: internosUsar[idx], idx }))
    .filter(({ interno }) => existentes.has(interno));
  if (conflictos.length) {
    const lines = conflictos.map(c => `Ya existe en la base → Fila ${c.idx + 2}: ${c.interno}`);
    showToast(`Conflicto de números de interno:\n${lines.join('\n')}`, 'error');
    return;
  }
  if (duplicados.size) {
    const lines = [...duplicados.entries()]
      .map(([interno, idxs]) => `Filas ${idxs.map(i => i + 2).join(', ')}: ${interno} (repetido en el mismo archivo)`);
    showToast(`Número de interno repetido dentro del archivo:\n${lines.join('\n')}\n\nCorregí el Excel e importá de nuevo.`, 'error');
    return;
  }

  for (let i = 0; i < csvValidatedData.length; i++) {
    const row = csvValidatedData[i];
    const interno = internosUsar[i];
    const m = interno.match(/^V0*(\d+)$/);
    if (m) { const n = parseInt(m[1], 10); if (n > maxNum) maxNum = n; }
    const seguro = {};
    if (row.seguroCompania || row.seguroPoliza || row.seguroVencimiento || row.seguroTipo || row.seguroCosto) {
      seguro.compania = row.seguroCompania || '';
      seguro.poliza = row.seguroPoliza || '';
      seguro.tipo = row.seguroTipo || '';
      seguro.costo = parseFloat(row.seguroCosto) || null;
      seguro.fechaVencimiento = toTimestamp(row.seguroVencimiento);
    }
    items.push({
      patente: row.patente,
      interno,
      marca: row.marca,
      modelo: row.modelo,
      año: row.año,
      chasis: row.chasis,
      numeroMotor: row.numeroMotor || '',
      nroBet: row.nroBet || '',
      tipo: row.tipo,
      subtipo: row.subtipo || '',
      capacidadCarga: row.capacidadCarga || null,
      trompo: parseTrompoRaw(row.trompoRaw),
      marcaTrompo: row.marcaTrompo || null,
      serieTrompo: row.serieTrompo || null,
      modeloTrompo: row.modeloTrompo || null,
      cargaM3Trompo: row.cargaM3Trompo || null,
      kilometraje: row.kilometraje || 0,
      vtv: {
        fechaRealizacion: toTimestamp(row.vtvFechaRealizacion),
        fechaVencimiento: toTimestamp(row.vtvVencimiento),
        costo: row.vtvCosto || null,
        centroMedicion: row.vtvCentro || '',
        resultado: row.vtvResultado || 'Pendiente'
      },
      seguro: Object.keys(seguro).length ? seguro : {},
      chofer: row.chofer || '',
      dni: row.dni || '',
      vencimientoDNI: toTimestamp(row.vencimientoDNI),
      registro: row.registro || '',
      vencimientoRegistro: toTimestamp(row.vencimientoRegistro),
      empresa: row.empresa || '',
      centroTrabajo: row.centroTrabajo || '',
      observaciones: row.observaciones || '',
      fotoURL: '',
      multas: [],
      documentos: [],
      fechaAlta: firebase.firestore.FieldValue.serverTimestamp(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  await batchImport(items, 'csv');
  // Actualiza el counter al máximo realmente usado. Si esto falla NO se puede
  // seguir en silencio: el counter queda atrás y la próxima alta manual deriva
  // del máximo real de los internos, lo que reusa un número ya asignado.
  try {
    await db.collection('counters').doc('vehicles').set({ current: maxNum }, { merge: true });
  } catch (_) {
    showToast(
      `Se importaron los vehículos, pero NO se pudo actualizar el contador de internos (quedó en un valor anterior).\n` +
      `El próximo alta manual podría repetir un número. Recargá la página y avisá si se repite.`,
      'error', 12000);
  }
  csvValidatedData = [];
  document.getElementById('btn-execute-csv').classList.add('hidden');
  document.getElementById('csv-import-preview').innerHTML = '';
  closeCsvImport();
}

/* ───────── Batch Import Engine ───────── */

async function batchImport(items, source) {
  const total = items.length;
  showProgress(0, total, `Importando ${total} vehículos...`);
  document.getElementById('modal-progress').classList.remove('hidden');

  const BATCH_LIMIT = 500;
  let completed = 0;

  try {
    for (let i = 0; i < total; i += BATCH_LIMIT) {
      const chunk = items.slice(i, i + BATCH_LIMIT);
      const batch = db.batch();

      for (const item of chunk) {
        const docRef = db.collection('vehicles').doc();
        batch.set(docRef, item);
      }

      await batch.commit();
      completed += chunk.length;
      showProgress(completed, total, `Importando ${total} vehículos...`);
    }

    document.getElementById('progress-text').textContent = `¡Importación completada! ${total} vehículo(s) agregado(s).`;
    document.getElementById('progress-bar').style.width = '100%';
    document.getElementById('progress-detail').textContent = '';
    document.getElementById('btn-progress-close').classList.remove('hidden');
    showToast(`${total} vehículo(s) importado(s) exitosamente`);
  } catch (error) {
    document.getElementById('progress-text').textContent = 'Error durante la importación';
    document.getElementById('progress-detail').textContent = error.message;
    document.getElementById('btn-progress-close').classList.remove('hidden');
    showToast('Error en importación por lotes: ' + error.message, 'error');
  }
}

/* ───────── Progress ───────── */

function showProgress(current, total, label) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-text').textContent = label || 'Procesando...';
  document.getElementById('progress-detail').textContent = `${current} / ${total}`;
}

function closeProgressModal() {
  hideModal('modal-progress');
  document.getElementById('btn-progress-close').classList.add('hidden');
  document.getElementById('progress-bar').style.width = '0%';
  document.getElementById('progress-detail').textContent = '';
}

/* ───────── Import Menu toggle ───────── */

document.addEventListener('click', (e) => {
  const menu = document.getElementById('import-menu');
  if (menu && !menu.classList.contains('hidden') && !e.target.closest('#import-dropdown')) {
    menu.classList.add('hidden');
  }
});

function toggleImportMenu() {
  const menu = document.getElementById('import-menu');
  if (menu) menu.classList.toggle('hidden');
}

// ═══════════════════════════════════════════════════════════════
// EXPORT MODAL — Field selection + Preview + Excel/CSV/PDF
// ═══════════════════════════════════════════════════════════════

let exportFormat = 'xlsx';

const EXPORT_FIELD_DEFS = [
  { key: 'interno',           label: 'N° Interno',     cat: 'id',  fn: v => v.interno || '' },
  { key: 'patente',           label: 'Patente',        cat: 'id',  fn: v => v.patente || '' },
  { key: 'marca',             label: 'Marca',          cat: 'id',  fn: v => v.marca || '' },
  { key: 'modelo',            label: 'Modelo',         cat: 'id',  fn: v => v.modelo || '' },
  { key: 'anio',              label: 'Año',            cat: 'id',  fn: v => v.anio || v.año || '' },
  { key: 'tipo',              label: 'Tipo',           cat: 'id',  fn: v => v.tipo || '' },
  { key: 'subtipo',           label: 'Subtipo',        cat: 'id',  fn: v => v.subtipo || '' },
  { key: 'trompo',            label: 'Trompo',         cat: 'id',  fn: v => v.trompo ? 'Si' : 'No' },
  { key: 'nroBet',            label: 'Nro BET',        cat: 'id',  fn: v => v.nroBet || '' },
  { key: 'chasis',            label: 'Chasis',         cat: 'tec', fn: v => v.chasis || '' },
  { key: 'numeroMotor',       label: 'N° Motor',       cat: 'tec', fn: v => v.numeroMotor || '' },
  { key: 'kilometraje',       label: 'Kilometraje',    cat: 'tec', fn: v => v.kilometraje || 0 },
  { key: 'horometro',         label: 'Horómetro',      cat: 'tec', fn: v => v.horometro || 0 },
  { key: 'capacidadCarga',    label: 'Cap. Carga',     cat: 'tec', fn: v => v.capacidadCarga || '' },
  { key: 'marcaTrompo',       label: 'Marca Trompo',   cat: 'tec', fn: v => v.marcaTrompo || '' },
  { key: 'serieTrompo',       label: 'Serie Trompo',   cat: 'tec', fn: v => v.serieTrompo || '' },
  { key: 'modeloTrompo',      label: 'Modelo Trompo',  cat: 'tec', fn: v => v.modeloTrompo || '' },
  { key: 'cargaM3Trompo',     label: 'Carga M3',       cat: 'tec', fn: v => v.cargaM3Trompo || '' },
  { key: 'estadoGeneral',     label: 'Estado',         cat: 'ope', fn: v => v.estadoGeneral || v.estado || 'Activo' },
  { key: 'empresa',           label: 'Empresa',        cat: 'ope', fn: v => v.empresa || '' },
  { key: 'centroTrabajo',     label: 'Centro Trabajo', cat: 'ope', fn: v => v.centroTrabajo || '' },
  { key: 'chofer',            label: 'Chofer',         cat: 'ope', fn: v => v.chofer || '' },
  { key: 'dni',               label: 'DNI',            cat: 'ope', fn: v => v.dni || '' },
  { key: 'vencimientoDNI',    label: 'Vto. DNI',       cat: 'ope', fn: v => fmtDate(v.vencimientoDNI) },
  { key: 'registro',          label: 'Registro',       cat: 'ope', fn: v => v.registro || '' },
  { key: 'vencimientoRegistro', label: 'Vto. Registro', cat: 'ope', fn: v => fmtDate(v.vencimientoRegistro) },
  { key: 'observaciones',     label: 'Observaciones',  cat: 'ope', fn: v => v.observaciones || '' },
  { key: 'vtvVencimiento',    label: 'VTV Venc.',      cat: 'doc', fn: v => fmtDate(v.vtv?.fechaVencimiento || v.vencimientoVTV) },
  { key: 'seguroVencimiento', label: 'Seguro Venc.',   cat: 'doc', fn: v => fmtDate(v.seguro?.fechaVencimiento) },
  { key: 'proximoService',    label: 'Próx. Service',  cat: 'doc', fn: v => v.proximoServiceFecha ? fmtDate(v.proximoServiceFecha) + (v.proximoServiceKm ? ' / ' + v.proximoServiceKm + ' km' : '') : '' },
  { key: 'fechaAlta',         label: 'Fecha Alta',     cat: 'doc', fn: v => fmtDate(v.fechaAlta) }
];

function fmtDate(d) {
  const dt = fechaParaInput(d);
  return dt && !isNaN(dt.getTime()) ? dt.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
}

function openExportModal() {
  const modal = document.getElementById('modal-export');
  if (!modal) return;
  modal.classList.remove('hidden');
  exportFormat = 'xlsx';
  updateFormatButtons();
  updateExportPreview();
  document.body.style.overflow = 'hidden';
}

function closeExportModal() {
  const modal = document.getElementById('modal-export');
  if (modal) modal.classList.add('hidden');
  document.body.style.overflow = '';
}

function setExportFormat(fmt) {
  exportFormat = fmt;
  updateFormatButtons();
  updateExportPreview();
}

function updateFormatButtons() {
  ['xlsx', 'csv', 'pdf'].forEach(f => {
    const btn = document.getElementById('fmt-' + f);
    if (!btn) return;
    if (f === exportFormat) {
      btn.className = 'export-fmt-btn flex-1 py-3 rounded-xl border-2 border-[#2563EB]/40 bg-[#2563EB]/15 text-[#2563EB] font-semibold text-sm transition-all flex items-center justify-center gap-2';
    } else {
      btn.className = 'export-fmt-btn flex-1 py-3 rounded-xl border border-[#2563EB]/15 bg-[#0a0e17]/30 text-[#8b9bb4] font-medium text-sm transition-all flex items-center justify-center gap-2 hover:border-[#2563EB]/30';
    }
  });
}

function getSelectedFields() {
  return EXPORT_FIELD_DEFS.filter(fd => {
    const cb = document.querySelector(`.export-field[value="${fd.key}"]`);
    return cb && cb.checked;
  });
}

function toggleAllExportFields(checked) {
  document.querySelectorAll('.export-field').forEach(cb => { cb.checked = checked; });
  updateExportPreview();
}

/* La flota que cuenta en los informes: los vehículos habilitados. Los
   deshabilitados siguen en la lista (grisados, para poder reactivarlos) pero no
   entran en ningún informe, export included. */
function flotaParaInformes() {
  return allVehicles.filter(v => v.deshabilitado !== true);
}

function getExportData() {
  const fields = getSelectedFields();
  const headers = fields.map(f => f.label);
  const rows = flotaParaInformes().map(v => fields.map(f => String(f.fn(v))));
  return { headers, rows, fields };
}

function updateExportPreview() {
  const fields = getSelectedFields();
  const todos = allVehicles.length;
  const count = flotaParaInformes().length;
  const ncols = fields.length;
  const omitidos = todos - count;

  document.getElementById('exp-count').textContent = count;
  document.getElementById('exp-stats').textContent =
    `${count} vehículos × ${ncols} campos = ${count * ncols} celdas` +
    (omitidos ? ` · ${omitidos} deshabilitado(s) excluidos` : '');

  const preview = document.getElementById('exp-preview');
  if (ncols === 0) {
    preview.innerHTML = '<div class="p-6 text-center text-[#4a5568] text-sm">Seleccioná al menos un campo</div>';
    return;
  }

  const empresa = document.getElementById('exp-empresa')?.value || '';
  const direccion = document.getElementById('exp-direccion')?.value || '';
  const telefono = document.getElementById('exp-telefono')?.value || '';
  const titulo = document.getElementById('exp-titulo')?.value || 'Listado de Vehículos';
  const subtitulo = document.getElementById('exp-subtitulo')?.value || '';
  const ahora = new Date().toLocaleDateString('es-AR');

  const previewRows = flotaParaInformes().slice(0, 5);

  let html = `<div style="font-family: Inter, sans-serif; font-size: 10px; color: #ffffff; background: #0a0e17; border-radius: 8px; overflow: hidden;">`;

  // Header with gradient
  html += `<div style="background: linear-gradient(135deg, #2563EB, #2563EB); padding: 16px 12px 12px; text-align: center;">`;
  if (empresa) html += `<div style="font-size: 15px; font-weight: 800; color: #fff; letter-spacing: 1.5px; text-shadow: 0 1px 3px rgba(0,0,0,0.3);">${empresa.toUpperCase()}</div>`;
  if (direccion) html += `<div style="font-size: 9px; color: rgba(255,255,255,0.8); margin-top: 2px;">${direccion}</div>`;
  if (telefono) html += `<div style="font-size: 9px; color: rgba(255,255,255,0.7);">Tel: ${telefono}</div>`;
  html += `</div>`;

  // Title bar
  html += `<div style="background: #141e2d; padding: 10px 12px; text-align: center; border-bottom: 2px solid #2563EB;">`;
  html += `<div style="font-size: 12px; font-weight: 700; color: #ffffff;">${titulo}</div>`;
  if (subtitulo) html += `<div style="font-size: 9px; color: #8b9bb4; margin-top: 2px;">${subtitulo}</div>`;
  html += `</div>`;

  // Table
  html += `<div style="overflow-x: auto;"><table style="width:100%; border-collapse:collapse;"><thead><tr>`;
  fields.forEach(f => {
    html += `<th style="background: #2563EB; color: white; padding: 5px 8px; text-align: left; font-size: 8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; white-space:nowrap;">${f.label}</th>`;
  });
  html += `</tr></thead><tbody>`;
  previewRows.forEach((v, i) => {
    const bg = i % 2 === 0 ? '#141e2d' : '#0f1520';
    html += `<tr style="background:${bg};">`;
    fields.forEach(f => {
      html += `<td style="padding: 4px 8px; border-bottom: 1px solid rgba(212,175,55,0.15); font-size: 9px; color: #ffffff; white-space:nowrap; max-width:120px; overflow:hidden; text-overflow:ellipsis;">${f.fn(v)}</td>`;
    });
    html += `</tr>`;
  });
  if (count > 5) {
    html += `<tr><td colspan="${ncols}" style="text-align:center; padding:8px; color:#8b9bb4; font-style:italic; font-size:9px; background:#0a0e17;">... y ${count - 5} registros más</td></tr>`;
  }
  html += `</tbody></table></div>`;

  // Footer
  html += `<div style="background: #141e2d; border-top: 1px solid rgba(212,175,55,0.2); padding: 8px 12px; display:flex; justify-content:space-between; font-size: 8px; color: #8b9bb4;">`;
  html += `<span>Generado: ${ahora} — ${count} registros</span>`;
  html += `<span>© ${empresa || 'Grupo Falpat SRL'}</span>`;
  html += `</div>`;

  html += `</div>`;
  preview.innerHTML = html;
}

function downloadExport() {
  const { headers, rows } = getExportData();
  if (headers.length === 0) {
    showToast('Seleccioná al menos un campo', 'error');
    return;
  }
  if (rows.length === 0) {
    showToast('No hay vehículos para exportar', 'error');
    return;
  }

  const empresa = document.getElementById('exp-empresa')?.value || 'Grupo Falpat SRL';
  const direccion = document.getElementById('exp-direccion')?.value || '';
  const telefono = document.getElementById('exp-telefono')?.value || '';
  const titulo = document.getElementById('exp-titulo')?.value || 'Listado de Vehículos';
  const subtitulo = document.getElementById('exp-subtitulo')?.value || '';
  const ahora = new Date();
  const fechaStr = ahora.toLocaleDateString('es-AR');
  const now = ahora.toISOString().split('T')[0];

  if (exportFormat === 'xlsx') downloadExcel(headers, rows, empresa, direccion, telefono, titulo, subtitulo, fechaStr, now);
  else if (exportFormat === 'csv') downloadCSV(headers, rows, now);
  else if (exportFormat === 'pdf') downloadPDF(headers, rows, empresa, direccion, telefono, titulo, subtitulo, fechaStr, now);
}

// ─── EXCEL ───
function downloadExcel(headers, rows, empresa, direccion, telefono, titulo, subtitulo, fechaStr, now) {
  if (typeof XLSX === 'undefined') { showToast('Librería XLSX no cargada', 'error'); return; }

  const aoa = [];
  const mergeRange = { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } };
  const merges = [];

  // Header block
  let headerRows = 0;
  aoa.push([empresa.toUpperCase()]);
  merges.push({ s: { r: headerRows, c: 0 }, e: { r: headerRows, c: headers.length - 1 } });
  headerRows++;

  if (direccion) { aoa.push([direccion]); merges.push({ s: { r: headerRows, c: 0 }, e: { r: headerRows, c: headers.length - 1 } }); headerRows++; }
  if (telefono) { aoa.push(['Tel: ' + telefono]); merges.push({ s: { r: headerRows, c: 0 }, e: { r: headerRows, c: headers.length - 1 } }); headerRows++; }
  aoa.push([]); headerRows++;
  aoa.push([titulo]);
  merges.push({ s: { r: headerRows, c: 0 }, e: { r: headerRows, c: headers.length - 1 } });
  headerRows++;
  if (subtitulo) { aoa.push([subtitulo]); merges.push({ s: { r: headerRows, c: 0 }, e: { r: headerRows, c: headers.length - 1 } }); headerRows++; }
  aoa.push([]); headerRows++;

  // Column headers
  aoa.push(headers);
  const headerRowIdx = aoa.length - 1;
  rows.forEach(r => aoa.push(r));

  // Footer
  aoa.push([]);
  aoa.push([`Generado: ${fechaStr} — ${rows.length} registros — © ${empresa}`]);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!merges'] = merges;

  // Column widths
  const colWidths = headers.map((h, i) => {
    let maxLen = h.length;
    rows.forEach(r => { if (r[i] && String(r[i]).length > maxLen) maxLen = String(r[i]).length; });
    return { wch: Math.min(maxLen + 4, 30) };
  });
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Vehículos');
  XLSX.writeFile(wb, `vehiculos-${now}.xlsx`);
  showToast('Excel descargado correctamente', 'success');
}

// ─── CSV ───
function downloadCSV(headers, rows, now) {
  const allRows = [headers, ...rows];
  const csv = Papa.unparse(allRows, { quotes: true });
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vehiculos-${now}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV descargado correctamente', 'success');
}

// ─── PDF ───
function downloadPDF(headers, rows, empresa, direccion, telefono, titulo, subtitulo, fechaStr, now) {
  if (typeof jspdf === 'undefined' && typeof window.jspdf === 'undefined') {
    showToast('Librería PDF no cargada', 'error');
    return;
  }

  const { jsPDF } = window.jspdf || jspdf;
  const doc = new jsPDF({ orientation: headers.length > 8 ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = margin;

  // ── Gradient header ──
  const headerH = 30;
  const steps = 40;
  for (let i = 0; i < steps; i++) {
    const ratio = i / steps;
    const r = Math.round(108 + (0 - 108) * ratio);
    const g = Math.round(60 + (212 - 60) * ratio);
    const b = Math.round(225 + (255 - 225) * ratio);
    doc.setFillColor(r, g, b);
    doc.rect(0, (headerH / steps) * i, pageW, headerH / steps + 0.5, 'F');
  }

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  if (empresa) {
    doc.text(empresa.toUpperCase(), pageW / 2, y + 3, { align: 'center' });
    y += 7;
  }
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  if (direccion) { doc.text(direccion, pageW / 2, y + 1, { align: 'center' }); y += 4; }
  if (telefono) { doc.text('Tel: ' + telefono, pageW / 2, y + 1, { align: 'center' }); y += 4; }

  // ── Title bar ──
  y = headerH + 4;
  doc.setFillColor(20, 30, 45);
  doc.rect(margin - 2, y - 4, pageW - (margin - 2) * 2, 10, 'F');
  doc.setDrawColor(108, 60, 225);
  doc.setLineWidth(0.4);
  doc.line(margin - 2, y + 6, pageW - margin + 2, y + 6);

  doc.setTextColor(241, 243, 248);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(titulo, pageW / 2, y + 2, { align: 'center' });
  y += 8;
  if (subtitulo) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(142, 148, 168);
    doc.text(subtitulo, pageW / 2, y, { align: 'center' });
    y += 4;
  }

  // ── Table via autoTable ──
  doc.autoTable({
    startY: y + 2,
    head: [headers],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [108, 60, 225],
      textColor: [255, 255, 255],
      fontSize: 7,
      fontStyle: 'bold',
      cellPadding: 2,
      halign: 'left'
    },
    bodyStyles: {
      fontSize: 7,
      cellPadding: 1.5,
      textColor: [241, 243, 248]
    },
    alternateRowStyles: {
      fillColor: [20, 30, 45]
    },
    styles: {
      fillColor: [15, 21, 32],
      lineColor: [108, 60, 225],
      lineWidth: 0.15,
      overflow: 'linebreak',
      font: 'helvetica'
    },
    margin: { left: margin, right: margin, bottom: 20 },
    didDrawPage: function (data) {
      // Footer
      doc.setFillColor(20, 30, 45);
      doc.rect(0, pageH - 16, pageW, 16, 'F');
      doc.setDrawColor(108, 60, 225);
      doc.setLineWidth(0.3);
      doc.line(margin, pageH - 16, pageW - margin, pageH - 16);

      doc.setFontSize(7);
      doc.setTextColor(142, 148, 168);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generado: ${fechaStr} — Página ${data.pageNumber}`, margin, pageH - 10);
      doc.text(`© ${empresa} — Todos los derechos reservados`, pageW - margin, pageH - 10, { align: 'right' });
    }
  });

  doc.save(`vehiculos-${now}.pdf`);
  showToast('PDF descargado correctamente', 'success');
}
