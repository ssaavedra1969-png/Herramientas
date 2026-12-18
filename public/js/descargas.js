document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  document.getElementById('tipo-descarga')?.addEventListener('change', actualizarDetalle);
  actualizarDetalle();
});

function initMobileMenu() {
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.remove('hidden');
  });
  document.getElementById('mobile-menu-backdrop')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.add('hidden');
  });
}

function actualizarDetalle() {
  const tipo = document.getElementById('tipo-descarga')?.value || 'camiones';
  const box = document.getElementById('detalle-descarga');
  if (!box) return;
  if (tipo === 'choferes') {
    box.innerHTML = `
      <p class="font-medium text-[#cbd5e1] mb-1">Choferes</p>
      <p>Descarga un PDF por documento disponible: DNI y REGISTRO de cada chofer.</p>
      <p class="mt-1">Nombre de archivo: <span class="font-mono text-[#93c5fd]">Nombre del chofer - TIPO.pdf</span> (ej: Juan Perez - DNI.pdf)</p>`;
  } else {
    box.innerHTML = `
      <p class="font-medium text-[#cbd5e1] mb-1">Camiones</p>
      <p>Descarga un PDF por documento disponible: VTV, SEGURO, TÍTULO y CÉDULA.</p>
      <p class="mt-1">Nombre de archivo: <span class="font-mono text-[#93c5fd]">PATENTE - TIPO.pdf</span> (ej: AB123CD - SEGURO.pdf)</p>`;
  }
}

async function descargarMasiva() {
  const tipo = document.getElementById('tipo-descarga')?.value || 'camiones';
  const btn = document.getElementById('btn-descargar-zip');
  const estado = document.getElementById('estado-descarga');
  if (!btn) return;

  btn.disabled = true;
  btn.classList.add('opacity-60', 'cursor-not-allowed');
  if (estado) estado.textContent = 'Generando ZIP...';
  if (typeof showLoading === 'function') showLoading(true);

  try {
    const headers = (typeof getAuthHeaders === 'function') ? await getAuthHeaders() : {};
    const res = await fetch('/api/descargas/masiva?tipo=' + encodeURIComponent(tipo), { headers });
    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: 'Error al generar la descarga' }));
      throw new Error(data.error || ('Error ' + res.status));
    }

    const blob = await res.blob();
    const nombreSugerido = nombreZip(tipo);
    const faltantes = parseInt(res.headers.get('X-Descarga-Faltantes') || '0', 10);
    const cantidad = parseInt(res.headers.get('X-Descarga-Archivos') || '0', 10);

    await guardarBlob(blob, nombreSugerido);

    const msg = `ZIP descargado (${cantidad} archivo${cantidad === 1 ? '' : 's'})` + (faltantes ? `. ${faltantes} documento(s) no estaban disponibles.` : '');
    if (typeof showToast === 'function') showToast(msg, 'success');
    if (estado) estado.textContent = msg;
  } catch (e) {
    if (typeof showToast === 'function') showToast('Error al descargar: ' + e.message, 'error');
    if (estado) estado.textContent = 'Error: ' + e.message;
  } finally {
    btn.disabled = false;
    btn.classList.remove('opacity-60', 'cursor-not-allowed');
    if (typeof showLoading === 'function') showLoading(false);
  }
}

function nombreZip(tipo) {
  const fecha = new Date().toISOString().slice(0, 10);
  return `documentos-${tipo}-${fecha}.zip`;
}

async function guardarBlob(blob, nombreSugerido) {
  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: nombreSugerido,
        types: [{ description: 'Archivo ZIP', accept: { 'application/zip': ['.zip'] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('Descarga cancelada');
      // Si falla la API (no soportada/permisos), cae al método clásico
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreSugerido;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
