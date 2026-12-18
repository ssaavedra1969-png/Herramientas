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
      <p>Descarga un PDF por documento disponible: VTV, SEGURO, T?TULO y C?DULA.</p>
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
  const setEstado = (t) => { if (estado) estado.textContent = t; };
  setEstado('Buscando documentos...');
  if (typeof showLoading === 'function') showLoading(true);

  try {
    const headers = (typeof getAuthHeaders === 'function') ? await getAuthHeaders() : {};
    const res = await fetch('/api/descargas/masiva?tipo=' + encodeURIComponent(tipo) + '&formato=manifest', { headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || ('Error ' + res.status));

    const items = data.items || [];
    const files = [];
    let faltantes = 0;
    const total = items.length;
    let i = 0;
    const concurrency = 6;

    async function worker() {
      while (i < total) {
        const idx = i++;
        const it = items[idx];
        setEstado(`Descargando ${Math.min(idx + 1, total)}/${total}...`);
        try {
          const r = await fetch(it.url, { headers });
          if (!r.ok) { faltantes++; continue; }
          const ct = (r.headers.get('content-type') || '').toLowerCase();
          const buf = await r.arrayBuffer();
          if (!buf || buf.byteLength === 0) { faltantes++; continue; }
          let name = it.name;
          if (ct.includes('png')) name = name.replace(/\.pdf$/i, '.png');
          else if (ct.includes('jpeg') || ct.includes('jpg')) name = name.replace(/\.pdf$/i, '.jpg');
          files.push({ name, data: new Uint8Array(buf) });
        } catch (e) { faltantes++; }
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, total) }, worker));

    if (!files.length) throw new Error('No se pudo descargar ning?n documento.');
    setEstado('Armando ZIP...');
    const zip = makeZipClient(files);
    await guardarBlob(new Blob([zip], { type: 'application/zip' }), data.nombre || nombreZip(tipo));

    const msg = `ZIP descargado (${files.length} archivo${files.length === 1 ? '' : 's'})` + (faltantes ? `. ${faltantes} documento(s) no estaban disponibles.` : '');
    if (typeof showToast === 'function') showToast(msg, 'success');
    setEstado(msg);
  } catch (e) {
    if (typeof showToast === 'function') showToast('Error al descargar: ' + e.message, 'error');
    setEstado('Error: ' + e.message);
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

function crc32(buf) {
  let c = ~0 >>> 0;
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

function makeZipClient(files) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const now = dosDateTime(new Date());

  for (const f of files) {
    const nameBuf = enc.encode(String(f.name));
    const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data || []);
    const crc = crc32(data);

    const local = new ArrayBuffer(30);
    const lv = new DataView(local);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, now.dosTime, true);
    lv.setUint16(12, now.dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBuf.length, true);
    lv.setUint16(28, 0, true);
    localParts.push(new Uint8Array(local), nameBuf, data);

    const central = new ArrayBuffer(46);
    const cv = new DataView(central);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, now.dosTime, true);
    cv.setUint16(14, now.dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBuf.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralParts.push(new Uint8Array(central), nameBuf);

    offset += 30 + nameBuf.length + data.length;
  }

  const centralSize = centralParts.reduce((n, p) => n + p.length, 0);
  const end = new ArrayBuffer(22);
  const ev = new DataView(end);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + centralSize + 22;
  const out = new Uint8Array(total);
  let p = 0;
  for (const part of [...localParts, ...centralParts, new Uint8Array(end)]) { out.set(part, p); p += part.length; }
  return out;
}
