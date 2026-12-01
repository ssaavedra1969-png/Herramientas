# Update 2026-12-01 — Novedades de flota + documentos de Zanni en Empleados

**Fecha:** 2026-12-01  
**Rama:** `main`  
**Commits:** `4d15e21`, `63828fc`  
**Estado:** pusheados a `origin/main`; Vercel despliega automáticamente.  
**Pruebas:** `npm test` = **375 checks, 0 fallas** (suite completa).  
**Escrituras en Firestore:** ninguna.

## 1. Correos: quitar límite de 25 commits en Novedades de flota

### Problema reportado

En Admin → Correos, el botón **"Revisar novedades"** fallaba con:

> `Error al consultar novedades: Hay más de 25 commits de PATENTE/ desde el último envío. Enviá las novedades con mayor frecuencia para no omitir cambios.`

### Causa

- `config/informesNovedadesFlota.ultimoEnvio` quedó en `2026-11-21T14:49:06.946Z` (solo se actualiza tras un mail aceptado).
- Desde esa fecha había **32 commits** tocando `PATENTE/`.
- `lib/github-docs.js` (`cambiosDesde`) tenía un tope duro: `list.length > 25` en modo estricto lanzaba el error y, además, solo procesaba `list.slice(0, 25)`. Esto bloqueaba el envío y podía omitir cambios.

### Fix (`commit 4d15e21`)

Archivo: `lib/github-docs.js`

- Se eliminaron el corte en 25 y el `slice(0, 25)`.
- Constantes nuevas:
  - `LIMITE_COMMITS = 500` (tope de seguridad; 500+ pide enviar con mayor frecuencia).
  - `CONCURRENCIA_DETALLES = 8`.
- El listado de commits se pagina con GitHub: `per_page=100&page=N`, hasta 5 páginas / 500 commits.
- Si el commit ya trae `files`, se procesa directo.
- Si no trae `files`, se consulta `GET /commits/{sha}` en lotes de 8 (`Promise.all` por lote) para no pasar el timeout.
- **Modo estricto preservado** (no omitir docs en silencio): si GitHub no responde, la respuesta es inválida, o se llega al tope de 500, lanza error. `lib/informe-flota.js` sigue llamando `cambiosDesde(..., { estricto: true })`.

### Verificación

- Conteo real: 32 commits desde `ultimoEnvio` (`C:\Users\EFECTI~1\AppData\Local\Temp\opencode\check-commits-flota.js`).
- Ejecución real de solo lectura del fix: `patentesConCambios=30`, `tipos=41`, `ms=6561` (`verificar-cambios-flota.js`).
- Tests nuevos en `tests/github-empleados.test.js`:
  - procesa más de 25 commits sin error;
  - pagina el listado de commits;
  - consulta el detalle de commits sin `files`;
  - sigue fallando si GitHub no responde en modo estricto.
- `npm run test:github` = **13 OK / 0 FAIL**.
- `npm test` tras el fix = **372 checks, 0 fallas**.

### Documentación actualizada

- `AGENTS.md`: nueva nota 2026-12-01 y actualización de la nota 2026-11-14 (ya no dice `>25 commits`).
- `documentacion/CHANGELOG.md`: entrada 2026-12-01.
- `documentacion/README.md`: flujo de Novedades de flota, paginación y tope 500.
- `documentacion/Update_2026.11.11_informes-brevo.md`: aclaración histórica sobre el límite viejo.

## 2. Empleados: ver DNI/Registro cuando el perfil no tiene ruta

### Problema reportado

Al querer ver DNI/Registro de **Zanni Eduardo** en `/empleados` aparecía:

> `Error: Documento no encontrado`

### Causa

Empleado real verificado en Firestore (solo lectura):

- `employees/55tEy3D58MtSRJ91Q2OI`
- `nombre: Zanni Eduardo`, `dni: 25023205`, `patenteActual: HOA036`, `activo: true`
- `documentos.dni.ruta: null`, `documentos.registro.ruta: null`
- `conflictos: []`

Pero los PDF sí existen en el repo/patente:

- `PATENTE/HOA036/dni.pdf`
- `PATENTE/HOA036/registro.pdf`

La UI (`lib/empleados.js:obtenerEmpleados`, `rutaPresente`) marcaba los documentos como presentes porque revisa la ruta guardada y, si falta, la ruta por patente actual. El endpoint de lectura (`obtenerDocumentoEmpleado`) buscaba **solo** `documentos.{tipo}.ruta`; al ser `null`, devolvía 404.

### Fix (`commit 63828fc`)

Archivo: `lib/empleados.js` — `obtenerDocumentoEmpleado(db, id, tipo)`:

1. Lee la ruta guardada en `datos.documentos[tipo].ruta`.
2. Calcula la ruta por patente actual: `PATENTE/{patenteActual}/{tipo}.pdf`.
3. Prueba candidatas en orden: primero ruta guardada (`{tipo:null}` para respetar el nombre guardado), luego ruta por patente actual con `{tipo}` (acepta variantes/extensiones válidas de ese tipo).
4. Si alguna se lee, devuelve buffer/mime/nombre; si ninguna, 404.

Esto cubre también el caso de ruta vieja guardada en el perfil cuando el PDF ya está en la patente actual.

### Verificación

- Inspección real de solo lectura: Zanni tiene los PDF en `HOA036`; el árbol de `PATENTE/EMPLEADOS/55tEy3D58MtSRJ91Q2OI` está vacío.
- Lectura real con el fix: `dni.pdf` 306.590 bytes, `registro.pdf` 274.592 bytes.
- Tests nuevos en `tests/empleados.test.js`:
  - lectura usa la patente actual si el perfil no tiene ruta (DNI y Registro);
  - lectura cae a la patente actual si la ruta guardada no existe.
- `npm run test:empleados` = **73 OK / 0 FAIL**.
- `npm test` completo = **375 checks, 0 fallas**.

### Documentación actualizada

- `AGENTS.md`: nota 2026-12-01.
- `documentacion/CHANGELOG.md`: entrada 2026-12-01.

## 3. Publicación y estado

| Ítem | Estado |
|---|---|
| `4d15e21` Novedades de flota: procesar todos los commits de PATENTE | Pusheado, deploy Vercel automático |
| `63828fc` Empleados: ver documentos con perfil sin ruta | Pusheado, deploy Vercel automático |
| `origin/main == HEAD` | Sí |
| Working tree | Limpio al final |
| `stash@{0}` viejo | Intacto, **no aplicar** |
| Firestore writes | Ninguno |

## 4. Comprobación manual sugerida

1. **Correos:** Admin → Correos → Novedades de flota → **Revisar novedades**. Debe listar 30 patentes / 41 tipos (según el corte actual) o el estado real del período, sin el error de 25 commits. Ctrl+F5 si el navegador tiene cache.
2. **Empleados:** buscar **Zanni Eduardo** → abrir **DNI** y **Registro**. Deben visualizarse/descargarse.
3. **No tocar** `config/informesNovedadesFlota.ultimoEnvio`: solo se actualiza cuando el mail es aceptado.

## 5. Pendientes / observaciones

- El `ultimoEnvio` de novedades sigue en `2026-11-21T14:49:06.946Z` hasta que se haga un envío aceptado. Es correcto.
- Quedan 2 `Timestamp` en `AG092TP` (`oj3yjmLQy6HpuL8q7AzB`); `fechaTexto()` evita `[object Object]`, pero no se normalizó Firestore.
- El tope de seguridad de novedades es 500 commits por período. Si alguna vez se alcanza, el sistema avisa en vez de omitir docs; la solución operativa es enviar con mayor frecuencia.
- No se creó test de integración UI en navegador; se verificó por endpoint/fake y por lectura real contra GitHub/Firestore en solo lectura.