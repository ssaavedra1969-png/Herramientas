# Update 2026.12.26 — Diagnóstico completo (solo lectura) del módulo Empleados y sus dependencias

**Alcance:** diagnóstico **solo lectura** pedido antes de cualquier cambio de código para evaluar sumar los campos opcionales `funcion` y `categoriaLicencia` en `employees` (pedido de Maribel: ayudantes de bombista C2/C3 y operadores de pala E2 sin camión, aviso 90 días + reporte lunes). **No se modificó código ni se crearon archivos de aplicación, no hubo escrituras en Firestore ni en `PATENTE/`.**

**Estado Git al cerrar el diagnóstico:** `HEAD == origin/main == 6ab284ada613ada5debbfe5ad0164e70ea7908c9`, `git status --short` vacío, `stash@{0}` (`wip changelog antes de pull docs empleados`) y `stash@{1}` (`WIP on main: 7d89f46 ...`, no aplicar) intactos. `npm run check:patente` → `PATENTE: sin cambios pendientes.`

---

## 1. Modelo actual de `employees` y estados

### 1.1 Campos guardados en `employees/{id}`
Los define `construirPerfil()` en `lib/empleados.js:93-116`:

| Campo | Origen / tipo | Detalle |
|---|---|---|
| `nombre` | `limpiar(datos.nombre, 120)` | Apellido y Nombre (corregido el 2026-12-21 en 9 perfiles). |
| `nombreNormalizado` | `normalizarNombre(nombre)` | NFD, sin acentos, minúsculas, espacios colapsados. |
| `clave` | `claveDe(nombre, dni)` | `${normalizarNombre(nombre)}|${normalizarDni(dni)}`. |
| `dni` | `limpiar(datos.dni, 40)` | Texto. |
| `registro` | `limpiar(datos.registro, 40)` | Texto. |
| `vencimientoDNI` | `fechaTexto(datos.vencimientoDNI)` | String `dd/mm/aaaa`; `Timestamp`/`Date` se convierten, inválidos → `''`. |
| `vencimientoRegistro` | `fechaTexto(datos.vencimientoRegistro)` | Ídem. |
| `activo` | `datos.activo !== false` | Bool; default `true`. `false` = **Dado de baja**. |
| `patenteActual` | `datos.patenteActual || null` | Patente asignada principal, `null` = disponible. |
| `documentos.dni` / `documentos.registro` | `{ ruta, presente }` | Ruta en `PATENTE/...`; `presente` se recalcula contra GitHub. |
| `conflictos[]` | Calculado | Hoy: `'Posible duplicado por DNI distinto'`. |
| `creadoEn`, `actualizadoEn` | ISO string | `new Date().toISOString()`. |
| `creadoPor`, `actualizadoPor` | Texto | Actor o `'sistema'`. |
| `id` | doc.id | Solo en la salida, no se guarda como campo. |

`actualizarEmpleado()` (`lib/empleados.js:299-318`) **solo escribe por whitelist**: `nombre`, `dni`, `registro`, `vencimientoDNI`, `vencimientoRegistro`, `activo`, además de `actualizadoEn`/`actualizadoPor` y el recálculo de `nombreNormalizado`/`clave`. Cualquier campo nuevo (`funcion`, `categoriaLicencia`) debe agregarse explícitamente acá y en `construirPerfil()`.

### 1.2 Salida calculada de `obtenerEmpleados()` (`lib/empleados.js:150-251`)
Carga `vehicles` + `employees` y construye:
- **Perfiles reales** (`id`, `virtual: false`) desde `employees`.
- **Perfiles virtuales** (`id: null`, `virtual: true`) desde `vehicles.chofer || conductorHabitual` + `v.dni` (`177-213`), agrupados por `clave` nombre+DNI.
- `patentes[]`: `{ patente, interno, vehiculoId, empresa, centroTrabajo, deshabilitado }`. **Un empleado puede tener más de una patente** (`emp._patentes.push(...)` en `204-211`).
- `patenteActual`: el guardado si aparece en `patentes`, si no la primera patente asignada (`212`, `219`, `239`), y `null` si no hay coincidencia.
- `asignado = patentes.some(p => p.patente === e.patenteActual)`; `sinAsignar: !asignado` (`240`).
- `documentos.{dni,registro}.{ruta, presente, adjunto}` resuelto contra el árbol de GitHub (caché 10 min, `arbolesDocumentos()` `68-78`) y `docsAdjuntos`.
- `conflictos[]`: mismo nombre normalizado con DNIs distintos (`168-175`, `184-188`).
- Orden final: `nombre` (`sensitivity: 'base'`) → `patenteActual` (`249`).

### 1.3 Diferencia exacta entre estados
`estadoTexto(e)` en `public/js/empleados.js:95-98`:

| Estado | Condición | Comportamiento |
|---|---|---|
| **Asignado** | `activo !== false` y `sinAsignar === false` | KPI/filtro `asignados`, pill verde; ofrece **Editar**, **Trasladar**, **Desasignar**, **Historial**. |
| **Sin asignar** (activo) | `activo !== false` y `sinAsignar === true` | KPI/filtro `sinAsignar`, pill ámbar; ofrece **Editar**, **Asignar**, **Historial**. Disponible para recibir un camión. |
| **Dado de baja** | `activo === false` | Filtro `dadoBaja` (`views/empleados.ejs:72`), KPIs `Asignados`/`Sin asignar` lo excluyen (`public/js/empleados.js:229-230`), fila y ficha se grisan (`is-baja` en `renderEmpleados()` `257` y `renderFichaEmpleado()` `305` + `public/css/empleados.css`), **no ofrece Asignar ni Trasladar** (`botonesAccionEmpleado` `143-149`), y no repite el chip `Sin asignar` (`badgesEmpleadoHtml` `130-135`). |

**Ya no existe el estado compuesto `Sin asignar · Inactivo`**: era la versión anterior, reemplazada por `Dado de baja` en `fb29356`. Externamente, `activo === false` también excluye de `lib/informe-empleados.js:185` (bloque de vencimientos de choferes activos) y de `routes/descargas.js:164,207` (ZIP/manifiesto de choferes), **pero no** de `altas`, `movimientos` ni `cambiosVencimiento` en `lib/informe-empleados.js`.

### 1.4 Espejos en `vehicles` y patentes múltiples
`camposEspejo()` (`lib/empleados.js:118-137`) propaga a `vehicles`: `chofer`, `dni`, `registro`, `vencimientoDNI`, `vencimientoRegistro`, `empleadoId`, `documentacion.dni|registro.{sinChofer,noVence,fechaVencimiento}`. Regla vigente: **`employees/{id}` es la fuente de verdad, `vehicles` el espejo operativo**; no usar `POST /api/empleados/sincronizar` para corregir fechas (copia inversa).

La UI muestra todas las patentes (`patentesEmpleadoHtml`, `public/js/empleados.js:124-128`) y `desasignarChofer()` (`lib/empleados.js:583-642`) limpia todos los espejos del empleado por `empleadoId` o nombre+DNI. En cambio `moverChofer()` (`449-529`) solo procesa una patente origen y una destino; es por eso que existe `desasignarChofer()` para limpiar espejos huérfanos sin patente destino.

---

## 2. Mapa de dependencias

### 2.1 `/empleados` — listado, ficha, alta/edición, sincronizar, export
Montado en `server.js:159` (`app.use('/api/empleados', empleadosRoutes)`), página `GET /empleados` con `requireAuth`; API en `routes/empleados.js` (lectura `verifyToken`, escrituras `verifyToken + requireAdmin`, `NO_ENCONTRADO`→404, `CONFLICTO`→409, `VALIDACION`→400).

| Función / archivo | Qué hace | Campos que lee/escribe |
|---|---|---|
| `cargarEmpleados()` `public/js/empleados.js:189-205` | `GET /api/empleados` → `empleadosData` | salida completa de `obtenerEmpleados()` |
| `filtrarEmpleados()` `:207-221` | Búsqueda sobre `nombre`, `dni`, `registro`, `patenteActual` y `patentes[].patente`; filtros `todos\|asignados\|sinAsignar\|dadoBaja\|conflictos` | esos campos + `activo`, `sinAsignar`, `conflictos` |
| `valorOrdenEmpleado()` / `ordenarEmpleados()` `:161-187` | Orden por cabecera: `nombre`, `patentes`, `estado`, `dni`, `registro`, `vencimientoDNI`, `vencimientoRegistro`, `documentos`; fechas `dd/mm/aaaa` → `aaaa-mm-dd` | esos campos |
| `renderFichaEmpleado()` `:278-339` + `views/empleados.ejs:93-178` | Ficha maestro-detalle: DNI, Registro, Venc. DNI, Venc. Registro, Patente(s), Estado, acordeones DNI/Registro, acciones | `e.dni`, `e.registro`, `e.vencimientoDNI`, `e.vencimientoRegistro`, `e.patentes`, `e.documentos` |
| `abrirNuevoEmpleado()` / `editarEmpleado()` / `guardarEmpleado()` `:404-455` + `views/empleados.ejs:187+` | Alta `POST /api/empleados` / edición `PUT /api/empleados/:id` | `emp-nombre`, `emp-dni`, `emp-registro`, `emp-vencimiento-dni`, `emp-vencimiento-registro`, `emp-activo` → `lib/empleados.js:274-278,299-318` |
| `sincronizarEmpleados()` `:457-487` → `POST /api/empleados/sincronizar` → `sincronizarDesdeVehiculos()` `lib/empleados.js:644-719` | **Dirección `vehicles → employees`**. Para perfiles existentes **solo** rellena `patenteActual` si estaba vacío (`691-701`) y re-escribe espejos con `camposEspejo({...perfil, id})` (`706-709`); para nuevos usa `construirPerfil(g, usuario)` (`684`) | `v.chofer||conductorHabitual`, `v.dni`, `v.registro`, `v.vencimientoDNI`, `v.vencimientoRegistro`, `v.patente`; detecta conflictos por mismo nombre con DNI distinto (`702-705`) |
| `columnasExport()` / `exportarEmpleados()` / `imprimirEmpleados()` `:756-799` | Excel (XLSX) y PDF (jsPDF landscape `autoTable`) sobre `filtrarEmpleados()` | 8 columnas fijas: `Nombre, DNI, Registro, Patentes, Estado, Venc. DNI, Venc. Registro, Documentos` |
| `verHistorial()` / `editarHistorial()` `:608-690` + `obtenerHistorial()` / `actualizarHistorial()` `lib/empleados.js:253-258,320-330` | `GET /api/empleados/:id`, `PATCH /:id/historial/:histId` | subcolección `employees/{id}/historial`: `desde`, `hasta`, `patente`, `interno`, `motivo`, `creadoPor`, `actualizadoPor` |
| `abrirTraslado()` / `confirmarTraslado()` / `desasignarEmpleado()` `:498-606` | `POST /api/empleados/mover` → `moverChofer()` `449-529`; `POST /api/empleados/desasignar` → `desasignarChofer()` `583-642` | `empleadoId`, `patenteOrigen`, `patenteDestino`, `reemplazar`, `patente`, `documentos.{tipo}`, historial, PDFs en GitHub |
| `toggleDocumentoEmpleado()` / `cargarVistaPreviaDocumento()` / `verDocumento()` `:359-402,692-714` | `GET /api/empleados/:id/documentos/:tipo` → `obtenerDocumentoEmpleado()` `lib/empleados.js:721-742` | `documentos.{tipo}.ruta` con fallback a `PATENTE/{patenteActual}/{tipo}.pdf` |

Otras piezas del módulo: `sincronizarEspejos()` (`280-297`), `resolverOcupante()` (`339-367`), `documentosDeVehiculo()` (`539-581`), `completarVencimientosDesdeVehiculos()` (`773-868`), y `invalidarCachesRelacionados()` en `routes/empleados.js:21-24` (limpia cachés de `routes/vehicles.js` y `routes/admin.js`).

**Descargas masivas** `routes/descargas.js:160-226`: `manifestChoferes()` y `zipChoferes()` usan `obtenerEmpleados(db)`, excluyen `activo === false`, leen `emp.patenteActual`, `emp.patentes`, `emp.documentos` y `obtenerDocumentoEmpleado()`. No leen campos nuevos.

### 2.2 `lib/informe-vencimientos.js` — PDF semanal web + cron lunes
- `armarFilas({ dias: ventana = 90 })` (`105-153`): **lee únicamente `db.collection('vehicles').orderBy('interno','asc').get()`**, salta `esDeshabilitado(v)`. **No consulta `employees`.**
- `DOCS` (`22-30`): `vtv`, `seguro`, `registro`, `dni`, `cedula`, `matafuego`, `service`.
- Fechas: `fechaDocVenc(v, tipo)` (`48-58`) resuelve 3 esquemas (legacy `v[tipo].fechaVencimiento|fechaVto` → `CAMPOS_TOP` `vencimientoVTV/Seguro/Registro/DNI/Titulo/Cedula` → `v.documentacion.<tipo>.fechaVencimiento`) vía `fechaYMD()` → ISO `yyyy-mm-dd`; `fechaService(v)` (`75-77`) usa `v.proximoServiceFecha` o el mínimo de `v.serviceSummary[*].proximoFecha`.
- Filtro `dias === null || dias < 0 || dias > ventana` (`118`): **solo a vencer, nunca vencidos ni sin fecha**. `diasHastaYMD()` (`38-44`) usa `Date.UTC` sobre fecha calendario; `fechaCorta()` (`84-87`) → `dd/mm/yyyy`; `textoEstado()` (`89-93`) → `VENCE HOY` / `1 dia` / `N dias`.
- Fila: `{ patente, interno, tipo, chofer: v.chofer || v.conductorHabitual || '', docKey, documento, ymd, dias }`. Orden: `DOCS` → `dias` → `patente`.
- `generarPDF()` (`160-338`): A4 horizontal, **una hoja por tipo de documento** + hoja de resumen; columnas `Patente, Interno, Tipo, Chofer, Vence, Quedan`; logo `public/images/fp3d.png`; urgencia en rojo si `<= 7` días.
- **Consumidores**:
  1. `GET /api/admin/report/vencimientos/semanal/pdf` (`routes/admin.js:657-669`, `verifyToken + requireAdmin`, default `dias = 90`) → botón **Semanal** en Reportes → Vencimientos.
  2. `GET /api/cron/vencimientos` (`routes/cron.js:39-100`): Vercel Cron `vercel.json:15-20` `"path": "/api/cron/vencimientos", "schedule": "0 11 * * 1"` = **lunes 11:00 UTC (08:00 ART)**. Requiere `CRON_SECRET` (`Bearer` o `?token=`), respeta `config/informesMail.activo` salvo `?forzar=1`, `?mail=0`, `?dias=N`; usa `cfg.dias` (default **90** en `lib/informe-config.js`) y no escribe en Firestore.
  3. `scripts/informe-vencimientos-semanal.js` (`npm run informe:vencimientos`): escribe `informes/VENCIMIENTOS_SEMANAL_<fecha>.pdf`, envía por SMTP si hay `.env` y abre el Explorador; tarea local de los viernes 08:00 (`instalar-tarea-vencimientos.bat`).
- **Trampa de documentación desactualizada**: los comentarios de `lib/informe-vencimientos.js:10-12` y `scripts/informe-vencimientos-semanal.js:4,16` siguen diciendo "viernes" y "próximos 30 días"; el código usa **90** y el cron automático de producción es **lunes**.
- **Consecuencia clave**: un empleado sin camión **no aparece** en este informe; tampoco un DNI/Registro cargado solo en `employees` sin espejo en `vehicles`.

### 2.3 Correo manual "Choferes y movimientos" (`lib/informe-empleados.js`)
- `obtenerNovedades()` (`80-223`): lee `db.collection('employees').get()` (`91`), `employees/{id}/historial` (`107`) y `vehicles` solo para `mapaVehiculos()` (`47-57`) → `camion()` (`59-64`, devuelve `PATENTE (INTERNO)` o `Sin asignar`).
- Período: `config/informesEmpleados.ultimoEnvio` o `DIAS_INICIALES = 7`; `DIAS_VENCER = 90`. `guardarEnvio()` (`355-362`) se ejecuta **solo después** de que el mail fue aceptado (`routes/informes.js:261-269`).
- Campos leídos: `nombre`, `dni`, `creadoEn`/`fechaAlta`, `creadoPor`, `patenteActual`, `historial[].desde|hasta|patente|motivo`, `actualizadoEn`, `vencimientoDNI`, `vencimientoRegistro`, `activo`, `config/informesEmpleados.ultimosVencimientos` (snapshot anterior → nueva).
- `camionActual = emp.patenteActual || (historialOrdenado(historial).slice(-1)[0] || {}).patente` (`111`): **no usa `patentes[]`** cuando un empleado tiene varias patentes.
- `armarCorreo()` (`225-342`): texto plano + `renderEmailLayout()` con **Altas / Movimientos / Cambios de vencimiento / Vencimientos de choferes activos (vencidos + próximos 90 días)**. `hayParaEnviar()` (`344-353`); `POST /api/informes/empleados/enviar` responde 409 si no hay nada.
- **Deduplicación por DNI**: hoy **no hay** cruce por DNI entre empleados sin camión y vehículos asignados en ningún informe. La única lógica de DNI es `claveDe(nombre,dni)` en `lib/empleados.js`, que marca `conflictos` por "Posible duplicado por DNI distinto" y detecta duplicados en `sincronizarDesdeVehiculos()` (`702-705`).

### 2.4 Otros módulos, scripts y reglas
- `routes/admin.js:421,524-531,569-573,617` (`GET /api/admin/report/flota`, 3 cards de `/reports`): **solo `vehicles`**, usa `chofer || conductorHabitual` y `documentacion.dni|registro.sinChofer`/`noVence` para que los vehículos sin chofer no cuenten DNI/Registro como faltantes ni pendientes.
- `routes/vehicles.js:126-133,381,460,770`: CRUD/import/export de `vehicles`; lee `chofer`, `dni`, `vencimientoDNI`, `registro`, `vencimientoRegistro`, `sinChofer`. No consulta `employees`.
- `routes/centros.js:90,318,345,386`: expone `chofer` desde `vehicles`.
- `routes/informes.js:214-280`: endpoints `GET /empleados/pendientes` y `POST /empleados/enviar` (`verifyToken + requireAdmin`).
- `scripts/` que sí tocan `employees`: `corregir-nombres-empleados.js` (usa `claveDe` + `actualizarEmpleado`), `cargar-maestro-desde-excel.js` (compara `empleadoId`, `chofer`, `vencimientoDNI`/`vencimientoRegistro` y llama `actualizarEmpleado`), `completar-vencimientos-empleados.js` → `completarVencimientosDesdeVehiculos()`, `desasignar-empleado.js` → `desasignarChofer()`.
- `scripts/` sobre `vehicles` con chofer/DNI/Registro: `cargar-vencimientos.js`, `generar-control-documentacion.js`, `generar-control-matafuego.js`, `generar-pdf-seguros.js`, `copiar-docs-choferes.js`, `export-vehiculos.xlsx.js`, `update-choferes.js`, `pilot-chofer.js`, `clean-and-reimport.js`.
- `firestore.rules:67-69`: **no existe regla para `employees` ni `employees/{id}/historial`**; cae en `match /{document=**} { allow read, write: if false; }`. Todo acceso es vía Admin SDK; los permisos los imponen `verifyToken` / `requireAdmin` en `routes/empleados.js`.

---

## 3. Impacto y riesgos de agregar `funcion` y `categoriaLicencia`

Etiquetas propuestas para `funcion`: `Chofer`, `Ayudante de bombista`, `Operador de pala`, `Chofer / Operador de pala`, `Chofer / Ayudante de bombista`, `Bombista`, `Otro`. Para `categoriaLicencia`: selección múltiple de `C2`, `C3`, `E2`, unida por `/` (ej. `C2/C3/E2`).

| Punto | Impacto / riesgo |
|---|---|
| **Puntos de toque** | `construirPerfil()` (`lib/empleados.js:93`), whitelist de `actualizarEmpleado()` (`304-309`), salida de `obtenerEmpleados()` (`230-246`), `sincronizarDesdeVehiculos()` (`644-719`), form/ficha en `views/empleados.ejs`, `editarEmpleado`/`guardarEmpleado`/`renderFichaEmpleado`/`columnasExport` en `public/js/empleados.js`, y `lib/informe-empleados.js` / `lib/informe-vencimientos.js` si deben figurar en correos. |
| **Empleados existentes** | Al ser opcionales, los perfiles actuales quedan sin los campos. Normalizar en lectura a `''` o `[]` evita romper orden, export y HTML; no hace falta migración masiva. |
| **Botón Sincronizar** | Hoy **no borra** campos nuevos de perfiles existentes (solo actualiza `patenteActual` vacía y re-escribe espejos), pero tampoco los crea ni los propaga. Si se suman a `construirPerfil()`, `Sincronizar` generaría perfiles nuevos desde `vehicles` con esos campos vacíos, y `camposEspejo()` no los lleva a `vehicles`. Hay que decidir si `Sincronizar` los rellena con un default o los deja vacíos. |
| **Informe lunes y deduplicación por DNI** | `lib/informe-vencimientos.js` **no lee `employees` ni DNI**: solo `vehicles`. Los ayudantes/operadores sin camión no aparecen hoy. Para avisar a 90 días sobre vencimientos de licencia sin duplicar con quien ya está asignado a un camión, habría que agregar una fuente `employees` al informe lunes y definir el match por DNI normalizado contra `vehicles.dni` / `employees.patenteActual` (o reutilizar `claveDe(nombre,dni)` y `normalizarDni()` de `lib/empleados.js`). |
| **Formato de `categoriaLicencia`** | Múltiple unido por `/` (`C2/C3/E2`) conviene guardarlo como texto normalizado o array y parsear antes de comparar categorías. `Otro` en `funcion` requiere decidir si se agrega un campo libre (`funcionOtra`) o se edita el texto. |
| **Export Excel/PDF de `/empleados`** | `columnasExport()` fija 8 columnas y `imprimirEmpleados()` usa `autoTable` en A4 landscape sin `columnStyles`; agregar columnas exige ajustar headers, filas y anchos. |
| **Firestore rules** | Sin cambios: acceso vía Admin SDK, no consultas directas desde cliente. |

---

## 4. Tests existentes

| Suite | Archivo | Cobertura relevante |
|---|---|---|
| `npm run test:empleados` | `tests/empleados.test.js` | **95 checks** con Firestore falso + GitHub mockeado: permisos 401/403/404/409, alta/edición, `Timestamp`→`dd/mm/aaaa`, `sincronizar` y conflictos, `mover`/reemplazar, `desasignar` con respaldos, PDF con perfil sin ruta; checks de UI por texto/regex de `public/js/empleados.js`, `views/empleados.ejs`, `public/css/empleados.css` (Dado de baja, KPIs, `is-baja`, filtro `dadoBaja`, botones, ficha/acordeón, `opcionesPatentes`, asignar sin origen, checkbox `Activo`). |
| `npm run test:informes` | `tests/informes-config.test.js` | **45 checks**: config `config/informesMail`, plantillas, cron `CRON_SECRET`, `?mail=0`, `?forzar=1`, solo habilitados, y `armarFilas({dias:200})` en `163-179` para `registro` string y `Timestamp`. **No cubre `generarPDF` ni campos nuevos.** |
| `npm run test:empleados-movimientos` | `tests/informe-empleados.test.js` | **40 checks**: `obtenerNovedades`/`armarCorreo` de Choferes y movimientos con `employees`, `historial`, `vehicles` y cursor `config/informesEmpleados`. |
| `npm run test:github` | `tests/github-empleados.test.js` | **13 checks**: helpers `PATENTE/EMPLEADOS/` y exclusión del árbol de patentes. |
| `npm test` | `package.json:29` | 13 suites (`escrituras`, `negocio`, `numeracion`, `import`, `deshabilitado`, `inventario`, `informes`, `email-layout`, `flota`, `empleados`, `github`, `empleados-movimientos`, `equipos`); registro en `AGENTS.md`: **484 checks, 0 fallas**. |

**Sin cobertura específica:** `routes/descargas.js`, `scripts/cargar-maestro-desde-excel.js` y `completarVencimientosDesdeVehiculos()` más allá de lo indirecto.

---

## 5. Pendiente y próximo paso

- El pedido de **Maribel** (ayudantes de bombista C2/C3 y operadores de pala E2 **sin camión**, aviso 90 días + reporte lunes) sigue **excluido de las publicaciones anteriores** y **sin implementar**.
- Antes de tocar código, decidir: representación de `funcion`/`categoriaLicencia`, política del botón **Sincronizar**, y regla de deduplicación por DNI para el informe de vencimientos del lunes.
- Ninguna modificación de código, Firestore ni `PATENTE/` en esta sesión; `stash@{0}` y `stash@{1}` intactos.
