# Grupo Falpat SRL — Sistema de Control de Mantenimiento

## REGLAS CRITICAS — ANTES DE CUALQUIER TAREA

Este proyecto se desarrolla en paralelo en 2 PC. VIOLAR ESTAS REGLAS GENERA PERDIDA DE CAMBIOS.

### Sincronización (SIEMPRE hacer esto antes de editar)

```
git stash && git pull origin main && git stash pop
```

Si hay conflictos: resolver manualmente (mirar qué línea quedó de cada lado), luego `git add .` y `git commit`.

> **Estado 2026-11-21:** existe un `stash@{0}` viejo que contiene borrados de una sesión anterior. **NO aplicarlo** (`git stash pop`/`apply`) salvo revisión explícita con `git stash show -p stash@{0}`. En PowerShell el comando de sincronización de arriba no funciona con `&&`: usar `git stash; if ($?) { git pull origin main; if ($?) { git stash pop } }` — y antes de eso chequear `git stash list`, porque ese `pop` aplicaría el stash viejo. Si `git status` ya está limpio y no hay intención de stashear, preferir `git pull origin main` directo.

### Reglas

1. **SIEMPRE git pull ANTES de editar.** Ejecutar el comando de sincronización de arriba antes de tocar cualquier archivo.
2. **NUNCA commitear/pushear sin confirmar.** Si el usuario dice "probar en local", solo iniciar servidor. NO commitear.
3. **Si el repo tiene cambios nuevos, AVISAR** antes de seguir. No asumir que el código local es el más reciente.
4. **NUNCA sobreescribir producción.** No hacer cambios en archivos compartidos sin pull previo.
5. **Si el usuario dice "volvió atras"**: NO intentar arreglar rápido. Hacer `git log` y explicar qué pasó.
6. **NUNCA dejar cambios en `PATENTE/` sin publicar o sin avisar.** Antes de decir "ya está", correr `npm run check:patente`. Si muestra algo, publicar con `npm run subir:docs` o avisar explícitamente al usuario y esperar su decisión.

### Hook pre-commit

El hook versionado vive en `scripts/hooks/pre-commit` y se instala solo con `npm install` (`scripts/instalar-hooks.js`, también corrible a mano). Bloquea el commit si:
1. el branch está desactualizado respecto de `origin/main` (hacer `git pull origin main` antes de commitear);
2. quedan cambios en `PATENTE/` fuera del index, o commits locales que tocan `PATENTE/` y aún no se pushearon. Muestra el listado con `npm run check:patente`.

Para saltear **solo** la guarda de PATENTE con una decisión explícita: `FALPAT_ALLOW_PATENTE_PENDIENTE=1 git commit ...`. Para saltear el hook entero (NO recomendado): `git commit --no-verify`. Nunca usar el escape sin avisar al usuario.

### Rutina diaria (INICIO y CIERRE de cada sesión)

**Al INICIAR sesión (antes de tocar archivos):**
```bash
git pull origin main
# npm start ejecuta node start.js; en PowerShell evitá el flujo stash/pull/pop automático si hay stash viejo
npm start
```

**Al CERRAR sesión (antes de irse):**
```bash
npm run check:patente   # si muestra algo: npm run subir:docs o avisar al usuario
git add .
git commit -m "descripcion"
git push origin main
```

Si el push falla: `git pull origin main` y repetir el push.

La IA SIEMPRE debe ejecutar `git pull origin main` al inicio de cada sesión.

Archivo completo de reglas: `documentacion/GUIA-INSTALACION.txt` (sección "ANEXO — REGLAS PARA IA")

Toda la documentación del proyecto está en `documentacion/` (índice: `documentacion/README.md`).

## Stack
- **Runtime:** Node.js + Express
- **Templates:** EJS
- **Database:** Firebase Firestore (project: `engaged-card-450213-d7`)
- **Auth:** Firebase Auth (Google + email/password) + session cookies
- **Frontend:** Tailwind CSS 3, Chart.js 4, SweetAlert2, PapaParse, XLSX
- **Deploy:** Vercel (push a `origin/main` dispara deploy automático) → https://falpat-control-de-vehiculos.vercel.app

## Proyecto local
```bash
cd "C:\AI\Antigravity\FALPAT srl\Herramientas"
npm start           # Inicia servidor en puerto 3000 (node start.js); no usar si hay stash viejo pendiente
npm run dev         # Servidor con watch (node --watch server.js)
# Deploy: git push origin main (Vercel despliega automáticamente)
```

## Estructura
```
server.js                    # Entry point (Express + rutas)
config/firebase.js           # Admin SDK init
lib/
  informe-vencimientos.js    # armarFilas() + generarPDF() del informe semanal (web, script y cron)
  informe-config.js          # Config del informe por mail (config/informesMail) + defaults + plantillas
  email-layout.js            # Plantilla HTML corporativa de los 3 correos (inline CSS, badges, semáforo, footer) + renderVencimientosEmail()
  informe-flota.js           # Novedades de flota: vehículos nuevos/editados + docs de PATENTE/ desde el último envío + documentación pendiente online
  informe-empleados.js       # Choferes y movimientos: altas, traslados/asignaciones/desasignaciones, cambios de vencimiento DNI/Registro y vencimientos activos; cursor config/informesEmpleados
  service-parametros.js      # Config editable de service en config/serviceParametros: defaults (21 ítems), normalización, get/guardar (verifyToken + requireAdmin en la ruta)
  mailer.js                  # enviarInforme(): Brevo (BREVO_API_KEY) → SMTP → {enviado:false,motivo}; adjunto opcional; HTML opcional junto al texto plano
  github-docs.js             # Lectura/escritura de PATENTE/ vía API de GitHub (listarPatenteGlobal, listarEmpleadosGlobal, cambiosDesde, leer/escribir/borrar/moverRuta; excluye EMPLEADOS del árbol de patentes)
  empleados.js               # Perfiles de chofer por nombre+DNI, espejos en vehicles, PATENTE/EMPLEADOS/{id}/, historial, traslado con verificación antes de borrar y desasignarChofer() sin patente destino (dry-run)
middleware/auth.js           # verifyToken, requireAdmin, loadUser, requireAuth
routes/
  auth.js                    # Login/session
  empleados.js               # API /api/empleados: perfiles, documentos, historial, traslado, sincronización y POST /desasignar (POST/PUT/PATCH requieren Admin)
  vehicles.js                # CRUD vehículos + combustible/repuestos subcolecciones + services panel + GET/PUT /api/vehicles/services/parametros
  admin.js                   # Dashboard stats, reports, backup
  informes.js                # Admin → Correos: config + vista previa + envío manual + novedades de flota + movimientos de choferes (requireAdmin)
  cron.js                    # GET /api/cron/vencimientos (lunes) con CRON_SECRET
views/
  equipos-instrumentos.ejs   # Sección integrada Equipos e Instrumentos (shell real + demo scoped .ei-demo)
  dashboard.ejs              # Dashboard principal
  vehicles.ejs               # Listado vehículos + modal CRUD + import CSV/Excel
  vehicle-detail.ejs         # Detalle vehículo (combustible/repuestos)
  reports.ejs                # Reportes: 3 cards plegables (Flota, Documentación, Vencimientos) + CSS de impresión "pizarra"
  service.ejs                # Panel de services + card "Parámetros de service" arriba de todo (solo Admin)
  admin.ejs                  # Gestión de usuarios
  empleados.ejs              # Empleados: perfiles por chofer/DNI, documentos, historial, traslado, sincronización y export
  informes.ejs               # Admin → Correos: destinatarios, asunto/cuerpo, días, toggle, vista previa, enviar reporte de vencimientos, novedades de flota y choferes/movimientos
  centros.ejs                # Centros de Trabajo / Obras (lista, catálogo, modales crear/editar/eliminar)
  partials/head.ejs          # Head con SDKs CDN
  partials/sidebar.ejs       # Sidebar navegación
  partials/footer.ejs        # Firebase init + auth-client.js
public/js/
  auth-client.js             # Helpers: isAdmin(), getAuthHeaders(), deleteWithBackup(), etc.
  empleados.js               # UI de Empleados: perfiles, filtros, traslado, desasignar, historial, documentos y export
  dashboard.js               # Dashboard: clock, search, modales alertas, fleet health, empresas, alertas VTV/choferes
  vehicles.js                # CRUD, bulk delete, filtros, import CSV/Excel (modal edit NO cierra con click afuera)
  vehicle-detail.js          # Combustible + repuestos CRUD + reglas de service (getServiceRegla/applyReglaServicio/updateProximoKm) (sin backdrop click-to-close en modal)
  maintenance.js             # CRUD mantenimientos
  service.js                 # Panel services + alta/edición de servicios + UI de "Parámetros de service" (load/render/save)
  reports.js                 # Reportes: 3 cards (Flota, Documentación, Vencimientos) + export Excel/PDF/print
  admin.js                   # Roles de usuario
  informes.js                # Admin → Correos: UI, renderLocal(), banner de servicio, Enviar reporte de vencimientos, novedades de flota y movimientos de choferes
  centros.js                 # Obras: tabla, catálogo, asignar/devolver, editar, eliminar
scripts/
  subir-documentos.js        # Sube la carpeta PATENTE/ a producción (pull+add+commit+push) → npm run subir:docs
  cargar-vencimientos.js     # Vencimientos desde Excel de PATENTE/Vtos/ → npm run cargar:vencimientos
  generar-control-documentacion.js  # Genera CONTROL_FALTANTES / CONTROL_VENCIDOS en PATENTE/Reportes/ → npm run generar:control
  generar-control-matafuego.js      # Genera CONTROL_MATAFUEGO_MIXERS / _RESTO (sin matafuego) + _TODOS (flota entera agrupada por tipo) → npm run generar:matafuego
  marcar-cedulas-no-vence.js        # Marca documentacion.cedula.noVence en los vehículos sin fecha (SIN alias npm) → node scripts/marcar-cedulas-no-vence.js [--apply]
  informe-vencimientos-semanal.js   # Informe semanal: PDF en informes/ (+ mail opcional SMTP) → npm run informe:vencimientos
  instalar-tarea-vencimientos.bat   # Crea la tarea "Falpat Informe Vencimientos" (viernes 08:00); correr como Admin
  ejecutar-informe-vencimientos.bat # La llama la tarea programada; corre el script con --sin-abrir
  generar-pdf-seguros.js            # PDF de control de seguros de toda la flota por compañía → npm run generar:pdf-seguros
  copiar-docs-choferes.js           # Copia DNI/Registro a la carpeta de red de Choferes (dry-run; --apply) → npm run copiar:docs-choferes
  cargar-compania-seguros.js        # Completa seguro.compania vacío (dry-run; --apply) → npm run cargar:companias
  limpiar-service-fields.js         # Recalcula proximoService* desde la subcolección services (--dry-run) → npm run limpiar:service
  inspeccionar-counters.js    # SOLO LECTURA: cómo se llaman los docs de counters y si hay internos duplicados → npm run inspect:counters
  desasignar-empleado.js      # Desasigna perfil de todas las patentes o --patente=; dry-run por defecto, --apply escribe → npm run desasignar:empleado
tests/
  fake-firestore.js          # Firestore falso en memoria (permite testear escrituras sin producción)
  helpers.js                 # Lo inyecta en require.cache + monta routes/*.js + reporter
  escrituras.test.js         # Auth, roles, obras, elementos, vehículos → npm run test:escrituras
  negocio.test.js            # Contador del catálogo, recomputeServiceSummary, FieldValue.delete() → npm run test:negocio
  vehiculos-numeracion.test.js  # Numeración de vehículos (código cliente) → npm run test:numeracion
  import-vehiculos.test.js   # Import masivo de vehículos (código cliente) → npm run test:import
  deshabilitado-orden.test.js  # Campo deshabilitado + orden de Vencimientos → npm run test:deshabilitado
  informes-config.test.js    # Config del informe, plantillas y cron → npm run test:informes (45 checks)
  email-layout.test.js       # Layout HTML compartido, cuerpo a párrafos, vencimientos y mailer Brevo → npm run test:email-layout (18 checks)
  informe-flota.test.js      # Novedades de flota: período, filtros, correo, pendientes y errores → npm run test:flota (44 checks)
  informe-empleados.test.js  # Choferes y movimientos: altas, traslado/desasignación, cambios de vencimiento y cursor → npm run test:empleados-movimientos (40 checks)
  empleados.test.js          # API Empleados con fake Firestore y GitHub mockeado (traslado, cartel, desasignar) → npm run test:empleados (73 checks)
  github-empleados.test.js   # Helpers PATENTE/EMPLEADOS/ y exclusión del árbol de patentes → npm run test:github (13 checks)
  equipos-instrumentos.test.js  # Reglas de Equipos e Instrumentos, tolerancias y catálogo → npm run test:equipos (61 checks)
  inventario-casares.test.js # Import/inventario Casares → npm run test:inventario (21 checks)
  README.md                  # Cómo escribir tests + las trampas del fake
PATENTE/
  {patente}/{tipo}.ext        # Documentos obligatorios versionados (fuente leída por la app en Vercel)
  EMPLEADOS/{id}/{tipo}.pdf   # DNI/Registro por perfil de chofer (no entra en el árbol de patentes)
  Reportes/                   # Excel de control generados por npm run generar:control y npm run generar:matafuego (ignorados por git)
```

## Firestore Collections

### `vehicles`
Campos clave: patente, interno, tipo, subtipo, marca, modelo, año, chasis, numeroMotor, capacidadCarga, kilometraje, horometro, estadoGeneral, vtv (map), seguro (map), proximoServiceKm, proximoServiceFecha, centroTrabajo, **chofer**, empresa, observaciones, fotoURL, multas[], documentos[]

> **El campo del chofer es `chofer`, NO `conductorHabitual`.** Census del 2026-10-02: `chofer` está en **23 de 57** vehículos, `conductorHabitual` en **1** (resto viejo de una versión anterior). Todo el código lee `v.chofer || v.conductorHabitual || ''` (`routes/admin.js:402,586`, `public/js/dashboard.js:280,328`), así que al escribir usá siempre `chofer`. Si la columna Chofer de un Excel sale vacía, es que el vehículo no tiene el dato cargado: **no es un bug.**
Subcolecciones: `combustible` (fecha, litros, importe, tipo, km, proveedor), `repuestos` (fecha, pieza, costo, proveedor, tipo), **`services`** (fecha, tipo, km, intervaloKm, proximoKm, proximoFecha, costo, proveedor)

> **No existe la colección `maintenance` ni `routes/maintenance.js`.** Se
> fusionó con services: los mantenimientos viven en `vehicles/{id}/services` y
> se listan vía `GET /api/vehicles/:id/services` y `/api/vehicles/services/panel`.
> Las referencias a `routes/maintenance.js` que quedan en esta doc y en
> `documentacion/README.md` son un residuo a limpiar.

### `users`
Campos clave: role (Admin|Usuario), displayName, email

### `employees`
Perfiles de chofer creados desde `/empleados`: `nombre`, `nombreNormalizado`, `clave` (nombre normalizado + DNI), `dni`, `registro`, `vencimientoDNI`, `vencimientoRegistro`, `activo`, `patenteActual` (`null` = disponible), `documentos.{dni,registro}` con `{ruta,presente,adjunto}`, `conflictos[]`, auditoría. Subcolección `historial/{id}`: `patente`, `interno`, `desde`, `hasta` (`null` = vigente), `motivo`, `creadoPor`, `actualizadoPor`. El chofer reemplazado nunca se borra: se cierra su historial y queda `Sin asignar / Disponible`, con PDFs en `PATENTE/EMPLEADOS/{id}/`. Los vehículos sin chofer se marcan con `documentacion.dni|registro.sinChofer = true`, `noVence = true` y `chofer: ''` (no son faltantes ni pendientes). Detalle: `documentacion/Update_2026.11.21_empleados.md`.

### `counters`
Doc con campo `current` para auto-increment. Hay **varios docs**, no uno solo. **VERIFICADO contra producción el 2026-09-29 con `npm run inspect:counters` (solo lectura):**

| Doc | `current` | Quién lo usa |
|-----|-----------|--------------|
| `counters/herramienta` | 3 | `getNextCatalogNumber()` → prefijo `H` |
| `counters/equipo` | 3 | ídem, prefijo `E` |
| `counters/ropa` | 3 | ídem, prefijo `R` |
| `counters/material` | 2 | ídem, prefijo `M` |
| `counters/vehiculo` | **NO EXISTE** | solo si se agrega un elemento de tipo vehículo al catálogo |
| `counters/vehicles` | **NO EXISTE** | `getNextVehicleNumber()` (cliente) |

**La doc histórica estaba mal:** decía `vehicles-{tipo}` y `cat-{prefijo}`. **No existe ningún doc con esos nombres.** El código busca `doc(tipo)` y **acierta**: los 4 counters del catálogo existen, así que la rama de incremento es la que corre y el fix `d98d8d8` sí es efectivo.

**Los 2 counters de vehículo NO existen**, y es el dato importante: la numeración de vehículos **siempre** cae en la rama "derivar del máximo de los internos reales". Por eso nunca hubo duplicados (y por eso el bug llevaba tiempo latente). Pero apenas se cree el doc, a la segunda alta se disparaba — por eso el fix de `auth-client.js:270` era urgente, no cosmético.

### `config` (documentos de configuración)
- `config/informesMail` → config del informe de vencimientos (ver `lib/informe-config.js`).
- `config/informesNovedadesFlota` → `ultimoEnvio` (fecha de corte del último envío de novedades **aceptado** por el mail) + `actualizadoPor`. Si no existe, el primer resumen cubre los últimos **7 días**. Lo escribe `guardarEnvio()` de `lib/informe-flota.js` **después** de que el mail fue aceptado.
- `config/informesEmpleados` → `ultimoEnvio`, `ultimosVencimientos` (snapshot por perfil de DNI/Registro para mostrar anterior → nueva) y `actualizadoPor`. Si no existe, el primer resumen cubre los últimos **7 días**. Lo escribe `guardarEnvio()` de `lib/informe-empleados.js` **después** de que el mail fue aceptado.
- `config/serviceParametros` → `{ items: [{ nombre, km, meses, fijo }], actualizadoEn, actualizadoPor }`. Creado el 2026-11-21; **21 ítems en producción**, de los cuales **10 `fijo:true`** (los 5 de km + los 5 solo por fecha) y 11 sugerencias no fijas. Si el doc no existe, se usan los defaults de `lib/service-parametros.js` y de `SERVICE_PARAMS_DEFAULT` (cliente). Ver sección "Parámetros de service" en Patrones importantes.

### `centros` (Centros de Trabajo / Obras)
Doc de catálogo por obra: `nombre`, `estado` (`activa`|`pausada`|`cerrada`), `ubicacion`, `observaciones`, `createdAt`, `updatedAt`.
Subcolección `elementos/{docId}`: `elementoId`, `elementoTipo` (`vehiculo`|`herramienta`|`equipo`|`ropa`|`material`), `fechaAsignacion`, `fechaDevolucion` ("" = asignado), `origenCentro`, `observaciones`.
**Se puede eliminar una obra, pero `DELETE /api/centros/:id` se niega con 409 si queda algún elemento sin devolver** (lee la subcolección y filtra en memoria, NO con `where('fechaDevolucion','==','')`: los elementos viejos no tienen ese campo y se colarían). Detalle: `documentacion/Update_2026.09.28.md`.

### `elementos_catalogo`
Catálogo de elementos no-vehículo: `nombre`, `interno` (con prefijo por tipo), `tipo`, `marca`, `modelo`, `descripcion`, `stock`. Alimenta el selector de elementos de las obras. Editable desde la pestaña Catálogo de `/centros`.

## Auth y permisos
- `isAdmin()` = `currentUserData?.role === 'Admin'`
- Middleware: `verifyToken` (API), `requireAdmin` (API 403), `loadUser` (SSR global), `requireAuth` (redirect a /login), `requireAdminPage` (redirect a /dashboard)
- Primer usuario registrado se convierte automáticamente en Admin
- UI Admin-only: botones editar/eliminar, checkboxes bulk, barra bulk, import CSV, botón Nuevo
- `GET /api/vehicles/services/parametros` necesita solo `verifyToken`; el `PUT` del mismo path exige además `requireAdmin` (403 para `Usuario`).

## Patrones importantes
- **Bulk delete:** Los checkboxes se renderizan condicionalmente (`isAdmin()` en JS y `currentUserData?.role === 'Admin'` en EJS). `deleteMultipleWithBackup()` descarga backup JSON antes de eliminar.
- **Auto-increment:** `getNextVehicleNumber()` — **es CLIENTE**, está en `public/js/auth-client.js:258` (no en `routes/`), usa transacción en `counters/vehicles` y genera `V-XXX`. **Tenía el mismo off-by-one que el del catálogo** (guardaba `{current: max}` y devolvía `max+1`, línea 270) → la segunda alta tras perder el counter repetía el `V-XXX`. **Corregido y cubierto por `npm run test:numeracion`** (16 checks, en `tests/vehiculos-numeracion.test.js`, que extrae la función del archivo por texto y la evalúa con `new Function` contra el db falso). El de `routes/centros.js` (`getNextCatalogNumber`) se corrigió en `d98d8d8`.
- **El import masivo tiene numeración propia** (`executeCsvImport`, `vehicles.js:1160`) y **no hereda** las protecciones de `getNextVehicleNumber()`. Por eso tiene su propia suite: `npm run test:import` (17 checks, `tests/import-vehiculos.test.js`). Cualquier cambio acá necesita el mismo tratamiento que un counter.
- **Real-time:** Todas las páginas usan `onSnapshot()` de Firestore, no hay recarga manual.
- **Toast + modales:** `showToast()`, `showModal()`, `hideModal()` en auth-client.js.
- **Filtros dinámicos:** `populateFilterDropdowns()` llena selects desde los datos reales de Firestore.
- **CSV/Excel import:** Usa PapaParse (CSV) y XLSX (Excel) con preview y validación de duplicados.
- **Backup defensivo:** Antes de eliminar registros, se descarga backup completo de la base.
- **Parámetros de service (2026-11-21):** config editable en `config/serviceParametros` (ver `lib/service-parametros.js`). Defaults **21 ítems / 10 fijos**: 5 por km (`Cambio de aceite` 10000, filtro de aceite 10000, combustible 20000, aire 30000, habitáculo 15000; `meses:null`) y 5 **solo por fecha** (`Engrase de Pluma y Chasis` 3, `Engrase de Chasis` 3, `Sopleteado de Filtro de Aire` 3, `Calibrado de ruedas` 2, `Calibrado de Luces` 2; todos `km:null`). Las 11 sugerencias no fijas solo alimentan el `<datalist>`, **no autocompletan nada**. Api: `GET /api/vehicles/services/parametros` (`verifyToken`, cualquier usuario) y `PUT` (`verifyToken + requireAdmin`). UI: card `#svc-parametros` **arriba de todo** en `/service`, más link Admin-only en Utilidades (sidebar, mobile-menu y command palette) → `/service#svc-parametros`. Regla crítica en `public/js/vehicle-detail.js`: `soloFecha = item.km == null && item.meses != null` ⇒ **no se aplica la regla por tipo** (`Mixer 30000/9`, `Auto/Camioneta 10000/6`), no se calcula `proximoKm` y el submit usa `conKm = !!(regla && regla.intervalo != null)` para no sumar `km + null`. Un `meses` configurado gana siempre al de tipo; `km` configurado gana al de tipo. Verificado en producción: `AH522SJ` tiene `intervaloKm:null`, `proximoKm:null` y `proximoFecha` cargada para `Calibrado de ruedas`; **no hay datos sucios que limpiar**. Tests: `npm run test:negocio` (39 checks, incluye defaults 21/10 y el caso solo-fecha).

## Documentación obligatoria por vehículo

La documentación (Título, Cédula, Seguro, Registro del chofer, DNI del chofer, VTV) se maneja con la **carpeta `PATENTE/{patente}/`** versionada en git, que llega a Vercel por integración Git. **NO usa Firebase Storage** (plan Spark = sin Storage, 404 bucket).

### Cómo funciona
- **Archivos:** se ponen en `PATENTE/{patente}/` con el nombre del tipo: `titulo`, `cedula`, `seguro`, `registro`, `vtv`, `dni` (solo patente, sin sufijo). Un archivo por tipo, prioridad de extensión `pdf > jpg > jpeg > png`. (Ej. `PATENTE/AG719TT/seguro.pdf`).
- **Los 6 tipos** se leen. El vencimiento de la fila VTV sale del campo `vtv` del vehículo; Seguro del campo `seguro`, Registro de `vencimientoRegistro`, DNI de `vencimientoDNI`; los demás del mapa `documentacion` (carga manual en la web).
- **Subida manual desde la web (Admin):** botón "Subir" en cada slot → `POST /api/vehicles/:id/documentos/:tipo/upload` (routes/vehicles.js). Guarda el archivo en la sub-collección `docsadjuntos/{tipo}` (como bytes) y el metadata en el campo `docsAdjuntos.{tipo}` del vehículo. Límite 700KB (1MB por doc Firestore, plan Spark). PDF/JPG/PNG. El subido PRIORIZA sobre el de la carpeta. Lectura autenticada: `GET /api/vehicles/:id/documentos/adjunto/:tipo` (frontend usa `abrirDocumento(key)`).
- **Eliminación:** botón "Eliminar" en la ficha (solo Admin) → `DELETE /api/vehicles/:id/documentos/:tipo` (routes/vehicles.js), descarga copia de respaldo antes de borrar; borra el archivo de carpeta Y el subido si existen. En Vercel el FS es de solo lectura: borrar localmente + `npm run subir:docs`.
- **Las carpetas vacías NO se versionan en git** (git ignora carpetas vacías); se suben solas cuando tienen archivos.
- **Vencimiento:** se carga **MANUALMENTE** en la web (ficha del vehículo → Documentación). La app NO lee la fecha del PDF (se decidió abandonar la detección automática).
- **Lectura backend:** `GET /api/vehicles/:id/documentos` (routes/vehicles.js) lista los archivos de `PATENTE/{patente}/` más los subidos en Firestore; static `/documentos` en server.js sirve los archivos de la carpeta.

### Cómo subir documentos a producción (carga masiva)
1. Poné cada PDF en `PATENTE/{patente}/` en la PC local.
2. Cargá la fecha de vencimiento en la web (por vehículo).
3. Publicá manualmente con **un solo comando**:
   ```
   npm run subir:docs
   ```
   También se puede hacer doble clic en `PATENTE/Update.bat`, que ejecuta el
   mismo comando desde la raíz y deja visible el resultado. No hay watcher: los
   cambios locales no se suben al guardar el archivo.
   El script (`scripts/subir-documentos.js`) hace `git pull origin main` → detecta qué vehículos se tocaron → `git add PATENTE/` → `git commit` → `git push origin main`. Solo toca la carpeta `PATENTE/` (no commitea código).
4. Vercel despliega automáticamente (~1-2 min).

   **El script incluye todos los cambios Git dentro de `PATENTE/`, no solo PDFs
   reconocidos.** Revisar nombres/contenido antes de ejecutarlo. Los Excel `.xlsx`
   están ignorados por `.gitignore` y no se publican con `subir:docs`. Subir un
   documento no carga su vencimiento: esa fecha se ingresa aparte en la ficha o
   con `scripts/cargar-vencimientos.js --archivo=...`.

- **Carga desde la ficha Admin:** es independiente del BAT; el endpoint usa
  `GITHUB_TOKEN` para subir el PDF directamente a GitHub. Los reportes/listados
  leen desde GitHub porque `.vercelignore` excluye `PATENTE/` del bundle, y sus
  árboles pueden quedar cacheados hasta 10 minutos. No asumir que el static
  `/documentos` sirve esos archivos desde el filesystem de Vercel.

### Renovación de seguros (póliza de la aseguradora → por patente)
Cuando llega un PDF con todas las constancias juntas, el **procedimiento completo está en `documentacion/PROCEDIMIENTO-SEGUROS.md`** (se repite con cada renovación; leído antes de arrancar). Resumen: el PDF va a `PATENTE/Seg/` → separar con PyMuPDF (1 pág = 1 vehículo, campo `PATENTE:`, **sin OCR**) en `PATENTE/Seg/{PATENTE}.pdf` → **mover** el viejo a `PATENTE/{patente}/BACKUP/seguro_al DD.MM.YY.pdf` (fecha de **modificación** del archivo) → copiar el nuevo como `seguro.pdf` → cargar la fecha con un Excel `SEGUROS_RENOVACION_<fecha>.xlsx` (columnas `Patente | Tipo documento | Vencimiento | Nota`) + `node scripts/cargar-vencimientos.js --archivo=...` (**dry-run primero**). **Nunca** correr `npm run cargar:vencimientos` sin `--archivo`: revierte fechas. Últimas aplicaciones: 2026-10-03 (7 vehículos) y 2026-10-06 (31 vehículos, póliza 30457810).

### Nota crítica
- **Storage no disponible** (no intentar migrar a Firebase Storage; el bucket no existe en el plan gratuito).
- `config/firebase.js`: el Admin SDK local necesita `projectId: sa.project_id` explícito.
- `titulo/` (41 PDFs) es el patrón previo de versionado que replicó `PATENTE/`.

## Registro de cambios recientes (para puesta al día de IA)

- **Sesión 2026-12-28 (Documentos de flota: `NYR481`, `AA704LJ`, `AD957RY`, `AH919IQ` y corrección de `AI417ZZ`; commits `e788513` y `634fe60` publicados en `main`, sin cambios de código)** — detalle completo en `documentacion/Update_2026.12.28_documentos-flota.md`. Se publicaron en GitHub los PDF de esas 5 patentes (`AA704LJ` `vtv`/`cedula`; `AD957RY` `vtv`/`cedula`/`titulo`; `AH919IQ` `seguro`/`vtv`/`cedula`/`titulo`; `NYR481` `vtv` en `e788513`; `AI417ZZ` el `seguro.pdf` que **el usuario ya había corregido** y su `vtv.pdf`) y se escribieron vencimientos en Firestore vía Admin SDK (releídos y verificados; Timestamps a las `15:00:00.000Z` = 12:00 ART, sincronizando `vtv`/`seguro` + `documentacion.<tipo>`): `AA704LJ` VTV `07/12/2027`, `AD957RY` VTV **`28/01/2027`** (próxima a vencer), `AH919IQ` Seguro `07/04/2027` y `documentacion.vtv` `28/08/2027`. **Regla del usuario: las cédulas casi nunca vencen** → `documentacion.cedula = { noVence: true }` **sin `fechaVencimiento`** en `AA704LJ` (traía `10/11/2017` viejo, avisado), `AD957RY` (*NO TIENE VENCIMIENTO*) y `AH919IQ` (`SIN VENCIMIENTO`). **`noVence` sólo cuenta si `!doc.fechaVencimiento`** (`routes/admin.js:531`). **No renombrar `PATENTE/AH919IQ/`**: el doc `pptCw8TikE4uiKHDwRRa` (`V065`) ya tenía `patente: "AH919IQ"` (antes `AH999IQ`, que ya no existe). **`AI417ZZ/vtv.pdf` es Certificado de Tipificación (`01/01/2042`), NO RTO**: se publicó pero NO se tocó su `vtv.fechaVencimiento` (`07/08/2027`) ni nada de su Firestore. `git add -A -- PATENTE/` incluyó el borrado del backup viejo de `AI417ZZ` hecho por el usuario (ojo: incluye borrados ajenos). Pendientes anotados: `AA704LJ` sin `titulo.pdf`; `AA704LJ` y `AH919IQ` sin chofer pero sin flags `sinChofer` (cuentan DNI/Registro faltantes); VTVs `Apto` siguen con `resultado: "Pendiente"` (valor válido UI = `"Aprobado"`). Al cerrar la documentación había **3 borrados locales ajenos del usuario** sin stagear en `PATENTE/AH919KE/BACKUP/` (`seguro_al 04.12.26/08.10.26/21.11.26.pdf`) → se dejaron intactos fuera del commit y se usó `FALPAT_ALLOW_PATENTE_PENDIENTE=1` **sólo para el commit de docs** (avisado al usuario); hasta que los publique o restaure, `npm run check:patente` los seguirá listando. `stash@{0}` y `stash@{1}` intactos.
- **Sesión 2026-12-26 (Diagnóstico completo de Empleados, solo lectura; sin cambios de código)** — documentado en `documentacion/Update_2026.12.26_diagnostico-empleados.md` para evaluar `funcion`/`categoriaLicencia` y el pedido de Maribel (ayudantes/operadores sin camión, aviso 90 días + reporte lunes): modelo `employees` y whitelist de `actualizarEmpleado()`, `obtenerEmpleados()` con patentes múltiples, espejos `camposEspejo()` y dirección de `Sincronizar` (`vehicles → employees`), mapa de dependencias y de tests (`test:empleados` 95 checks, `test:informes` 45, `test:empleados-movimientos` 40, `test:github` 13; `npm test` = 484 checks, 0 fallas). Dato clave: `lib/informe-vencimientos.js` (PDF semanal, cron lunes 11 UTC, default **90** días; los comentarios dicen "viernes/30 días" y están desactualizados) **solo lee `vehicles`**, así que los empleados sin camión no aparecen y hoy no hay deduplicación por DNI; `firestore.rules` no tiene regla para `employees` (Admin SDK). `HEAD == origin/main == 6ab284a`, `PATENTE/` limpia, `stash@{0}` y `stash@{1}` intactos.
- **Sesión 2026-12-21 (Empleados: nombres apellido primero y tabla ordenable)** — se corrigieron 9 perfiles para dejar `nombre` como **Apellido y Nombre** (`Alfredo Coronel → Coronel Alfredo`, `Juan Cruz Dovale → Dovale Juan Cruz`, `Juan Molina → Molina Juan`, `Javier Pequer → Pequer Javier`, `Enzo Schlluzar → Schlluzar Enzo`, `Jose Segovia → Segovia Jose`, `Brain Andres Torres → Torres Brain Andres`, `Matias Trigo → Trigo Matias`, `Leonardo Valentini → Valentini Leonardo`); se mantuvo `Schlluzar` aunque los PDF digan `SCHULLZAR` porque el usuario lo confirmó. Nuevo `npm run corregir:nombres-empleados` (dry-run por defecto, `--apply` escribe) actualiza `nombre`/`nombreNormalizado`/`clave` y los espejos en `vehicles` vía `actualizarEmpleado()`. Verificado: 9/9 perfiles y 5 espejos (`AG255NT`, `AC264CZ`, `AH136TE`, `AE943EN`, `AH052ZE`). La tabla de `/empleados` ordena por clic en cualquier cabecera de datos con `▲`/`▼` (`public/js/empleados.js` + `views/empleados.ejs`); `npm test` = 484 checks, 0 fallas. Sin cambios en `PATENTE/`. Detalle: `documentacion/Update_2026.12.21_empleados-nombres-y-orden.md`.
- **Sesión 2026-12-21 (Documentos de choferes: Trigo en AE943EN, corrección de Vivas/Tolosa y Quiroz/Aranda; commit `aa8cbae`)** — se verificó que `AE943EN` ya tenía a Matias Trigo en Firestore y que los PDF de Torres ya habían sido archivados en `PATENTE/EMPLEADOS/YQdKQo0XjHWaIx6ujvsw/` por un `pull` anterior (commits `66a43c2`, `cc0b5b6`, `592bc51`, `d0c5f3f`); no se reutilizó `moverChofer()` para no traerlos de vuelta. Los PNG del usuario se convirtieron en `PATENTE/AE943EN/dni.pdf` y `registro.pdf` (304.983/257.991 B), sin escribir Firestore: con `ruta: null` el visor cae a la patente (`lib/empleados.js:727`). Se detectaron dos cruces de documentos: los PDF de Quiroz Julian eran byte-idénticos a los de Aranda (sus reales quedaron como `*_al 30.11.26.pdf` y se restauraron, respaldando los incorrectos como `*_al 21.12.26_ARANDA.pdf`), y los de Vivas en `AE335KK` eran los de Tolosa de `AH784OY` (OCR `21502322`); los reales de Vivas estaban en `AI417ZZ` (DNI `31532457`) y se copiaron a `AE335KK` con respaldo `*_al 21.12.26_TOLOSA.pdf`. Causa: `moverChofer()`/`documentosDeVehiculo()` archivan por carpeta y tipo sin validar el DNI impreso (`lib/empleados.js:481`, `lib/github-docs.js:66`), así que un archivo mal ubicado se propaga. Publicado con `npm run subir:docs` (`aa8cbae`, `HEAD == origin/main`); verificado en GitHub: `AE335KK` 208.559/178.664 B, Quiroz 242.715/155.716 B, `AE943EN` 304.983/257.991 B. El visor de `/empleados` lee de GitHub, no del disco, y la caché del árbol puede tardar ~10 min. Sin cambios de código ni escrituras en Firestore; `stash@{0}` y `stash@{1}` intactos. Detalle: `documentacion/Update_2026.12.21_documentos-choferes.md`.
- **Sesión 2026-12-16 (Correos: plantilla HTML corporativa para los 3 envíos; sin commit)** — nuevo `lib/email-layout.js` con `renderEmailLayout()` y `renderVencimientosEmail()`: encabezado `#0f172a`, etiqueta `GRUPO FALPAT SRL — CONTROL DE FLOTA`, tarjeta de hasta 680px sobre `#f4f6f9`, badges de resumen, títulos de sección en mayúsculas, semáforo (`#fee2e2`/`#fef3c7`/`#dcfce7`/`#e0f2fe`) y footer con tipo de envío y `Sistema de Control de Flota — Grupo Falpat SRL`. `lib/mailer.js` acepta `html` opcional (`htmlContent` en Brevo, `html` en SMTP) junto al texto plano y el adjunto. Vencimientos manuales y del cron usan el cuerpo configurado en párrafos, resumen con total y aviso de PDF adjunto; flota separa Altas / Actualizaciones / Pendientes; choferes separa Altas / Movimientos / Cambios / Vencidos y Próximos. `GET /api/informes/vista-previa` acepta `asunto`/`cuerpo` de la pantalla y devuelve `html`; los endpoints de flota y choferes también lo devuelven. Las vistas previas de `/informes` usan un iframe `srcdoc` con `sandbox=""` para mostrar el HTML sin ejecutar scripts. Tests: nuevo `npm run test:email-layout` (18 checks) y aserciones HTML/texto en flota y choferes; `npm test` = **479 checks, 0 fallas**, `node --check` limpio. Sin Firestore writes, commit ni push; `stash@{0}` intacto.
- **Sesión 2026-12-16 (Admin → Correos: rediseño visual + Choferes y movimientos; commit `55873a0`)** — se rediseñó `/informes` sin tocar la lógica existente: encabezado con acciones separadas por color, `Guardar` movido al pie de **Asunto y cuerpo**, grilla 40/60, variables como badges clicables, badge Activo/Apagado y vistas previas con scroll. El botón principal ahora dice **Enviar reporte de vencimientos** e incluye la fecha de corte. Se agregó la card **Choferes y movimientos** con revisión/envío manual, sin PDF y **sin cron**: altas (nombre, DNI, quién cargó, camión), movimientos (origen → destino y fecha, incluye desasignaciones), cambios de vencimiento DNI/Registro (anterior → nueva, con snapshot cuando no hay registro previo) y vencimientos de choferes activos (vencidos + próximos 90 días). Backend nuevo: `lib/informe-empleados.js`, `GET /api/informes/empleados/pendientes`, `POST /api/informes/empleados/enviar` (`verifyToken` + `requireAdmin`) y cursor `config/informesEmpleados.ultimoEnvio` guardado solo tras mail aceptado. Tests: `npm run test:empleados-movimientos` = **35 OK**; `npm test` = **452 checks, 0 fallas**. Verificado con `node --check` limpio y render EJS con IDs intactos. El hook de Camiones queda marcado en el código para futuras integraciones. Sin Firestore writes ni commit; `stash@{0}` intacto.
- **Sesión 2026-12-11 (Manuales de Equipos e Instrumentos: estilo corporativo; sin commit)** — se regeneró el Manual de Usuario **v3.2** con el estilo del `Manual del Usuario.pdf` original (portada azul, logo, encabezado/pie, tablas, notas, índice con números de página reales) y se creó el **Manual Técnico v1.0** para IT/Admin. Resultado: usuario **35 páginas** (80 entradas de índice, 53+27, 2 figuras) y técnico **17 páginas** (49 entradas en una sola página; la página residual del índice se eliminó ajustando `toc_num.leading`). Se completó el Anexo E del usuario con una tabla de referencias y se corrigieron `?` residuales (`calibración`, `volvió`, `continúa`, `edición`, `liberación`, `acción`); se retiró la fila v3.3 del registro de cambios. Verificado: 0 páginas vacías, 0 "omitida", versiones 3.2/1.0, DOCX con 80/49 headings y 3/1 imágenes. Sin escrituras en Firestore; `stash@{0}` intacto; pendiente revisión visual y commit. Detalle: `documentacion/Update_2026.12.11_manuales-brand.md`.
- **Sesión 2026-12-03 (Manual de Equipos e Instrumentos v3.0; sin commit)** — se reescribió desde cero `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.md` (v2.0 → **v3.0**, 30 páginas) y se regeneraron `.pdf` (30 páginas, 0 vacías, 32 imágenes, 0 residuos Markdown) y `.docx` (435 párrafos, 76 tablas, 3 imágenes). Se agregaron **2 figuras** (flujo operativo y criterio Apto/No apto) y se corrigieron precisiones contra el código real: tema en botón flotante, sin semáforo formal, documentos/periodicidad obligatorios, campos que no bloquean guardado, historial no editable, `Calibración` única, Humedad/Probetas fuera del módulo y `Balanza UTEST` como Peso. Se documentaron permisos, importación JSON FO 07-01, validaciones, No apto/NO USAR y auditoría. El manual original `Manual del Usuario.pdf` no se tocó; no hubo cambios de código ni escrituras en Firestore; `stash@{0}` intacto. Detalle y WSP final en `documentacion/Update_2026.12.03_manual-equipos-v3.md`.

- **Sesión 2026-12-01 (Empleados: cierre del dato `[object Object]`; publicado el 2026-12-01)** — verificación real solo lectura: los 27 perfiles del 11-21 ya están limpios (**0** inválidos en `employees` (29) y `vehicles` (62)), pero `AG092TP` (`oj3yjmLQy6HpuL8q7AzB`) sigue con 2 `Timestamp` en DNI/Registro, que podían regenerar el bug al sincronizar. Se agregó `fechaTexto()` en `lib/empleados.js` (`Timestamp`/`Date` → `dd/mm/aaaa`, inválidos → `''`) y se usa en `construirPerfil()`, `actualizarEmpleado()` y `camposEspejo()`. `tests/empleados.test.js` sumó 5 checks (`test:empleados` = **61 OK**). No se tocó Firestore ni los PDF pendientes de `HOA036`/`AE449YW`; `stash@{0}` intacto.

- **Sesión 2026-12-01 (Empleados: traslado/asignación con flota completa; publicado el 2026-12-01)** — continuación del punto anterior. `views/empleados.ejs`: `emp-traslado-origen` dejó de ser `readonly`, tiene `datalist` (`emp-flota-patentes`) y texto de ayuda; el modal cambia título/botón según traslado o asignación. `public/js/empleados.js`: nueva `cargarFlota()` (`GET /api/vehicles`) y `opcionesPatentes()` (flota activa + patentes legacy de empleados, sin `Baja`/deshabilitados); el selector de destino pasó de **28** patentes con chofer a **56** camiones activos (verificado en producción, solo lectura). La tabla muestra **Asignar** para perfiles con `patenteActual: null`, que abre el mismo modal con origen vacío; el confirm y el toast dicen "asignación" cuando no hay origen. Backend sin cambios: `moverChofer()` ya aceptaba `patenteOrigen: ''` y en ese caso mueve DNI/Registro desde `PATENTE/EMPLEADOS/{id}/`. `tests/empleados.test.js` sumó 4 checks de backend + 5 de UI (`test:empleados` = **70 OK**); `npm test` = **368 checks, 0 fallas**. Sin Firestore writes ni commit; `stash@{0}` y los cambios ajenos de `PATENTE/` intactos.

- **Sesión 2026-11-30 (Empleados: traslado, cartel y desasignación; detalle en `documentacion/Update_2026.11.30_empleados-traslado-y-cartel.md`)** — se confirmó que el traslado `AG388HP` → `AG719US` estaba correcto y que Quiroz Julian quedó activo / Sin asignar; se ajustó el cartel del chofer desplazado y el toast final. Después se detectó un espejo viejo de Quiroz en `AE947GR` aunque su perfil ya tenía `patenteActual: null`: la causa es que `moverChofer()` solo limpia la patente de origen que recibe. Se agregó `desasignarChofer()` en `lib/empleados.js` (búsqueda por `empleadoId` o nombre+DNI, cierre de historial, `sinChofer: true`, respaldo de PDFs), `POST /api/empleados/desasignar` (Admin), botón **Desasignar** en la UI y `npm run desasignar:empleado -- --empleado=<ID> [--patente=<PATENTE>] [--dry-run|--apply]` (**dry-run por defecto**). Dry-run real revisado y `--apply` ejecutado para `AE947GR`: chofer/empleadoId/vencimientos vacíos, PDFs viejos renombrados a `*_al 30.11.26_AE947GR.pdf` en la carpeta del empleado, commits de PDF `bc81865`…`66500db`. `npm test` = **354 checks, 0 fallas** (`test:empleados` 56). No usar `POST /api/empleados/sincronizar` (dirección inversa). Código/tests/docs pusheados en el commit `9fcc0eb`; `stash@{0}` intacto; borrado `D PATENTE/AE449YW/BACKUP/seguro_al 21.11.26.pdf` es ajeno y se deja afuera.

- **Sesión 2026-11-25 (fechas de chofer dd/mm/aaaa; detalle en `documentacion/Update_2026.11.25_choferes-fechas-handoff.md`)** — corrección de visualización/carga de vencimientos de chofer: `employees/{id}` es la **fuente de verdad** y `vehicles/{id}` el espejo operativo; no usar `POST /api/empleados/sincronizar` (copia inversa). Fechas como string `dd/mm/aaaa` con parsers explícitos (`parseFecha`, `fechaParaInput`, `fechaDesdeValor`); no escribir `Timestamp` en `camposEspejo()`. Inputs de vencimiento del modal de vehículo como texto `dd/mm/aaaa`. Commit `87cdc89` pusheado/deployado, y `ce283fb` agregó doc de verificación. `npm test` = **296 checks, 0 fallas**. Pendiente manual: hard refresh y confirmación visual.

- **Sesión 2026-11-21 (módulo Empleados; detalle en `documentacion/Update_2026.11.21_empleados.md`)** — nueva sección `/empleados`: perfiles de chofer por nombre + DNI en `employees`, espejos en `vehicles`, PDFs en `PATENTE/EMPLEADOS/{id}/`, historial de patentes, traslado con verificación antes de borrar, sincronización de perfiles virtuales y guardas `sinChofer` en reportes/Excel/informes (DNI y Registro “No aplica” en vehículos sin chofer). API `/api/empleados` (lectura con `verifyToken`, escrituras Admin, 409 en conflictos). Tests nuevos: `npm run test:github` (**9 checks**) y `npm run test:empleados` (**35 checks** en total actual); `npm test` pasó a 296 checks tras la sesión 11-25. No usar `npm start` si hay stash viejo pendiente; para probar escrituras usar `npm test` con el fake, no bajar `DEV_READ_ONLY=true`.

- **Sesión 2026-11-21 (renovación de seguros 07/04/2027; detalle en `documentacion/Update_2026.11.21_service-y-seguros.md`)** — entrada: `PATENTE\Vtos\seguros\COBERTURA DE SEGUROS 07-04-2027.pdf` (33 páginas, OCR con Tesseract **solo `eng`**, sin paquete `spa`). **Página 33 descartada** (sin `PATENTE:`); quedaron **32 constancias**. Correcciones manuales: `AH7840Y→AH784OY` (cero→O), `AHO52ZE→AH052ZE` y `AHO52ZD→AH052ZD` (O→cero). Se instalaron 32 PDFs en `PATENTE/Seg/{PATENTE}.pdf` + `PATENTE/{patente}/seguro.pdf` con **31 backups** (`AH784OY` no tenía seguro viejo); los PDFs de staging en `PATENTE/Seg/` quedaron, se borró solo `seguros.rar`. Carga con `node scripts/cargar-vencimientos.js --archivo=PATENTE/Vtos/SEGUROS_RENOVACION_2026-11-21.xlsx` (dry-run primero): **13 actualizados / 19 sin cambios / 0 errores**; verificado 32/32 con `seguro.fechaVencimiento='07/04/2027'` y `docsAdjuntos.seguro=0`. También `AH657LB`: Registro `04/08/2027`, DNI `29/09/2041` y seguro `23/10/2027` vía `PATENTE\Vtos\DOCUMENTOS_AH657LB_2026-11-21.xlsx` (+4 PDFs nuevos; fuelle quedó en `_originales`). Commits `60ade3a` y `6e016b7`. **No ejecutar `npm run cargar:vencimientos` sin `--archivo`**: revertiría fechas con el Excel viejo.

- **Sesión 2026-11-21 (Parámetros de service configurables)** — antes los intervalos vivían hardcodeados en `public/js/vehicle-detail.js` y no había UI para editarlos. Ahora `config/serviceParametros` (creado en producción con **21 ítems / 10 fijos**) es la fuente, con `lib/service-parametros.js` (defaults/normalización/get/guardar), `GET /api/vehicles/services/parametros` (`verifyToken`) y `PUT` (`verifyToken + requireAdmin`), card `#svc-parametros` **arriba de todo** en `/service` y link Admin-only en Utilidades (sidebar, mobile-menu y command palette) → `/service#svc-parametros`. Las 11 sugerencias no fijas solo llenan el `<datalist>`. **Fix clave:** los 5 ítems "solo por fecha" (`km:null`, `meses` 2 o 3, `fijo:true`) dejaron de caer en la regla por tipo de vehículo; `soloFecha = item.km == null && item.meses != null`, sin `proximoKm` y con `conKm = !!(regla && regla.intervalo != null)` en el submit (antes `km + null` daba `null`). Verificado en producción: `AH522SJ` ya tenía `intervaloKm:null`/`proximoKm:null`/`proximoFecha` para `Calibrado de ruedas`; no hay datos sucios. Tests: `npm run test:negocio` (**39 checks**), `npm test` OK; `node --check` limpio y EJS Admin/Usuario correctos. Commits `d655e92` y `78e16ff`. Ver detalle y trampas en `documentacion/Update_2026.11.21_service-y-seguros.md`.

- **Sesión 2026-12-01 (Empleados: ver DNI/Registro con perfil sin ruta)** — al querer ver DNI/Registro de **Zanni Eduardo** (`55tEy3D58MtSRJ91Q2OI`) daba `Error: Documento no encontrado`: el perfil tiene `patenteActual: HOA036` pero `documentos.dni|registro.ruta: null`, mientras la tabla marcaba ambos como presentes porque los PDF están en `PATENTE/HOA036/`. `obtenerDocumentoEmpleado()` (`lib/empleados.js`) ahora hace lo mismo que la UI: intenta la ruta guardada y, si no sirve, cae a `PATENTE/{patenteActual}/{tipo}` usando `leerRuta(..., {tipo})` (acepta variantes de nombre/extensión). Verificación real de solo lectura: `dni.pdf` 306.590 bytes y `registro.pdf` 274.592 bytes leídos correctamente. `test:empleados` = **73 OK**; `npm test` = **375 checks, 0 fallas**. Sin escrituras en Firestore.

- **Sesión 2026-12-01 (Novedades de flota: sin límite de 25 commits)** — el botón "Revisar novedades" fallaba con "Hay más de 25 commits de PATENTE/" porque `config/informesNovedadesFlota.ultimoEnvio` quedó en `2026-11-21T14:49:06Z` y desde entonces hay **32 commits**. `lib/github-docs.js` ya no corta en 25: pagina el listado (`per_page=100`, hasta **500**), procesa los `files` incluidos y pide los detalles faltantes en lotes de 8 para no pasar el timeout; si GitHub falla o se llega al tope de 500, mantiene el error estricto (nunca omite docs en silencio). Verificación real: **30 patentes / 41 tipos** en ~6,5 s. `tests/github-empleados.test.js` sumó 4 checks (`test:github` = **13 OK**); `npm test` = **372 checks, 0 fallas**. Sin escrituras en Firestore.

- **Sesión 2026-11-14 (Novedades de flota en Admin → Correos, en curso)** — nueva sección **independiente** dentro de `/informes` para mandar por mail lo que se cargó, **sin cron nuevo**: `lib/informe-flota.js` (`obtenerNovedades()`, `armarCorreo()`, `guardarEnvio()`), `GET /api/informes/flota/pendientes` y `POST /api/informes/flota/enviar` (`verifyToken` + `requireAdmin`). Junta **(a)** vehículos con `createdAt`/`fechaAlta` o `updatedAt` dentro del período (acción `Alta` / `Datos actualizados`, **excluye deshabilitados**) y **(b)** documentos de `PATENTE/{patente}/{tipo}.ext` tocados según los commits de GitHub (`github-docs.cambiosDesde(..., {estricto:true})`). **Período:** el primero cubre **7 días**; después usa `config/informesNovedadesFlota.ultimoEnvio`, que se guarda **solo si el mail fue aceptado**. **Flujo:** "Revisar novedades" muestra el resumen y "Enviar novedades" pide confirmación con SweetAlert; se puede enviar aunque no haya novedades si hay **documentación pendiente**; si no hay ni novedades ni pendientes responde **409**, si faltan destinatarios **400**. **Orden del correo:** primero **Datos cargados** agrupados **por patente** (Alta / Datos actualizados y qué documentos se actualizaron), y al final **Documentación pendiente** de **toda la flota habilitada**, verificada **contra lo online** (`PATENTE/` en GitHub + `docsAdjuntos`, no el disco local). El `texto` lo arma el servidor y `GET /flota/pendientes` lo devuelve, así la vista previa es idéntica al mail. Usa los mismos destinatarios y `lib/mailer.js`, **solo texto** (el adjunto del PDF pasó a ser opcional). **GitHub estricto:** sin `GITHUB_TOKEN` o si la API falla **no envía** (antes que omitir docs en silencio); ahora pagina y procesa todos los commits de `PATENTE/` en el período (tope de seguridad 500; con 500 o más pide enviar más seguido). `npm run cargar:vencimientos` ahora escribe `updatedAt` **solo si la fecha cambió de verdad** (si no, ensuciaría el resumen). Tests: `npm run test:flota` (**40 checks**, `tests/informe-flota.test.js`) y `npm test` pasó a **238 checks**. **Destinatarios por defecto:** se agregó **`ssaavedra1969@gmail.com`** a `DESTINATARIOS_DEFAULT` (3 en total), así que aplica a **ambos envíos** (vencimientos y novedades) mientras no haya config guardada. **Estado:** el envío real ya se probó en producción y quedó `config/informesNovedadesFlota.ultimoEnvio` con autor. **Pendiente:** probar en producción el formato nuevo (datos por patente + pendientes) en el próximo envío con novedades.

- **Sesión 2026-11-11 (Admin → Correos + Brevo en producción; `documentacion/Update_2026.11.11_informes-brevo.md`)** — nueva página **`/informes`** (Admin) para el informe de vencimientos: config en **`config/informesMail`** (`destinatarios[]` hasta 20, `asunto`, `cuerpo` con placeholders, `dias` 1..365 default **90**, `activo`), `GET/PUT /api/informes/config`, `GET /api/informes/vista-previa` (devuelve `stats`+`vars`; el cliente renderiza con `renderLocal()`), `POST /api/informes/enviar`. **"Enviar ahora" manda lo que está en pantalla** (`resolverEnvio()` pisa lo guardado, no exige Guardar). Envío: `lib/mailer.js` → **Brevo** (`BREVO_API_KEY`) → SMTP → `{enviado:false,motivo}`; remitente `INFORMES_EMAIL_FROM` → `SMTP_USER` → `grupo@falpat.com.ar`. **Cron**: `vercel.json` → `GET /api/cron/vencimientos` lunes **11:00 UTC (08:00 ART)**, protegido con `CRON_SECRET` (`Bearer` o `?token=`), `?forzar=1`/`?mail=0`/`?dias=N`; sin config guardada usa los defaults (`grupo@falpat.com.ar`, `administracion_hormigonera@constructoraalmajo.com.ar`). **Brevo activado**: cuenta **free** (300/día), remitente verificado, envs en Vercel (`BREVO_API_KEY`, `INFORMES_EMAIL_FROM`, `CRON_SECRET`) + **Redeploy** (las env no se aplican solas). Evidencia: `npm test` **197 checks 0 fallas** (informes 41); cron prod `200` (54 vehículos, 32 vencimientos); informe real por Brevo con PDF de **1.134.535 bytes / 32 filas** enviado a la casilla del usuario. Commits `789b1e5`, `12ea3ad`, `bf1c407`, `94f3c90`. **Cambio final del día:** los correos corporativos rebotaban con `550 5.7.1 Blacklisted [France, Europe]` (el servidor del destinatario bloquea las IPs de Brevo), así que **producción pasó a Gmail SMTP** (`SMTP_HOST/PORT/USER/PASS` en Vercel, sin `BREVO_API_KEY`; `lib/mailer.js` prioriza Brevo si la key existe). Verificado en prod: `mail.via = "smtp"`. **Seguridad:** `documentacion/privado/` está en `.gitignore` (credenciales locales: API key de Brevo de respaldo + contraseña de aplicación de Gmail + `CRON_SECRET`; se recrea en cada PC); ambos secretos se compartieron en un chat → **rotarlos** si se van a seguir usando (pasos en `documentacion/BREVO-MANUAL.md` §5 y §9). **Nunca commitear claves** en docs, código ni tests.

- **Publicación de documentos `PATENTE/` (2026-10-24; `documentacion/Update_2026.10.24.md`)** — no existe sincronización automática al guardar archivos locales. `PATENTE/Update.bat` ejecuta manualmente `npm run subir:docs`; el script hace pull fast-forward de `main`, incluye todos los cambios versionables dentro de `PATENTE/`, crea commit y push, y el push inicia el deploy Vercel. `.xlsx` está ignorado. Subir PDF no carga fecha de vencimiento: se actualiza aparte en Firestore. El botón Admin de la ficha sube directamente a GitHub con `GITHUB_TOKEN`; la lectura de listados GitHub puede tener caché de hasta 10 min. Revisar nombres `*_seg.pdf` antes de publicar: el patrón de documento reconocido es `<tipo>.<ext>` dentro de la carpeta de patente.

Últimos commits relevantes: **`634fe60`** (Docs: AA704LJ, AD957RY, AH919IQ y AI417ZZ seguro/vtv, 2026-12-28), **`e788513`** (Docs: NYR481 vtv, 2026-12-28), **`aa8cbae`** (Docs: 5 vehículos — Trigo en AE943EN, corrección Vivas/Tolosa y Quiroz/Aranda, 2026-12-21), **`9fcc0eb`** (Empleados: cartel del chofer desplazado y desasignación sin destino, 2026-11-30), **`66500db`**, **`5a50a86`**, **`9d0a78e`**, **`bc81865`** (PDFs de `AE947GR`, 2026-11-30), **`f55926f`** (manual de Equipos e Instrumentos v2.0, 2026-11-30), **`2719547`** (fix handlers huérfanos de Equipos e Instrumentos, 2026-11-28), **`2b5952c`** (integración real de Equipos e Instrumentos en Utilidades, 2026-11-28), **`22b0a46`** (servir Equipos e Instrumentos en Vercel, 2026-11-28), **`ca27da3`** (demo, tolerancias y manual de Equipos e Instrumentos, 2026-11-28), **`ae9ec74`** ("Fix: auth plantilla Excel, mobile centros y permisos UI", 2026-11-26), **`ce283fb`** (doc verificación choferes, 2026-11-25), **`87cdc89`** ("Choferes: vencimientos dd/mm/aaaa y handoff 2026-11-25"), **`78e16ff`** y **`d655e92`** (service, 2026-11-21), **`6e016b7`** y **`60ade3a`** (seguros 07/04/2027 + `AH657LB`, 2026-11-21). El registro de abajo es temático, no cronológico; para el detalle reciente ver `Update_2026.12.28_documentos-flota.md`, `Update_2026.12.26_diagnostico-empleados.md`, `Update_2026.12.21_documentos-choferes.md`, `Update_2026.11.30_empleados-traslado-y-cartel.md`, `Update_2026.11.28.md`, `Update_2026.11.26.md`, `Update_2026.11.25_choferes-fechas-handoff.md`, `Update_2026.11.21_empleados.md` y `Update_2026.11.21_service-y-seguros.md`.

- **Sesión 2026-10-19 (informe semanal de vencimientos, `documentacion/Update_2026.10.19.md`)** — PDF que comparten **la web y la tarea programada**: `lib/informe-vencimientos.js` (`armarFilas()` + `generarPDF()`), `GET /api/admin/report/vencimientos/semanal/pdf` (`routes/admin.js:647`) y botón **Semanal** en la card Vencimientos. `npm run informe:vencimientos` escribe `informes/VENCIMIENTOS_SEMANAL_<fecha>.pdf` (gitignored) y lo manda por mail si hay SMTP en `.env`; la tarea **"Falpat Informe Vencimientos"** corre los viernes 08:00 (`scripts/instalar-tarea-vencimientos.bat` → `ejecutar-informe-vencimientos.bat`). Cubre **VTV, Seguro, Registro y Service** de los habilitados. **Trampa:** comentarios y tooltip dicen "vencidos + 30 días", pero el código **excluye los vencidos** (`dias < 0`) y la ventana default es **90** (route y script), no 30. A4 horizontal, **una hoja por documento + hoja de resumen**. Aparte, `e406f9f` solo agregó 6 PDF de `PATENTE/LFI597/` (sin código ni Firestore).

- **Sesión 2026-10-03 tarde (Reportes / Vencimientos, detalle en `documentacion/CHANGELOG.md`)** — dos pedidos del usuario sobre la 3ra card de `/reports`, **todo en `public/js/reports.js` + `views/reports.ejs`**, sin tocar backend ni Firestore:
  - **Los `<select>` de documento y empresa se reemplazaron por checklists multiple (`llenarMultiVenc()`)**, con toggle "Todos". `setVencDoc()`/`setVencEmpresa()` **ya no existen**: no volver a agregarlos.
  - **Con 2+ documentos sale fila por vehículo + documento** (antes 1 fila por vehículo con lo más urgente); con 0 o 1 sigue 1 fila por vehículo. Por eso el PDF suma la columna `Documento` y los Excel tienen 7 columnas fijas. El stat de vehículos cuenta **distinctos**, no filas.
  - **Agrupado por empresa** (toggle, y por defecto prendido): grupos de la más urgente a la menos, y **adentro por patente** (`keyFila` en `datosVenc()`; la flecha de orden se muestra en Patente). `g.minDias` es `Math.min()` de las filas. `filas` sale **aplanada en el orden de los grupos**, que es lo que hacen el Excel y el PDF.
  - **Los 3 PDF (Flota, Documentación, Vencimientos) comparten `PDF_TABLA`**: cuerpo 9pt, header 9.5pt negro, grilla 0.5mm #1F2937, pie con página en todas. **Flota y Documentación venían en 5.5pt sin bordes.** `anchosColumnasPDF()` reparte los 273mm de Flota según el largo del texto (son columnas variables, elige el usuario); Documentación y Vencimientos llevan anchos fijos.
  - **Dos trampas:** (1) para medir un PDF hay que mirar **la fecha de modificación**: el harness escribe en `%TEMP%\reporte-test-*.pdf` y hay `ver-*.pdf` viejos que dan readings que ya no corresponden al código. (2) **jsPDF no está en `package.json`** (la app lo carga por CDN): `npm install --no-save jspdf@2.5.1 jspdf-autotable@3.8.2` para probarlos en Node, y `doc.save()` en Node escribe en la **raíz del repo** si no lo mockeás (contaminó `git status` con un PDF).

- **Sesión 2026-10-03 (renovación de seguros, `documentacion/Update_2026.10.03.md`)** — se publicaron 7 certificados nuevos en `PATENTE/` (`e134709`) y se cargó `seguro.fechaVencimiento = 07/10/2026` en los 7 vehículos, **sin tocar código de app** (la fecha ya la resolvía `fechaDocVenc(v,'seguro')`):
  - **Cómo se cargó, sin código nuevo:** Excel a medida `PATENTE/Vtos/SEGUROS_RENOVACION_2026-10-03.xlsx` + `node scripts/cargar-vencimientos.js --archivo=PATENTE/Vtos/SEGUROS_RENOVACION_2026-10-03.xlsx` (dry-run primero). Se llama `SEGUROS_RENOVACION_*` y **no** `CONTROL_VENCIMIENTOS_*` a propósito, para que `excelReciente()` no lo tome por defecto después.
  - **⚠️ No correr `npm run cargar:vencimientos` sin `--archivo`:** el `CONTROL_VENCIMIENTOS_2026-09-07.xlsx` tiene las fechas viejas (07/04/2026, y `AF606JL` en 07/10/**2025**) y **revierte** la renovación.
  - **Bug de rótulo en `scripts/subir-documentos.js`:** el `.trim()` de la línea 50 se comía el espacio inicial de la primera línea del `git status --porcelain` (`" M "`), el parseo `/^.. /` dejaba de matchear y **el primer vehículo de la lista nunca se contaba**. Solo era de rótulo (los PDF siempre se commitearon bien), pero con un solo archivo decía "Docs: 0 vehículos". Corregido: sin `.trim()` y salteando líneas vacías.
  - **Pólizas de `PATENTE/Seg/`** (el usuario las borró después): **13674442** (07/04→07/10/2026, 60 placas, `CERTIFICADOS DE COBERTURAS.pdf`) y **13673743** (24/04→24/10/2026, 23 placas). 4 páginas por certificado con `Dominio: XXXXXX` arriba → **se mapearon sin OCR** (PyMuPDF + texto normalizado a `[A-Z0-9]`). `AG276BQ`, `GKX407` y `LEC583` **no están en ninguna**.
  - **Census de seguros (2026-10-03):** 3 vencidos (`GKX407`, `AG276BQ` -361 d, `LEC583` -181 d), 30 al 07/10/2026 y 5 al 24/10/2026 (**de los 30 solo 7 tienen el PDF nuevo**), 18 sin fecha.
  - Desfase conocido, **no corregido**: el dashboard usa `daysUntil()` (`Math.ceil` sobre la hora, `public/js/auth-client.js`) y los Reportes `diasHastaYMD()` (fecha calendario, `routes/admin.js`): con 30 seguros el mismo día el dashboard puede decir "5" donde el Reporte dice 4.
  - `PATENTE/Seg/` **no** está en `.gitignore` (decisión del usuario). Si se vuelven a poner las pólizas ahí, `subir:docs` las commitea.

**Los tres bugs de numeración de la sesión (todos el mismo patrón: un off-by-one al inicializar un counter):**

| # | Dónde | Síntoma |
|---|-------|---------|
| 1 | `routes/centros.js` → `getNextCatalogNumber()` | La 2ª alta de un tipo repetía el `interno` del catálogo (`H008, H008, H009...`) |
| 2 | `public/js/auth-client.js:270` → `getNextVehicleNumber()` | La 2ª alta de un vehículo repetía el `V-XXX`. **Más grave:** `counters/vehicles` no existe, así que la numeración cae *siempre* en la rama rota |
| 3 | `public/js/vehicles.js:1160` → `executeCsvImport()` | El import no detectaba internos repetidos **dentro del propio archivo**, y su `catch (_) {}` silencioso dejaba el counter atrás → la próxima alta manual reusaba un número |

- **Counters: CONFIRMADO contra producción** con `npm run inspect:counters` (solo lectura). La doc histórica estaba mal: decía `cat-{prefijo}` y `vehicles-{tipo}`; **no existe ningún doc con esos nombres**. Los reales son `counters/{tipo}` — exactamente lo que busca el código. Los 4 del catálogo existen (current 3/3/3/2) y `counters/vehicles` NO existe. **No hay internos duplicados** en ninguna colección (11 elementos de catálogo, **57 vehículos V001-V057**, re-verificado el 2026-10-02). **No hay nada que limpiar.**

- **Import masivo corregido** (`executeCsvImport`) — ahora aborta si un interno se repite dentro del mismo Excel (mensaje distinto al de "ya existe en la base"), y si falla el `set` del counter avisa con el riesgo en vez de tragárselo. `showToast()` ganó un 3er parámetro opcional de duración (default 4000 → las 108 llamadas existentes no cambian; los avisos con `\n` duran 6 s).

- **Harness de tests (`tests/`, nuevo)** — `npm test` = 105 checks en ~4 s, sin tocar producción. `tests/helpers.js` reemplaza `config/firebase.js` en `require.cache` **antes** de montar `routes/*.js`, así que las rutas se ejercitan tal cual están escritas. **Resuelve el problema de probar escrituras:** el `.env` local apunta a la base real y `DEV_READ_ONLY=true` bloquea todo con 403, así que antes no había forma de testear los forms de guardado sin escribir en producción. El harness **no** monta `middleware/dev-readonly.js` a propósito (queda sin efecto igual, porque el `db` es falso). Las 2 suites de cliente (`test:numeracion`, `test:import`) extraen la función del archivo por texto con regex y la evalúan con `new Function` contra el db falso. **Trampas del fake y del harness en `tests/README.md`** — no repetirlas.

- **Auditoría 2026-09-29 — sin hallazgos** — `node --check` limpio en rutas, middleware, config, 14 JS de `public/js` y 8 scripts. Las 19 vistas EJS compilan: 0 includes rotos, 0 assets rotos, 0 tags desbalanceados. Los 63 archivos de `public/` responden 200. CSS balanceado (`themes.css` 448/448). Logs limpios, sin restos de debug. **49 rutas backend vs 28 llamadas del frontend → 0 llamadas rotas.** Las 4 rutas sin guarda son legítimas: las 3 de login + `vehicles/services/panel-mock` (solo datos falsos).

- **Pendiente abierto:** revisión visual de los 4 temas (el punto más ciego — el contrast checker pasa pero no ve un botón mal alineado); limpiar las referencias a `maintenance` (módulo que ya no existe, ver arriba); `panel-mock` sin auth y `/service` sin `requireAdmin`.

- **Vencimientos del dashboard (commit `0ecb9a8`)** — cada tipo de documento se cuenta dos veces en `public/js/dashboard.js`: `vencidos` (fecha pasada) y `proximos` (1 a 30 días). **El número grande de la tarjeta cuenta solo los que están por vencer** (es la lista de trabajo) y los vencidos van aparte con su cantidad. Estado real de la flota: 28 por vencer / 25 vencidos (VTV 2+6, Seguro 26+10, Cédula 0+6, Registro 0+2, DNI 0+1). La documentación sale de la **carpeta `PATENTE/{patente}/`**, no del mapa `documentacion`; el archivo subido desde la web tiene prioridad. Service sigue por fecha y por km. Detalle: `documentacion/Update_2026.09.28.md`.

- **Nueva sección "Vencimientos" en Reportes (2026-10-01)** - `GET /reports` (solo Admin) suma una 3ra card `#sec-vencimientos` a las 2 que ya había (son **cards apiladas, no tabs**), alimentada por el mismo `GET /api/admin/report/flota`. Cubre los **7 tipos que vencen** (VTV, Seguro, Service, Matafuego, DNI, Registro, Cédula) con **7 filtros** combinables (ventana 15-365 días, documento, estado, empresa, centro, tipo, texto) + export **Excel** (XLSX) y **PDF** (jsPDF portrait) + `printVenc()` que aísla la tabla y fuerza `@page portrait` (se limpia en `afterprint`). **El Título NO está en `VENC_TIPOS`**: no vence nunca (su control es "¿está o no está?"), así que vive solo en la card Documentación. Ojo: `routes/admin.js` **sí** sigue devolviendo `tituloFecha`/`tituloDias`; es la vista la que lo ignora.
- **Vencimientos: una fila por vehículo, 6 columnas (2026-10-02 → Chofer 2026-10-15)** - La tabla pasó de 23 columnas a **Patente, Interno, Tipo, Chofer, Empresa y Vencimiento** (`f04c43e` agregó Empresa; **Chofer se agregó el 2026-10-15**: `filaVenc()` suma `td.col-chofer` con ellipsis a 160px + `title`, `renderVenc()` la `<th>` clicable — `orderVal(r.v,'chofer',...)` funciona sin código extra, y el encabezado de grupo pasó a `colspan="6"`). `Tipo` es el tipo de vehículo. Un vehículo sale **una sola vez**: con un documento elegido en el filtro se muestra esa fecha, con `Todos` la **más urgente**; el nombre del documento y los días van en chico dentro de la celda, no en columnas. Filtros de estado y stats se calculan sobre **la misma fecha mostrada**, así que `Seguro` + `≤15d` ya no incluye vehículos vencidos en VTV. Orden por defecto **Vencimiento ascendente**. Los filtros `empresa`/`centro`/`tipo` comparan con `normTxt()` porque la flota tiene `"mixer"` (22) y `"Mixer"` (1) y el dropdown los separaba en dos opciones. Detalle en `documentacion/README.md` → "Reportes / Vencimientos".
- **Reportes: la documentación salía toda faltante (commit `2da46a4`)** - `GET /api/admin/report/flota` escaneaba `PATENTE/` en el **disco local**, pero `PATENTE/` **no está en el deploy de Vercel** (`.vercelignore` la excluye), así que en producción el scan salía vacío y marcaba "faltan documentos" en los 54 camiones (la flota ya iba por 57; el número no importa, era el total entero). Ahora la fuente real es el **repo**: `lib/github-docs.js` → `listarPatenteGlobal()` (1 request de `git/trees/main?recursive=1` para toda la carpeta) con caché de **10 min** (`arbolPatenteR()` / `invalidarArbolPatenteR()` en `routes/admin.js`). Si el árbol viene `truncated` o falla (sin `GITHUB_TOKEN`), cae al modo de a uno (`gh.listarCarpeta(patente)`). El scan local **se mantiene** y se une con `||` al remoto: en local gana el disco. Además las **3 cards arrancan contraídas** (`.rpt-card.collapsed > .rpt-body { display:none }`), con un **chip de resumen** por sección (`#chip-flota`, `#chip-documentacion`, `#chip-vencimientos`).
- **Reportes: el título del reporte dice QUÉ se imprimió (commit `f04c43e`)** - Un PDF en la pizarra con "Vencimientos" a secas no dice si es el reporte completo o el filtrado por Seguro. `resumenFiltroVenc()` (con `VENC_ESTADOS`) arma una línea tipo `Seguro · Por vencer · hasta 30 días · empresa: X · centro: Y · tipo: mixer · búsqueda: "..."` y se inyecta en dos lugares: `#vc-subtitulo` (bajo el título en pantalla) y el **título del PDF** (con `splitTextToSize`, que corre la línea y recalcula el `startY` de la tabla). Se actualiza en cada `renderVenc()`, así que refleja los filtros en vivo.
- **Impresión de Vencimientos = "pizarra" (commits `0c1c5f0` / `f04c43e`)** - El destino real es una pizarra: los grises claros y las letras chicas no se leen a distancia. El CSS de `body.printing-venc` (en `views/reports.ejs`) pone header de tabla **negro con letras blancas 10pt**, celdas **11pt** con bordes 0.5pt, `white-space: normal`, oculta la descripción web (`.rpt-desc`), saca la flecha de orden, y **anula el recorte de la empresa** (`td.col-empresa`: en pantalla `max-width:200px` + ellipsis con el valor completo en el `title`, al imprimir sin recorte). Las dos líneas chicas de la celda de vencimiento (`.text-[11px]` / `.text-[10px]`) suben a 9.5/9pt.
- **Exports de Reportes (commits `0c1c5f0` / `efd5f71` / `f04c43e`)** - Los 3 PDF (Flota, Documentación, Vencimientos) llevan **logo `fp3d.png` incrustado** (`getLogoBase64()`, cacheado en `_logoB64`) y usan `autoTable`. Vencimientos: **Excel con 8 columnas** (Patente, Interno, Tipo, Chofer, Empresa, Fecha vencimiento, Documento, Dias; `Empresa` con `wch:24`, `Chofer` con `wch:22`) y **PDF con 7** (6 + `Documento` cuando hay 2+ documentos elegidos: Patente, Interno, Tipo, Chofer, Empresa, Fecha venc., Dias — **el nombre del documento ya no sale, la celda lo lleva en la web**), con `columnStyles` de anchos fijos que suman 186 mm (sin Documento: 24/16/24/26/36/26/34; con Documento: 22/15/20/24/32/22/24/27) y letra 9.5–10pt. Días en el PDF: `N Dias Vencidos` / `N Dias a Vencer`.

  **Lo importante para el próximo que lo toque:** las fechas de documento conviven en **3 esquemas** y `routes/admin.js` las resuelve con `fechaDocVenc(v, tipo)` en orden **legacy (`vtv/seguro/matafuego.fecha*`) → campo plano → `documentacion.<tipo>.fechaVencimiento`**. Verificado contra Firestore: **0 fechas sin detectar** en los 8 tipos. **Census re-verificado contra producción el 2026-10-02 con 57 vehículos** (todos en servicio, `V001`..`V057`, sin internos repetidos): VTV 39, Seguro 37, **Service 13**, Matafuego 2, DNI 6, Registro 3, Cédula 6 (+29 con `noVence`), **Título 0**. O sea: **la columna Título sale vacía siempre** y Matafuego casi, porque así están los datos, no por un bug.

  **Service es el caso especial:** no es un documento, es derivado. `fechaDocVenc` no lo cubre; usa `proximoServiceFecha` (13 vehículos) con fallback al `proximoFecha` más cercano de `serviceSummary`. **Ojo, el fallback hoy no aporta nada:** re-verificado el 2026-10-02, los 13 vehículos con `proximoServiceFecha` son **exactamente los mismos 13** que tienen fecha en `serviceSummary` (V008, V010, V014-V016, V018, V023, V024, V027, V030, V032, V034, V049); el "13 → 18" que se midió el 2026-10-01 era de otra fecha de corte. El código se queda como está (es una red de seguridad gratis), pero **no esperes que hoy agregue vehículos**: si tocás `resumenService()`, el test que importa es que no haga perder fechas, no que las sume.

  Dos bugs detectados **revisando el código, no los tests** (no estaban cubiertos): (1) el orden por columnas de documento estaba roto, porque `orderVal(a.v, "v:vtv")` busca la propiedad `"v:vtv"` en el vehículo y nunca existe, así que todas las filas empataban y no ordenaba nada; ahora `v:` se resuelve contra los `dias` de ese documento. (2) El stat "Sin fecha cargada" era **0 fijo** (la fila se descartaba antes de poder contarse), así que la card se eliminó. Además `getElementById("vc-docs")` quedaba **duplicado** (dos stats con el mismo id) y `vencFiltrada` mezclaba mayúsculas (`Relevant`).

- **Cédulas sin vencimiento (`node scripts/marcar-cedulas-no-vence.js [--apply]`)** - `scripts/marcar-cedulas-no-vence.js` marca `documentacion.cedula = { noVence: true }` en los vehículos **sin fecha de cédula**; **nunca pisa una `fechaVencimiento` existente**. **SIN alias npm:** se corre con `node`. Sin `--apply` es dry-run. Estado: **21 vehículos marcados** el 2026-10-01 (29 en total con `noVence`, 6 con fecha real que se respetaron). Sirve para que los envíos de cédula no se cuelguen en el reporte de vencimientos.

- **Excel de control de documentación (`npm run generar:control`)** — `scripts/generar-control-documentacion.js` genera en `PATENTE/Reportes/`: `CONTROL_FALTANTES_YYYY-MM-DD.xlsx` (un renglón por documento faltante) y `CONTROL_VENCIDOS_YYYY-MM-DD.xlsx` (documentos vencidos). `npm run generar:matafuego` agrega **3** archivos: `CONTROL_MATAFUEGO_MIXERS_*.xlsx` y `CONTROL_MATAFUEGO_RESTO_*.xlsx` (los vehículos **sin** matafuego, separados) y **`CONTROL_MATAFUEGO_TODOS_*.xlsx`** (los 3 anteriores no: **toda la flota, con y sin matafuego, agrupada por tipo**). Se regeneran con esos comandos; **los `.xlsx` NO van a git** (ignorados), así que en otra PC hay que correrlos.

- **Matafuego: informe completo por tipo (2026-10-03, `scripts/generar-control-matafuego.js`)** — 3 pedidos del usuario sobre este Excel: (1) un informe con **todo junto, con y sin matafuego**; (2) los que decían **"Sin dato" ahora dicen "Sin Matafuego"**; (3) **agrupado por tipo**. Las 3 salidas usan las mismas 9 columnas (Patente, Interno, Chofer, Tipo, Centro, Estado matafuego, Vence matafuego, Documentacion faltante, Empresa).
  - `estadoMatafuego()` ya **no distingue** "Sin dato" del "estado Sin Matafuego": en los dos casos devuelve `'Sin Matafuego'` con `sinMatafuego: true`. Para no perder el dato, la fila lleva `sinDato` (flag, **no es columna**) y la consola lo cuenta aparte. `filaDe()` es la **única** constructora de filas de las 3 salidas (antes el `forEach` armaba el objeto inline).
  - `_TODOS_` se arma con `agrupadoPor: 'tipo'`: `escribir()` mete una fila de encabezado **combinada** (`mergeCells` A:I) por tipo, con `N vehiculos · M con matafuego`. **El autofiltro se omite en las salidas agrupadas**: con filas de encabezado en el medio, el filtro las mezcla.
  - **El tipo se agrupa con `normTipo()`** (minúsculas + trim, la misma clave que la app): sin eso "mixer" (22) y "Mixer" (1) salían como dos grupos del mismo tipo. Los grupos van por nombre (`localeCompare` con `sensitivity: 'base'`) y **adentro van por patente**, en orden natural (`cmp` con `{numeric:true}`, para que AH2 vaya antes que AH10). El agrupado lo hace **solo `escribir()`** (es quien mete las filas de encabezado): no agrupar antes en `main()`, porque `escribir()` vuelve a agrupar por su cuenta y descarta el pre-orden. Por eso `cmp` vive a nivel de módulo.
  - **`MIXERS` y `RESTO` no van por patente**: siguen ordenados por cantidad de documentación faltante (primero los que más papeles deben), que para ese control es lo que sirve.
  - **Census 2026-10-03 (57 vehículos): 3 con matafuego, y los 3 son mixers** (`AG148TK` — sin `fechaVto`, sale "SIN CARGAR" —, `AF804RU` 31/03/2027, `AE943EN` 18/12/2026). 54 sin: 24 nunca se cargó el campo, 30 marcados "Sin Matafuego". **Los otros 11 tipos de vehículo (Camion, Camioneta, Grua, Achello, Tolva, Bomba Pluma, Bomba de Arrastre, Acoplado, Auto, Utilitario, Camión volcador) no tienen ni un matafuego cargado**: si deberían, el dato falta en Firestore.

- **Editar y eliminar Obras (commit `0ecb9a8`)** — `PUT /api/centros/:id` ahora acepta `nombre` y valida `estado`; `DELETE /api/centros/:id` (Admin) borra la subcolección `elementos` por lotes de 400 y el doc, pero **se niega con 409 si queda algún elemento sin devolver**. En la UI (`views/centros.ejs` + `public/js/centros.js`): botones editar/eliminar en la tabla y en el detalle, 2 modales nuevos, y **guardas `isAdmin()` que falban** (la página es `requireAuth`, no admin-only, así que antes los botones se le mostraban a cualquiera y fallaban con 403). Al abrir el modal de borrado se pide `GET /api/centros/:id` porque **`asignados`/`totalElementos` solo vienen en el detalle, no en la lista**.

- **Rediseño visual del shell (commit `970afba`)** — 4 temas, topbar con reloj, ranking de empresas y services. Ver detalle abajo en "Sistema de temas y shell".

- **Carpeta de Documentación física (`carpeta-docs.ejs`)** — menú **Utilidades → Carpeta Docs** (admin, `target="_blank"`, ruta `GET /vehicles/carpeta-docs` en server.js): imprime **1 hoja (o varias) de índice maestro** (tabla con N°/interno/patente/marca-modelo/año/empresa/folio de los 57 vehículos de la flota, ordenados por interno, paginada en A4 a 20 filas la 1ra página y 26 el resto, con título en todas las hojas y pie "Página X de Y") + **1 carátula por vehículo** (A4 vertical). Cada carátula muestra: folio, interno + patente en grande, N° BET, tipo/subtipo, grilla de 4 datos (marca/modelo, año, chasis, motor; si el campo está vacío queda en blanco para completar a mano) y checklist de los 7 documentos a archivar en orden fijo (Título, Cédula, Seguro, VTV, Registro, DNI, Service) con fecha de vencimiento automática (desde `seguro.fechaVencimiento`, `vtv.fechaVencimiento`, `vencimientoRegistro`, `vencimientoDNI`, `proximoServiceFecha`), casilla "Adjuntado" y celda de folio interno; el número de página corre globalmente (índice + carátulas). Logo incrustado como data URI (`fp3d.png`, calculado en la ruta) para que figure siempre al imprimir. Uso: imprimir el índice y las carátulas, las carátulas en cartulina para separar cada vehículo en el bibliorato.

  **Modo "Solo Novedades"** (Para imprimir solo lo nuevo al agregar vehículos/documentos): la carpeta recuerda la última impresión en Firestore (`config/carpetaDocs.ultimaGeneracion`, se marca con el botón **"✓ Marcar impresos hoy"** → `POST /vehicles/carpeta-docs/marcar`). En modo novedades:
  - **Índice**: siempre completo (no cambió).
  - **Carátulas**: solo los vehículos nuevos (`createdAt >= desde`) o con documentos tocados desde esa fecha; el **folio es estable** (posición en el índice completo, no la corrida impresa) y el contador de pie de página cuenta solo las hojas impresas.
  - **Documentos** (botón verde `GET /vehicles/carpeta-docs/pdf?solo=novedades&desde=YYYY-MM-DD`): vehículo nuevo → todos sus PDFs; vehículo existente → solo los tipos que cambiaron.
  - La detección de documentos tocados la hace `cambiosDesde(fechaISO)` en `lib/github-docs.js`: lista commits de GitHub que tocaron `PATENTE/` desde la fecha (la API de commits no devuelve `files`, por eso fetchea el detalle por SHA, acotado a 25) y filtra con regex `PATENTE/{patente}/{tipo}.ext`.
  - Toggles en la barra de la herramienta: **Solo Novedades** (usa la fecha guardada) / **Ver Todo** (`?desde=all`). Sin fecha guardada aún, todo se considera novedad.
  - `DEV_READ_ONLY=true` (local) bloquea el botón "Marcar impresos hoy" (solo funciona en producción/Vercel).

- **Herramienta "Optimizaciones" — SACADA DEL MENÚ** (commit `fec5469`, 2026-10-01). Antes había una entrada **Utilidades → Optimizar Adjuntos** (`OPTIMIZADOR_URL`, default `http://localhost:8642`) agregada en `9a623eb`; se quitó porque quedó como app local separada (`Optimizaciones\iniciar.bat`). **Ya no existe ni el link ni la variable `OPTIMIZADOR_URL`** — se abre a mano desde el `.bat`. No reintroducirla sin avisar.
- **Sesión 2026-10-02 tarde (documentación de la flota, `documentacion/Update_2026.10.02_tarde.md`)** — cuatro cosas, **ningún cambio de código de app** (los commits `b38c4b3`, `bf465f2` y `7138138` son solo `PATENTE/`):
  - **Columna `Chofer` en los 4 Excel de control**, con las columnas exactas que pidió el usuario. En `generar-control-documentacion.js` (156 + 25 filas) y `generar-control-matafuego.js` (20 mixers + 34 resto). El campo es `chofer` (ver la nota en la sección de `vehicles`).
  - **Los 4 vencimientos que faltaban, cargados sin pisar nada.** `npm run cargar:vencimientos` **NO es una herramienta de auditoría**: su dry-run reporta como "a cargar" los ítems del Excel que ya son idénticos en Firestore (49 vehículos), porque solo escribe, no compara. Para saber qué falta de verdad hay que diffear con un script aparte de solo lectura. Resultado: 90 campos idénticos / **4 faltantes** / 0 conflictos → cargados con `--patente=` uno por uno (`AD718OH` VTV `21/02/2026`, `AD957RY` Seguro `07/10/2026`, `AE192RO` Seguro `07/10/2026` + VTV `15/04/2027`) → re-verificado **94/94 idénticos, 0 diferencias**. `AG889XV` tiene PDF pero no existe en Firestore.
  - **Auditoría de peso de los PDF: 193 archivos, 16 >3 MB (56,1 de 163,1 MB = 34%).** **El usuario decidió NO optimizar: los PDF quedan como están** y la app de `Optimizaciones/` queda como algo opcional. El Excel con los candidatos está en `PATENTE/Reportes/RESCANEAR_2026-10-02.xlsx` (ignorado por git).
  - La app solo reconoce nombres estrictos `PATENTE/{patente}/{tipo}.{pdf|jpg|jpeg|png}`: un archivo con nombre descriptivo largo **no aparece en ningún reporte**. No renombrar los PDF sin actualizar los readers.

- **Docs**: AE192RO vtv optimizado (3,1 MB → 1,14 MB, -63%) y PCS413 cedula estandarizada (commit `af33acd`).

- **Página pública del QR del vehículo (`vehicle-qr-public.ejs`)** — vista móvil que abre quien escanea el QR pegado al camión (ruta `GET /vehicle/:id/qr` en server.js, **pública, sin auth**). Se rediseñó para el usuario común: header con logo Falpat (`/images/fp3d.png` reemplazó al icono de camioncito), sección **Vencimientos** (VTV, Seguro, Service, Matafuego con días restantes/estado de color, se pasa el array `vencimientos` desde el server), y sección **Documentos del vehículo** al final (solo Cédula, Seguro y VTV, solo lectura, enlaces a `/documentos/{patente}/{archivo}`). El server calcula los vencimientos y escanea la carpeta `PATENTE/` (helper `scanDocsCarpeta(patente)` local en server.js, docs del folder = públicos; los subidos manualmente NO se muestran acá porque requieren auth).
- **Ficha interna móvil (`vehicle-detail.ejs` + `public/js/vehicle-detail.js`)** — agregado hero mobile con logo Falpat + chips de vencimientos (VTV/Seguro/Service) y sección "Documentos del vehículo" al final solo en mobile (`md:hidden`). Desktop sin cambios.
- **Menú "Utilidades"** — desktop (commit `970afba`): **ya NO es desplegable**, es un encabezado de sección estático con los links sueltos. Solo el menú móvil (`mobile-menu.ejs`) lo mantiene colapsable. Agrupa Escáner QR + (solo Admin) Stickers QR, Fichas Taller, Carpeta Docs y **Parámetros Service** (`/service#svc-parametros`, agregado el 2026-11-21 también en `command-palette.js` → `ADMIN_NAV`); scanner marca `?pagina=scan`. **Regla: el menú móvil debe tener los mismos destinos que el desktop** — en 2026-10-01 se le agregaron `/centros` y `Carpeta Docs`, que faltaban.
- **Reports re-diseñado** (commit `436140f`): reporte de flota con filtros por cualquier campo, sección documentación, export Excel/PDF, endpoint `/api/admin/report/flota`.
- **Docs**: se agregó el 6to documento obligatorio **DNI del chofer** (commit `4164361`): slot DNI en modal, vencimiento atado a `vencimientoDNI`, upload/lectura/eliminación de subidos, reportes/import/export con DNI.

## Sistema de temas y shell (commit `970afba`)

Todo el diseño vive en `public/css/themes.css` (~1.950 líneas), cargado como **último** stylesheet en `views/partials/head.ejs` para pisar a `styles.css` con los tokens.

### 4 temas (`data-theme` en `<html>`)
| Tema | Fondo | Carácter |
|------|-------|----------|
| `pro` (default) | noche índigo `#0a0b16` | acento eléctrico `#818cf8` |
| `claro` | papel cálido `#d9d1c0` | **teñido, no blanco** — el usuario pidió explícitamente que no sea brillante |
| `industrial` | grafito `#17140f` | ámbar `#fbbf24`, "sensorial flota" |
| `auto` | sigue al sistema | claro apagado `#d5e0e2` / oscuro violeta |

Los 4 se **reescribieron** para que sean visualmente distintos (antes eran casi el mismo azul oscuro). Tema claro lleva 6 superficies distintas, todas taupe, sin blanco puro.

### Tokens derivados (en `:root`)
`--ac-solid` / `--ac-solid-hover` (para que el texto de los botones no dependa del acento), `--grad-brand`, `--grad-brand-text`, `--grad-surface`, `--grad-hero`, `--grad-clock`.

`--grad-clock` se construye con `color-mix(in srgb, var(--ac) 15%, var(--bg-raised))` → `var(--bg-overlay)`, así **se adapta solo a los 4 temas** en vez de tener un color fijo por tema que después se desincroniza.

### Capa de normalización
`themes.css` remapa **73 clases Tailwind estándar** por rol (fondos, textos, bordes). Antes de esto, `bg-white`, `text-gray-800`, etc. ignoraban los temas y rompían el claro. **Al agregar una clase de color nueva hay que pasarle por esta capa o dejarla en tokens.**

### Reloj (`public/js/clock.js`)
Fecha y hora en **formato vertical** (fecha arriba, hora abajo) en una caja de bordes redondeados con degradé. Dos montajes:
- `.topbar-clock` → último hijo de `views/partials/topbar.ejs` (dashboard y vehículos), pegado al margen derecho con `margin-right: calc(var(--sp-5) * -1)`.
- `.clock-float` → esquina superior derecha en las páginas **sin** topbar, oculto en móvil.

**No mover el reloj a `position: absolute`**: se probó y tapó los botones de acción del topbar. Tiene que quedar como hijo flex normal al final de la barra.

### Topbar (`views/partials/topbar.ejs`)
Solo se incluye en `dashboard.ejs` y `vehicles.ejs`. Contiene: menú móvil, migas de pan, buscador global, acciones y reloj. Los botones de acción (Vehículo / Service) están condicionados por `_isAdmin` y por la página actual — **si el usuario no los ve, primero verificar el rol de la sesión, no el CSS.**

### Cache-busting
`server.js` calcula `app.locals.assetV` con el **mtime de `themes.css`**; `head.ejs` lo manda como `?v=<mtime>` en el CSS y los JS. Al guardar el CSS el valor cambia solo. Sin esto el navegador sigue sirviendo versiones viejas y hace perder tiempo.

### Verificación
Scripts temporales en `C:\Users\EFECTI~1\AppData\Local\Temp\opencode\`:
- `contrast.js` — auditor WCAG de los 4 temas. Incluye un chequeo de la caja del reloj sobre el degradé. **0 fallas, 1 aviso informativo** (blanco sobre `--ac` de Pro, combinación que no usa ningún botón real: los botones usan `--ac-solid` y dan 5.4–8.6:1).
- `check-dash.js` — 19 checks del dashboard (7 tarjetas, ranking, services, reloj).
- `check-restore.js` — renderiza `head.ejs` + `topbar.ejs` y verifica que los botones sigan presentes. **Correrlo si se toca el topbar.**
- `audit2.js` / `audit3.js` / `audit4.js` — inventarios de colores inline, arbitrarios y paleta Tailwind.

Corrida rápida: `node --check` en cada JS modificado, llaves CSS balanceadas (447/447), EJS renderizado, y los 4 assets con HTTP 200 en local y en producción.

### Pendiente de armonización
- **118 colores inline** en las vistas siguen hardcodeados → migrar a tokens.
- **3.185 clases Tailwind** de spacing/tipografía/radio sin override propio.
- Auditar los CSS legacy: `theme-switcher.css`, `theme-modern.css`, `theme-premium.css`, `theme-sutil.css`, `styles.css`.
- La command palette recibe la flota real solo en `/vehicles`.
- Sin revisión visual autenticada de los 4 temas en desktop/móvil.

### Quirks importantes (no repetir errores)
- **Pre-commit hook**: bloquea el commit si `HEAD != origin/main`, lo que incluye estar ADELANTADO (commits locales sin pushear). No es un error real: la alerta dice "DESACTUALIZADO" pero aplica también cuando quedaron commits sin pushear. Solución: `git push origin main` del commit pendiente ANTES de commitear de nuevo. Verificar con: `git rev-parse HEAD` vs `git rev-parse origin/main`.
- **Deploy por `vercel --prod --yes` NO equivale a pushear git**: producción siempre quedó al día, pero origin quedó atrás (commit `a1176ec` estuvo solo en Vercel). Al cerrar sesión, chequear que `origin/main == HEAD`. En 2026-11-21 el CLI además devolvió `Error: Not authorized` aunque `npx vercel whoami` responde `ssaavedra1969-3480`: **no hace falta el deploy manual**, un `git push origin main` dispara el deploy automático.
- **Cache-busting al verificar cambios en frontend**: el bundle sirve JS con `?v=<mtime>`; pedir `/js/vehicle-detail.js?v=<hash>` (por ejemplo `?v=78e16ff`) para no leer una versión cacheada y creer que el fix no salió.
- **Server local**: `node server.js` NO recarga en caliente cambios de server.js/rutas (solo vistas y estáticos). Tras tocar rutas: matar el proceso del puerto 3000 (`Get-NetTCPConnection -LocalPort 3000`) y relanzar `node server.js` (o `npm run dev` = `node --watch server.js`). Vistas `.ejs` y `public/` se ven al refrescar.
- **`DEV_READ_ONLY=true` en `.env`**: en local TODAS las escrituras a Firestore están bloqueadas (usa la misma base que producción). Revisar antes de "probar" funciones de guardado. **Para probar escrituras usar `npm test`** (harness con Firestore falso), NO bajar el read-only: escribiría en la base real.
- **La guarda read-only es un MIDDLEWARE montado en `server.js` (`app.use('/api/', devReadOnly)`), NO un bloqueo a nivel Firestore.** Un test/harness que monte `routes/x.js` en su propio Express **se saltea la guarda y escribe en la base de producción**. Para probar endpoints de escritura: (a) montar también `middleware/dev-readonly.js` en el harness, o (b) fakear `config/firebase.js` en `require.cache` con un `db` falso y ejercitar la ruta real (así se prueban batches, 409 y validaciones sin riesgo). Con el fake hay que emular a mano los `where`, los lotes (un `commit` borra SOLO los refs del lote) y `doc.exists`.
- **Un commit por sesión si usás el pre-commit hook**: el hook bloquea cuando `HEAD != origin/main`, así que para commitear un segundo cambio en la misma sesión hay que pushear el primero.
- **Probar contra un fake también destapa bugs reales**: en la sesión del 2026-09-28 el fake de centros encontró que el `PUT` no recortaba `ubicacion`/`observaciones` (el `POST` sí) y que la tabla de obras no tenía guardas `isAdmin()` (la página es `requireAuth`, no admin-only). En la del 2026-09-29 encontró el off-by-one del contador (§2 del registro) — y de paso, que **el mismo bug estaba sin corregir en `public/js/auth-client.js:270`** (numeración de vehículos, código cliente, fuera del alcance del harness).
- **El código cliente se puede testear sin navegador:** `getNextVehicleNumber()` es un archivo que se carga por `<script>` (no ESM), así que se **extrae del texto** con regex y se evalúa con `new Function('db', src + 'return fn;')` inyectándole el db falso. Es la técnica de `tests/vehiculos-numeracion.test.js`. Sirve para cualquier función pura de `public/js/` que solo dependa de `db` y de `Date`. **Ojo: las dos ramas del off-by-one (`set current: max` vs `max+1`) solo se distinguen con un assert sobre el valor persistido**, no con el valor devuelto: las dos devuelven el mismo número la primera vez. El assert clave es que la **segunda** llamada dé un número distinto.
- **`npm run inspect:counters` es SOLO LECTURA** (no escribe en Firestore). Sirve para verificar contra producción cómo se llaman los docs de `counters` y si hay internos duplicados. Re-correrlo si alguien suspects que los counters quedaron desincronizados.
- **La guarda read-only es un MIDDLEWARE montado en `server.js` (`app.use('/api/', devReadOnly)`), NO un bloqueo a nivel Firestore.** Un test/harness que monte `routes/x.js` en su propio Express **se saltea la guarda y escribe en la base de producción**. Para probar endpoints de escritura: (a) montar también `middleware/dev-readonly.js` en el harness, o (b) fakear `config/firebase.js` en `require.cache` con un `db` falso y ejercitar la ruta real (así se prueban batches, 409 y validaciones sin riesgo). Con el fake hay que emular a mano los `where`, los lotes (un `commit` borra SOLO los refs del lote) y `doc.exists`.
- **Un commit por sesión si usás el pre-commit hook**: el hook bloquea cuando `HEAD != origin/main`, así que para commitear un segundo cambio en la misma sesión hay que pushear el primero.
- **Probar contra un fake también destapa bugs reales**: en la sesión del 2026-09-28 el fake de centros encontró que el `PUT` no recortaba `ubicacion`/`observaciones` (el `POST` sí) y que la tabla de obras no tenía guardas `isAdmin()` (la página es `requireAuth`, no admin-only).
- **Los contadores de subcolecciones no vienen en los endpoints de lista**: p. ej. `asignados`/`totalElementos` solo vienen en `GET /api/centros/:id`, no en `GET /api/centros`. Si la UI los necesita, que pida el detalle.
- **Campos con `undefined` en `update()` de Firestore tiran error**: armar el objeto solo con las claves que tienen valor (mismo cuidado que en `cargar-vencimientos.js`).

## Carga masiva de vencimientos (Excel → Firestore)

Herramienta: **`npm run cargar:vencimientos`** → `scripts/cargar-vencimientos.js`.

**Origen:** lee el Excel que genera el análisis de documentos en `PATENTE/Vtos/CONTROL_VENCIMIENTOS_<fecha>.xlsx` (hoja con columnas `Patente | Tipo documento | Vencimiento | Nota`). Toma el archivo más reciente de la carpeta.

**Mapa de campos (mismo patrón que el modal de documentación de la web):**

| Tipo en Excel | Campo principal | Campo genérico |
|---------------|-----------------|----------------|
| VTV | `vtv.fechaVencimiento` | `documentacion.vtv.fechaVencimiento` |
| Seguro | `seguro.fechaVencimiento` | `documentacion.seguro.fechaVencimiento` |
| Registro | `vencimientoRegistro` | `documentacion.registro.fechaVencimiento` |
| DNI | `vencimientoDNI` | `documentacion.dni.fechaVencimiento` |
| Cedula | — (solo genérico) | `documentacion.cedula.fechaVencimiento` |
| Titulo | — (solo genérico) | `documentacion.titulo.fechaVencimiento` |

- Las celdas **`SIN CARGA`** y **`NO VENCE`** se ignoran (no escriben nada).
- Las patentes que no existen en Firestore (solo tienen PDF en `PATENTE/`) se saltan con `SKIP` (ej: AD718OH, AD957RY, AE192RO, AG889XV).
- Uso: `npm run cargar:vencimientos` (escribe), `--dry-run` (solo muestra), `--patente=AB922TD`, `--archivo=PATENTE/Vtos/otro.xlsx`.
- Detalle técnico: NO incluir claves con valor `undefined` en `update()` de Firestore (lanza error) — solo agregar las claves que tienen fecha.

## Optimizaciones — herramienta de adjuntos (FUERA del repo)

Proyecto aparte en `C:\AI\Antigravity\FALPAT srl\Optimizaciones` (no es parte del repo Herramientas). Convierte PDFs/fotos de `PATENTE/` en un **PDF A4 estandarizado y liviano** con marca de agua en banda diagonal **"Propiedad de Grupo Falpat SRL"**. 100% local (Python + Flask + PyMuPDF + Pillow), **no** toca Firebase ni se despliega en Vercel. Solo escribe archivos en la carpeta `PATENTE/`.

- **Arranque:** `Optimizaciones\iniciar.bat` → `http://localhost:8642`. Menú del sistema: la app se abre a mano con `Optimizaciones\iniciar.bat`. **Ya no hay entrada en el menú** (se quitó en `fec5469`).
- **Batch:** `python cli.py` (en `Optimizaciones`) re-procesa toda `PATENTE/`; mueve los originales a `PATENTE/{patente}/_originales/` (excluido de git en `.gitignore`).
- **Reglas internas:**
  - PDF fuente → se rasteriza ~150 dpi y re-encodea a JPEG (comprime escaneos: ej. AE192RO vtv 3,1 MB → 1,1 MB, -63%).
  - Hoja auto-orientada según contenido (apaisada si es ancha) + dos elementos chicos comparten hoja.
  - Salida siempre `PATENTE/{patente}/{tipo}.pdf` (la app ya prioriza `.pdf`).
  - Luego de optimizar, publicar con `npm run subir:docs`.
- **Config:** `Optimizaciones\config.json` (`patente_dir`, `port`, `jpeg_quality`, `watermark_opacity/fontsize/angle`).
