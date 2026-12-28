# 📚 DOCUMENTACIÓN DEL PROYECTO — Mapa de información

> Índice central: dónde está cada cosa del **Sistema de Control de Mantenimiento** (Grupo Falpat SRL).

**Repo:** `https://github.com/ssaavedra1969-png/Herramientas` · **Rama:** `main`
**Producción:** https://falpat-control-de-vehiculos.vercel.app
**Firebase:** proyecto `engaged-card-450213-d7` (Firestore, plan Spark gratuito — SIN Storage)

---

## 1. Esta carpeta (`documentacion/`)

| Archivo | Qué contiene | Cuándo consultarlo |
|---------|--------------|--------------------|
| **`README.md`** | Este índice maestro. Mapa de TODA la información del proyecto. | SIEMPRE, antes de cualquier tarea. |
| **`GUIA-INSTALACION.txt`** | Guía completa para instalar en PC nueva (dependencias, Firebase service account, `vercel`, `.env`). Sección **"ANEXO — REGLAS PARA IA"** con las mismas reglas críticas. | Setear una PC nueva / reconfigurar entorno. |
| **`SETUP.md`** | Resumen corto de `GUIA-INSTALACION.txt` para clonar y correr el proyecto en una PC nueva. | Primeros pasos en máquina nueva. |
| **`CHANGELOG.md`** | Historial de cambios por sesión (features, fixes, commits, deploys, rescates). | Revisar qué se hizo en el pasado. |
| **`MS_BASE.md`** | Análisis de una **posible migración de Firestore → Microsoft SQL Server** (pros/contras). Es un documento de decisión, NO está implementado. | Evaluar futuro de la infraestructura. |
| **`RESUMEN-SESION-*.md`** | Resúmenes detallados de sesiones puntuales (diagnósticos, bugs, decisiones). Patrón: `RESUMEN-SESION-YYYY-MM-DD.md`. | Puesta al día de qué pasó en una sesión concreta. |
| **`PROCEDIMIENTO-SEGUROS.md`** | **Procedimiento paso a paso de la renovación de seguros**: inspeccionar el PDF de la aseguradora, separar una constancia por patente (`PATENTE/Seg/{PATENTE}.pdf`), respaldar el viejo en `BACKUP/seguro_al DD.MM.YY.pdf`, reemplazar `seguro.pdf` y cargar la fecha con `cargar-vencimientos.js`. **Se repite con cada renovación** (ya aplicado el 2026-10-03, 2026-10-06 y 2026-11-21 → póliza 07/04/2027, 32 constancias; detalle en `Update_2026.11.21_service-y-seguros.md`). | Llegó una póliza/constancia nueva de la aseguradora. |
| **`BREVO-MANUAL.md`** | **Manual operativo de Brevo** para el informe de vencimientos: plan free, verificar remitentes, crear/rotar la API key, variables de entorno, límites, entregabilidad (DKIM/DMARC) y problemas frecuentes. **No contiene secretos.** | Tocar remitentes, claves, envíos o el cron de los lunes. |
| **`Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.md`** | **Manual del usuario completo v3.2 (35 páginas)**, para el módulo `/equipos-instrumentos`: inventario, **importación del FO 07-01 desde Excel**, mantenimientos, pruebas de Peso/Presión, No apto, auditoría, roles, validaciones y criterios de control documental. También disponible en `.docx` y `.pdf` dentro de la misma carpeta, con portada corporativa, índice con números de página y 2 figuras. Generado con ReportLab + python-docx; la fuente Markdown es la que se edita. | Explicar o capacitar el uso real de Equipos e Instrumentos. |
| **`Equipos e Instrumentos/MANUAL-TECNICO-Equipos-e-Instrumentos.md`** | **Manual técnico v1.0 (17 páginas)** para IT/Admin: arquitectura, componentes, autenticación, API, modelo de datos, reglas de negocio, importación FO 07-01 (Excel/JSON), configuración, despliegue, pruebas, troubleshooting y anexos (endpoints, campos y checklist). También en `.docx` y `.pdf`, con índice de 49 entradas en una sola página. | Implementar, mantener o auditar técnicamente el módulo. |
| **`Equipos e Instrumentos/PENDIENTE-CARGA-REAL-Equipos-e-Instrumentos.md`** | **Fuera del manual**: estado de la carga real (FO 07-01 ya importado: 18 equipos y 1 registro) y pendientes menores (nombre de `MED-17`, registros de `MED-02` a `MED-18`, usuarios con responsable y adjuntos). | Retomar el módulo o responder qué quedó pendiente. |
| **`privado/`** | **Credenciales locales** (`CREDENCIALES-BREVO.local.md`: API key, `CRON_SECRET`, cuenta). **Ignorada por git**: no viaja al repo ni a Vercel; hay que recrearla en cada PC. | Buscar una clave/valor operativo. **Nunca commitear.** |
| **`Update_YYYY.MM.DD.md`** | Detalle técnico de una sesión de trabajo: qué se cambió, por qué, cómo se verificó y qué quedó pendiente. Patrón: `Update_YYYY.MM.DD.md`. Ver los archivos más recientes para el contexto actual: `Update_2026.12.28_documentos-flota.md`, `Update_2026.12.26_diagnostico-empleados.md`, `Update_2026.12.21_empleados-nombres-y-orden.md`, `Update_2026.12.21_documentos-choferes.md`, `Update_2026.12.11_manuales-brand.md`, `Update_2026.12.10_equipos-import-fo.md`, `Update_2026.12.03_manual-equipos-v3.md`, `Update_2026.12.01_correos-y-zanni.md`, `Update_2026.11.30_empleados-traslado-y-cartel.md`, `Update_2026.11.28.md`, `Update_2026.11.26.md`, `Update_2026.11.25_choferes-fechas-handoff.md`, `Update_2026.11.21_empleados.md`, `Update_2026.11.21_service-y-seguros.md`, `Update_2026.11.11_informes-brevo.md`, `Update_2026.10.24.md`, `Update_2026.10.19.md`. | Entender el por qué de un cambio antes de tocarlo. |
| **`Update_2026.12.28_documentos-flota.md`** | **Publicación de documentos de flota** (`NYR481`, `AA704LJ`, `AD957RY`, `AH919IQ`, `AI417ZZ` — commits `e788513`, `634fe60`), escrituras de vencimientos y `noVence` en Firestore, regla del usuario de cédulas (`noVence` sin `fechaVencimiento`), cómo lee cada pantalla las fechas/presencias (`fechaDocVenc`, `docNoVence`, `esDeTipo`, `sinChofer`), trampas (`AI417ZZ/vtv.pdf` es tipificación, `git add -A` incluye borrados) y pendientes (incluye `AH919KE/BACKUP/` con borrados locales del usuario). | Antes de tocar documentos/cédulas/VTV de estos vehículos, cargar fechas de VTV/seguro/cédula en Firestore o publicar `PATENTE/` mientras el usuario mueve backups. |
| **`Update_2026.12.26_diagnostico-empleados.md`** | **Diagnóstico completo (solo lectura)** del módulo `Empleados`: modelo de `employees` y diferencia exacta entre `Asignado` / `Sin asignar` / `Dado de baja`, espejos en `vehicles` y patentes múltiples, mapa de todas las dependencias (`/empleados`, `lib/informe-vencimientos.js`, cron lunes, `lib/informe-empleados.js`, descargas, scripts, `firestore.rules`), impacto y riesgos de sumar `funcion`/`categoriaLicencia` y del pedido de Maribel (ayudantes/operadores sin camión, aviso 90 días + reporte lunes), y cobertura de tests. | Antes de implementar cambios en `Empleados`, o para entender por qué un empleado sin camión no sale en el informe del lunes y dónde deduplicar por DNI. |
| **`Update_2026.11.21_service-y-seguros.md`** | Renovación de seguros **07/04/2027** (32 constancias, OCR `eng`, correcciones de patentes, 31 backups, Excel de carga, `AH657LB`) + **Parámetros de service configurables** (`config/serviceParametros`, 21 ítems / 10 fijos, API `GET`/`PUT`, card en `/service`, regla `soloFecha` y fix de `Calibrado de ruedas`). Incluye trampas para la próxima IA. | Retomar seguros del 2026-11-21 o entender por qué un service "solo por fecha" no debe tener `proximoKm`. |
| **`Update_2026.11.21_empleados.md`** | Módulo **Empleados**: perfiles por chofer + DNI, `employees`, `PATENTE/EMPLEADOS/{id}/`, traslado con documentos e historial, guardas `sinChofer`, APIs, UI, tests (285 checks) y cambio aparte de `AG976PG` (VTV `19/11/2027`). | Retomar Empleados o entender por qué DNI/Registro de vehículos sin chofer no cuentan como faltantes. |
| **`Update_2026.11.30_empleados-traslado-y-cartel.md`** | Cartel del chofer desplazado en el traslado, verificación de `AG388HP` → `AG719US`, desasignación sin destino, limpieza de `AE947GR` (dry-run + `--apply`), estado final de PDFs/historial y commit `9fcc0eb`. | Entender por qué Quiroz Julian figuraba en `AE947GR` aunque estaba `Sin asignar`, y cómo usar `npm run desasignar:empleado`. |
| **`Update_2026.11.25_choferes-fechas-handoff.md`** | Handoff 2026-11-26: carga maestra de choferes desde Excel, backups, Paz duplicado, pilotos, parsers `dd/mm/aaaa`, modal de vehículos, tests (296 checks) y fix de Vercel. `87cdc89` pusheado/deployado y `ce283fb` agregó doc de verificación. Pendiente manual: hard refresh y confirmación visual. | Retomar el bug visual de vencimientos de chofer o entender el estado real de la carga de choferes del 2026-11-25. |
| **`TAREAS_PENDIENTES/`** | Backlog priorizado de tareas en archivos `.md` independientes. Índice: `00-INDICE.md` (P0 bugs → P1 seguridad → P2 refactor → P3 cosmético). | Saber qué tareas quedaron pendientes. |
| **`rollback/`** | Guías de rollback de optimizaciones (ej: `OPTIMIZACION-LECTURAS-ROLLBACK.md`). | Revertir un lote de cambios sin perder trabajo posterior. |

## 2. Fuera de esta carpeta — archivos clave del proyecto

### Referencia para la IA
| Ruta | Contenido |
|------|-----------|
| `AGENTS.md` (raíz) | **LA referencia para la IA.** Reglas críticas (sincronización git, no commitear sin confirmar, no tocar producción), stack, estructura, colecciones Firestore, auth/permisos, patrones, sistema `PATENTE/`, registro de cambios y quirks. Este índice se actualiza desde AGENTS.md. |
| `PATENTE/README.md` | Documentación del sistema de documentos por vehículo (vive en la carpeta que documenta). |

### Backend (Node + Express)
| Ruta | Contenido |
|------|-----------|
| `server.js` | Entry point: Express, CORS, rate limit, static, rutas de páginas SSR, `devReadOnly`. Sirve `/equipos-instrumentos` (static con `index:false`) y la ruta autenticada `/equipos-instrumentos` que renderiza la sección integrada. |
| `config/firebase.js` | Init Admin SDK (con `projectId: sa.project_id` explícito — requisito local). |
| `middleware/auth.js` | `verifyToken`, `requireAdmin`, `loadUser` (define `res.locals.*` y `res.locals.mockMode`), `requireAuth`, `requireAdminPage`, `_baseVars`. |
| `routes/auth.js` | Login/sesión Firebase Auth + cookies. |
| `routes/empleados.js` | API `/api/empleados`: lista/detalle/PDF (lectura con `verifyToken`), alta/edición/historial/traslado/sincronización/desasignar (`verifyToken + requireAdmin`). 409 en conflictos de destino. `POST /desasignar` acepta `{ empleadoId, patente?, dryRun? }`. |
| `routes/vehicles.js` | CRUD vehículos, subcolecciones combustible/repuestos, **panel services** (`/services/panel`, `/services/panel-mock`), documentos (`/documentos/*`), **reporte global de documentación** (`/api/vehicles/documentos/reporte`, lee todo `PATENTE/`), **`GET/PUT /api/vehicles/services/parametros`** (lectura con `verifyToken`, escritura con `verifyToken + requireAdmin`), import/export. |
| `routes/centros.js` | Centros de Trabajo / Obras: catálogo de elementos + contadores, crear, **editar (PUT: nombre/ubicación/estado/observaciones)**, **eliminar (DELETE: borra subcolección `elementos` + doc, con 409 si quedan elementos sin devolver)**, asignar/devolver elementos, `collectionGroup('elementos')` para la pestaña Elementos. **El selector de vehículos excluye los deshabilitados** (`getVehicleList()`); las asignaciones viejas se conservan. |
| `routes/admin.js` | Dashboard stats, reportes, export Excel, backup, `latest-services`. `GET /report/flota` alimenta las 3 cards de `/reports`: resuelve las fechas de documento (`fechaDocVenc`, legacy → plano → `documentacion.<tipo>`) y lee la lista de PDFs de `PATENTE/` **desde GitHub** (`arbolPatenteR()` con caché de 10 min), porque la carpeta no está en el deploy de Vercel. |
| `lib/github-docs.js` | Lectura/escritura de `PATENTE/` vía API de GitHub: `listarPatenteGlobal()` (todo el árbol en 1 request), `listarEmpleadosGlobal()`, `cambiosDesde()`, `esDeTipo()`, `leerRuta()`, `escribirRuta()`, `borrarRuta()`, `moverRuta()` y helpers de empleados. `listarPatenteGlobal()`/`cambiosDesde()` excluyen `PATENTE/EMPLEADOS/`. |
| `lib/empleados.js` | Núcleo de **Empleados**: normalización nombre/DNI, perfiles reales y virtuales, conflictos por DNI, espejos en `vehicles`, caché GitHub de 10 min, documentos en `PATENTE/EMPLEADOS/{id}/`, `sinChofer`, historial, saga de traslado con verificación antes de borrar y `desasignarChofer()` para limpiar espejos sin patente destino (dry-run por defecto; respalda PDFs antes de quitarlos). |
| `lib/informe-vencimientos.js` | Lógica compartida del **informe semanal de vencimientos**: `armarFilas()` (solo a vencer, VTV/Seguro/Registro/Service, sin deshabilitados) y `generarPDF()` (A4 horizontal, una hoja por documento + resumen). La usan el botón "Semanal", la tarea de los viernes, Admin → Correos y el cron. |
| `lib/informe-config.js` | Config del informe por mail en `config/informesMail` (destinatarios, asunto, cuerpo, días, `activo`) + defaults, normalización, `resolverEnvio()` y plantillas `{{fecha}} {{dias}} {{total}} {{hoy}} {{flota}} {{hoy_linea}}`. |
| `lib/email-layout.js` | Plantilla HTML corporativa compartida por los 3 correos: `renderEmailLayout()` (CSS inline, tablas, encabezado `#0f172a`, tarjeta de 680px, badges, semáforo y footer) y `renderVencimientosEmail()` (cuerpo en párrafos, total y aviso de PDF adjunto). El texto plano sigue siendo la versión de respaldo. |
| `lib/mailer.js` | `enviarInforme()`: **Brevo** (API HTTPS) → SMTP (nodemailer) → `{enviado:false,motivo}`. Remitente `INFORMES_EMAIL_FROM` → `SMTP_USER` → `grupo@falpat.com.ar`. El adjunto es opcional (sirve para las novedades, que son solo texto) y el `html` opcional viaja junto al texto plano (`htmlContent`/`html`). |
| `lib/informe-flota.js` | **Novedades de flota** (envío manual desde Admin → Correos): `obtenerNovedades()` junta los vehículos con `createdAt`/`updatedAt` dentro del período (excluye deshabilitados) y los documentos de `PATENTE/` tocados según GitHub (`cambiosDesde(..., {estricto:true})`). Primer período = **últimos 7 días**; después, desde `config/informesNovedadesFlota.ultimoEnvio`. `armarCorreo()` devuelve `{asunto, texto, html}` con bloques Altas / Actualizaciones / Pendientes; `guardarEnvio()`. |
| `lib/informe-empleados.js` | **Choferes y movimientos** (envío manual, sin cron): altas de `employees`, historial de patentes (traslados/asignaciones/desasignaciones), cambios de vencimiento DNI/Registro con snapshot previo y vencimientos de activos (vencidos + próximos 90 días). Primer período = **últimos 7 días**; después, desde `config/informesEmpleados.ultimoEnvio`. `armarCorreo()` devuelve `{asunto, texto, html}` con Altas / Movimientos / Cambios / Vencidos y Próximos. |
| `lib/service-parametros.js` | **Parámetros de service** en `config/serviceParametros`: defaults (**21 ítems / 10 fijos**), `normalizarItems()`, `getParametros()` y `guardarParametros()`. Si el doc no existe, se usan los defaults; el doc guardado gana siempre. Ver sección "Service / Parámetros de service" más abajo. |
| `routes/informes.js` | API Admin → Correos: `GET/PUT /api/informes/config`, `GET /api/informes/vista-previa` (acepta `asunto`/`cuerpo` de pantalla y devuelve `stats`/`vars`/`html`), `POST /api/informes/enviar`, `GET /api/informes/flota/pendientes`, `POST /api/informes/flota/enviar`, `GET /api/informes/empleados/pendientes`, `POST /api/informes/empleados/enviar` (`verifyToken` + `requireAdmin`). Los 3 envíos mandan texto plano y HTML. |
| `routes/cron.js` | `GET /api/cron/vencimientos` para Vercel Cron (lunes): `CRON_SECRET`, `?forzar=1`, `?mail=0`, `?dias=N`. No escribe en Firestore. |
| `scripts/subir-documentos.js` | Sube `PATENTE/` a producción (pull+add+commit+push, solo esa carpeta). → `npm run subir:docs` |
| `scripts/cargar-vencimientos.js` | Carga masiva de vencimientos desde Excel de `PATENTE/Vtos/`. → `npm run cargar:vencimientos` |
| `scripts/generar-control-documentacion.js` | Genera `CONTROL_FALTANTES_*.xlsx` y `CONTROL_VENCIDOS_*.xlsx` en `PATENTE/Reportes/`. Columnas: **Faltantes** = Patente, Interno, **Chofer**, Tipo documento, Vencimiento, Nota · **Vencidos** = Patente, Interno, **Chofer**, Tipo documento, Vencimiento, Dias vencida, Empresa, Nota. → `npm run generar:control` |
| `scripts/generar-control-matafuego.js` | Genera **3** `.xlsx` en `PATENTE/Reportes/` con las mismas 9 columnas: Patente, Interno, **Chofer**, Tipo, Centro, Estado matafuego, Vence matafuego, Documentacion faltante, Empresa (se sacaron Subtipo, Control matafuego, el contador "Faltantes" y Nota). **`CONTROL_MATAFUEGO_TODOS_*`** = **toda la flota, con y sin matafuego, agrupada por tipo** (fila de encabezado combinada por tipo con `N vehiculos · M con matafuego`; **adentro de cada tipo, por patente**, en orden natural). `CONTROL_MATAFUEGO_MIXERS_*` y `_RESTO_*` = solo los que **no** tienen, separados en mezcladoras y resto, ordenados por cuántos papeles faltan. **Los que nunca se cargó el campo y los marcados "Sin Matafuego" ahora salen igual** (la diferencia queda solo en la consola). El tipo se agrupa sin distinguir mayúsculas (`normTipo`), si no "mixer" y "Mixer" son dos grupos. Opcionales: `--patente=XXX`, `--incluir-baja`. → `npm run generar:matafuego` |
| `scripts/marcar-cedulas-no-vence.js` | Marca `documentacion.cedula.noVence = true` en los vehículos con cédula en `PATENTE/` y **sin** fecha de vencimiento (nunca pisa una fecha existente). **Sin alias npm:** `node scripts/marcar-cedulas-no-vence.js [--apply]` (sin `--apply` es dry-run). |
| `scripts/informe-vencimientos-semanal.js` | Genera el **informe semanal** en `informes/VENCIMIENTOS_SEMANAL_<fecha>.pdf` (solo a vencer: VTV/Seguro/Registro/Service, default **90 días**) y, si hay SMTP en `.env`, lo manda por mail. `--dias=`, `--salida=`, `--sin-abrir`. → `npm run informe:vencimientos`. La tarea de los viernes se instala con `scripts/instalar-tarea-vencimientos.bat`. Ver `Update_2026.10.19.md`. |
| `scripts/generar-pdf-seguros.js` | PDF de control de seguros de **toda la flota habilitada**, ordenado por vencimiento y agrupado por compañía (entran también los que no tienen seguro/fecha). → `npm run generar:pdf-seguros` |
| `scripts/copiar-docs-choferes.js` | Copia (nunca mueve) DNI y Registro de cada vehículo a la carpeta de red de Choferes, con el nombre del chofer adelante. **Dry-run por defecto**; `--apply`, `--patente=`, `--forzar`. → `npm run copiar:docs-choferes` |
| `scripts/cargar-compania-seguros.js` | Completa `seguro.compania` **solo** donde está vacío (`""` o `"."`). Dry-run por defecto; `--apply`, `--compania=`. → `npm run cargar:companias` |
| `scripts/limpiar-service-fields.js` | Recalcula `proximoServiceKm` / `proximoServiceFecha` de todos los vehículos desde la subcolección `services` (fuente única), y los borra si no hay services. `--dry-run`, `--patente=`. → `npm run limpiar:service` |
| `scripts/inspeccionar-counters.js` | **Solo lectura.** Cómo se llaman los docs de `counters` y si hay internos duplicados. → `npm run inspect:counters` |
| `scripts/desasignar-empleado.js` | Desasigna un perfil de todas sus patentes (o solo `--patente=`), cierra historial, limpia espejos en `vehicles` y mueve/respalda DNI y Registro en `PATENTE/EMPLEADOS/{id}/`. **Dry-run por defecto**; `--apply` escribe Firestore y GitHub. → `npm run desasignar:empleado -- --empleado=<ID> [--patente=<PATENTE>] [--apply]` |

### Frontend (EJS + JS cliente)
| Archivo | Contenido |
|---------|-----------|
| `views/*.ejs` | Páginas: `dashboard`, `vehicles`, `vehicle-detail`, `reports`, `admin`, `centros`, `empleados`, `service`, `login`, `scanner`, `vehicle-qr-public` (muestra aviso si el vehículo está deshabilitado), `carpeta-docs`, `qr-sticker`, `qr-stickers-bulk`, `fichas-taller-bulk`. **No existe `maintenance.ejs`** (ver nota abajo). |
| `views/partials/head.ejs` | `<head>` con SDKs CDN (Tailwind, Firebase, Chart.js, SweetAlert2, PapaParse, XLSX). |
| `views/partials/sidebar.ejs` | Menú lateral de desktop (rail colapsable, secciones `Operación`/`Análisis`/`Utilidades`/`Administración`). En Utilidades incluye, solo Admin, **Parámetros Service** → `/service#svc-parametros` (2026-11-21); en Operación incluye **Empleados** → `/empleados`. |
| `views/partials/mobile-menu.ejs` | Menú móvil (drawer). Debe tener **los mismos destinos que el desktop**: `/centros` y `Carpeta Docs` se agregaron el 2026-10-01, faltaban; **Parámetros Service** se agregó el 2026-11-21; **Empleados** → `/empleados` se agregó con la sección nueva. |
| `views/partials/topbar.ejs` | Barra superior: migas, buscador global, acciones y reloj. **Solo en dashboard y vehículos**; el resto de las páginas usa `.clock-float`. Incluye el título `empleados: 'Empleados'` para las migas. |
| `views/partials/footer.ejs` | Firebase init + carga de `auth-client.js` y demás scripts del footer. |
| `public/js/auth-client.js` | Helpers globales: `isAdmin()`, `getAuthHeaders()`, `deleteWithBackup()`, **`daysUntil()`** (genérico), `showToast()`, `showModal()`, etc. |
| `public/js/empleados.js` | Página Empleados: carga/filtros, altas y edición, sincronización de perfiles virtuales, traslado con confirmación de reemplazo y aviso del chofer desplazado, **botón Desasignar**, historial, visor de DNI/Registro con botón Descargar y export Excel/PDF/impresión. Las acciones de escritura están detrás de `isAdmin()`. |
| `public/js/dashboard.js` | Dashboard: clock, search, modales alertas, fleet health, empresas, alertas VTV/choferes, últimos services. Botón "N deshab." + `showDeshabilitadosModal()` (únicos lugares donde se muestran los deshabilitados). |
| `public/js/vehicles.js` | CRUD vehículos, bulk delete, filtros, import CSV/Excel. Filtro "En informes" y toggle deshabilitar por fila. |
| `public/js/vehicle-detail.js` | Combustible + repuestos CRUD. Chip "Deshabilitado" + botón Admin Deshabilitar/Reactivar (`toggleDeshabilitadoFicha`). Reglas de service: `SERVICE_PARAMS_DEFAULT`, `serviceItem()`, `getServiceRegla()`, `applyReglaServicio()`, `updateProximoKm()`. **`km:null` + `meses` = solo fecha** (`soloFecha`): no aplica regla por tipo ni calcula `proximoKm`; el submit usa `conKm = !!(regla && regla.intervalo != null)`. |
| `public/js/service.js` | Página Service: tabla sortable, filtros, vencimientos, alta/edición de servicios y UI de **Parámetros de service** (`loadParametros()`, `renderParametros()`, `addParam()`, `removeParam()`, `saveParams()`); el card `#svc-parametros` va arriba de todo y es Admin-only. **Usa `serviceDaysUntil()`** (no colisiona con auth-client). |
| `public/js/reports.js` | Página Reportes: **3 cards apiladas** - `Flota` (tabla de la flota con columnas visibles), `Documentacion` (checklist por vehículo) y `Vencimientos` (nuevo). Ver "Reportes / Vencimientos" más abajo. |
| `public/js/admin.js` | Roles de usuario. |
| `public/js/informes.js` | Página Admin → Correos: chips de destinatarios, asunto/cuerpo con variables clicables, días, toggle con badge Activo/Apagado, vista previa del HTML real en iframe `srcdoc` con `sandbox=""`, Descargar PDF, Guardar al pie de Asunto y cuerpo y **Enviar reporte de vencimientos** (con fecha de corte). Banner `#aviso-mail` si falta Brevo/SMTP y remitente visible en `#remitente-info`. **Novedades de flota** y **Choferes y movimientos**: revisar y enviar con confirmación de SweetAlert; la vista previa usa el HTML del correo (si no hay HTML, cae al texto plano). |
| `public/js/centros.js` | Obras: tabla con filtros, pestaña Catálogo, asignar/devolver, editar y eliminar. |
| `public/js/theme.js` | Selector de tema persistente (**4 temas**: `pro`, `claro`, `industrial`, `auto`). El color de la barra del navegador se lee del CSS, no hardcodeado. |
| `public/js/clock.js` | Reloj global: monta en `.topbar-clock` si hay topbar, o en `.clock-float` si la página no tiene barra. |
| `public/js/command-palette.js` | Paleta de navegación con `Cmd+K` / `Ctrl+K`. Registra `NAV` (todos) y `ADMIN_NAV` (solo Admin, se resuelve leyendo `window.__SERVER_USER_DATA` **al renderizar**, porque el script carga con `defer` antes del footer). `ADMIN_NAV` incluye **Parámetros Service** → `/service#svc-parametros` (2026-11-21) y **Empleados** → `/empleados`. |
| `public/css/themes.css` | **El sistema de diseño actual** (~1.950 líneas): tokens, 4 temas, y remapeo de ~73 clases Tailwind. Se carga como último stylesheet para pisar a `styles.css`. Cache-busting con `?v=<mtime>` vía `app.locals.assetV`. |
| `public/js/theme-engine.js` | ⚠️ **Legacy, NO se carga.** themes v1/v2. Reemplazado por `theme.js` + `themes.css`. |
| `public/css/theme-*.css` | ⚠️ **Legacy, NO se cargan** (`theme-switcher`, `theme-modern`, `theme-premium`, `theme-sutil`). Nada los incluye; `head.ejs` solo carga `styles.css` + `themes.css`. |

### Tests
| Ruta | Contenido |
|------|-----------|
| `tests/fake-firestore.js` | Firestore falso en memoria (la API que usa el proyecto). Permite testear escrituras sin tocar producción. |
| `tests/helpers.js` | Inyecta el fake en `require.cache` antes de montar `routes/*.js` + reporter. |
| `tests/escrituras.test.js` | Auth, roles, obras, elementos, vehículos (47 checks). → `npm run test:escrituras` |
| `tests/negocio.test.js` | Contador del catálogo, `recomputeServiceSummary`, `FieldValue.delete()` y defaults de service (39 checks). → `npm run test:negocio` |
| `tests/vehiculos-numeracion.test.js` | Numeración de vehículos (`getNextVehicleNumber`, off-by-one de counter). → `npm run test:numeracion` (16 checks) |
| `tests/import-vehiculos.test.js` | Import masivo: internos duplicados en archivo, persistencia de counter. → `npm run test:import` (17 checks) |
| `tests/deshabilitado-orden.test.js` | Campo `deshabilitado` y orden de Vencimientos por fecha. → `npm run test:deshabilitado` (30 checks) |
| `tests/inventario-casares.test.js` | Import/inventario Casares. → `npm run test:inventario` (21 checks) |
| `tests/informes-config.test.js` | Config del informe, defaults, `resolverEnvio()`, plantillas y cron. → `npm run test:informes` (45 checks) |
| `tests/email-layout.test.js` | Layout HTML compartido, cuerpo a párrafos, vencimientos y mailer Brevo con texto + HTML + adjunto. → `npm run test:email-layout` (18 checks) |
| `tests/informe-flota.test.js` | Novedades de flota: período, filtro de deshabilitados, orden, correo HTML/texto y errores de GitHub. → `npm run test:flota` (44 checks) |
| `tests/informe-empleados.test.js` | Choferes y movimientos: altas, traslado/desasignación, cambios de vencimiento, cursor y correo HTML/texto. → `npm run test:empleados-movimientos` (40 checks) |
| `tests/github-empleados.test.js` | Helpers de GitHub para `PATENTE/EMPLEADOS/`, validación de rutas y exclusión del árbol de patentes. → `npm run test:github` (13 checks) |
| `tests/empleados.test.js` | API Empleados con fake Firestore: alta, edición, perfiles virtuales, conflictos, sincronización, traslado, desasignación sin destino y guardas `sinChofer`. → `npm run test:empleados` (73 checks) |
| `tests/README.md` | Cómo escribir tests nuevos + **las trampas del fake ya pisadas**. |

> **Nota — el módulo `maintenance` ya no existe.** Se documentaba
> `routes/maintenance.js`, `views/maintenance.ejs`, `public/js/maintenance.js` y
> la colección Firestore `maintenance`, pero **ninguno está en el repo**: los
> mantenimientos se fusionaron con los services y viven en
> `vehicles/{id}/services`. Las referencias quedaron en `AGENTS.md` y en las
> tablas de arriba (se marked ✗ donde se pudo); pendiente terminar la limpieza.

### Documentación vehicular
| Ruta | Contenido |
|------|-----------|
| `PATENTE/{patente}/{tipo}.ext` | Documentos obligatorios versionados en git (título, cédula, seguro, vtv, registro, dni). Prioridad `pdf > jpg > jpeg > png`. Llegan a Vercel por integración Git. |
| `PATENTE/EMPLEADOS/{id}/{tipo}.pdf` | DNI y Registro de un perfil de chofer. Se usa cuando el chofer está sin patente o al desplazar al ocupante anterior en un traslado. No entra en el árbol de patentes ni en `cambiosDesde()`. |
| `PATENTE/Vtos/` | Excel `CONTROL_VENCIMIENTOS_*.xlsx` (fuente de carga masiva de vencimientos). |
| `PATENTE/Reportes/` | `CONTROL_FALTANTES_*.xlsx` y `CONTROL_VENCIDOS_*.xlsx` generados por `npm run generar:control` (ignorados por git: se regeneran con ese comando). |
| `titulo/` | Patrón previo de versionado (41 PDFs), reemplazado por `PATENTE/`. |
| `docsadjuntos/{id}/{tipo}` | (Firestore subcolección) archivos subidos manualmente desde la web (límite 700KB). |

---

## 3. Base de datos — Firestore

### Colecciones principales
| Colección | Contenido |
|-----------|-----------|
| `vehicles` | Vehículos (patente, interno, marca, vtv, seguro, documentacion, docsAdjuntos, ...). |
| `vehicles/{id}/combustible` | Cargas de combustible. |
| `vehicles/{id}/repuestos` | Repuestos usados. |
| `vehicles/{id}/services` | **Services / mantenimientos** (fecha, tipo, km, intervaloKm, proximoKm, proximoFecha, costo, proveedor). Reemplaza a la vieja colección `maintenance`. |
| `users` | Usuarios (role Admin/Usuario, displayName, email). |
| `employees` | Perfiles de choferes (nombre normalizado, DNI, registro, vencimientos, `patenteActual`, `conflictos`, `documentos`) + subcolección `historial/` con asignaciones por patente. `employees` es la fuente de verdad; `vehicles` es el espejo. Ver `Update_2026.11.21_empleados.md` y `Update_2026.11.30_empleados-traslado-y-cartel.md`. |
| `counters` | `current` para auto-increment de números internos. OJO: hay **varios docs**, no uno solo — el código busca `counters/{tipo}` (`herramienta`, `equipo`, `ropa`, `material`, `vehiculo`) para el catálogo de elementos, con prefijo `V/H/E/R/M`, y `counters/vehicles` para la numeración de vehículos. **Resuelto el 2026-09-29 contra producción** con `npm run inspect:counters`: existen los 4 del catálogo (current 3/3/3/2) y **NO existen** `counters/vehicles` ni `counters/vehiculo` (por eso la numeración de vehículos siempre deriva del máximo real). **No hay internos duplicados** (11 elementos de catálogo, **57 vehículos V001-V057**, census re-verificado el 2026-10-02). Ver `Update_2026.09.29.md` §2. |
| `centros` | Obras del Centro de Trabajo + subcolección `elementos/` (asignaciones, con `fechaDevolucion` "" = pendiente). |
| `elementos_catalogo` | Catálogo de elementos no-vehículo (herramientas, ropa, equipos, materiales) que se asignan a las obras. |
| `config` | Config global: `carpetaDocs.ultimaGeneracion`, etc. |

### Notas clave
- **Plan Spark = gratis, SIN Storage.** No intentar migrar adjuntos a Firebase Storage (bucket no existe, da 404).
- **Créditos de lectura limitados** (~50K/día). Evitar lecturas innecesarias; el panel de services ya usa collectionGroup (2 queries en vez de 53). Ver `rollback/OPTIMIZACION-LECTURAS-ROLLBACK.md` para el detalle del trabajo de optimización.
- **`DEV_READ_ONLY=true` en `.env` local**: bloquea TODAS las escrituras a Firestore.
- Los docs de la carpeta `PATENTE/` son públicos; los subidos manualmente requieren auth.

---

## 4. Flujo de trabajo (día a día)

### Sincronización (SIEMPRE antes de editar)
```bash
git stash && git pull origin main && git stash pop
```

### Inicio de sesión
```bash
git pull origin main
npm start
```

### Cierre de sesión
```bash
git add .
git commit -m "descripcion"
git push origin main
```
Si el push falla: `git pull origin main` y repetir.

### Deploy
- `vercel --prod` (o integración Git: push a `main` despliega solo).
- ⚠️ `vercel --prod --yes` NO equivale a pushear git. Chequear que `origin/main == HEAD` al cerrar.
- ⚠️ Si Vercel pide login y falla con "Not authorized": el push a GitHub igual dispara el deploy automático.

### Herramientas externas
| Herramienta | Cómo se abre |
|-------------|--------------|
| Optimizador de adjuntos | Proyecto aparte `C:\AI\Antigravity\FALPAT srl\Optimizaciones` → `iniciar.bat` → http://localhost:8642. No toca Firebase, solo `PATENTE/`. |

### Reportes / Vencimientos
Página `GET /reports` (**solo Admin**, `requireAdminPage`). Son **3 cards apiladas**, no tabs: `Flota`, `Documentación` y `Vencimientos` (`#sec-vencimientos`). Las 3 **arrancan contraídas** (`.rpt-card.collapsed > .rpt-body { display:none }`) y cada encabezado lleva un **chip de resumen** (`#chip-flota`, `#chip-documentacion`, `#chip-vencimientos`) con el conteo, para ver la página de un vistazo.

Todo sale de un único endpoint: `GET /api/admin/report/flota` → `routes/admin.js`, que por vehículo devuelve los campos base (`patente`, `interno`, `tipo`, `centroTrabajo`, `chofer`, `empresa`, `estado*`, ...) y, por cada uno de los **8 tipos** (`vtv`, `seguro`, `service`, `matafuego`, `dni`, `registro`, `cedula`, `titulo`), un par `<tipo>Fecha` / `<tipo>Dias` (`dias` negativo = vencido). Para cédula suma `cedulaNoVence`.

> **Ojo:** el backend sigue devolviendo `tituloFecha`/`tituloDias`, pero **`VENC_TIPOS` (la vista) tiene 7 y NO el Título**: el título no vence nunca (el PDF dice que "da cuenta de la situación registral a la fecha de su último asiento"), así que su control es "¿está o no está?" y vive en la card Documentación (`DOC_TIPOS`).

**De dónde salen los documentos (fix `2da46a4`):** la card Documentación **NO puede** escanear `PATENTE/` en el disco porque esa carpeta **no está en el deploy de Vercel** (`.vercelignore` la excluye): el scan local salía vacío y marcaba "faltan documentos" en los 54 camiones (la flota ya iba por 57). La fuente real es el repo vía `lib/github-docs.js` → `listarPatenteGlobal()` (1 request `git/trees/main?recursive=1`), cacheado **10 minutos** en `routes/admin.js` (`arbolPatenteR()` / `invalidarArbolPatenteR()`). Si el árbol viene `truncated` o el fetch falla (falta `GITHUB_TOKEN`), cae al modo de a uno (`gh.listarCarpeta(patente)`). El scan local **se mantiene** y se une con `||`: en local gana el disco.

| Pieza | Dónde |
|-------|-------|
| Resolver fechas | `routes/admin.js` → `fechaYMD()`, `diasHastaYMD()`, `fechaDocVenc(v, tipo)`, `docNoVence(v, tipo)`, `resumenService(v)`, `CAMPOS_TOP`, `arbolPatenteR()`, `docsDePatenteR()` |
| Filtros + tabla + export | `public/js/reports.js` → `VENC_TIPOS`, `normTxt()`, `valoresUnicosVenc()`, `llenarMultiVenc()`, `itemMultiHtml()`, `setMultiVenc()`, `actualizarLabelsMulti()`, `toggleMultiVenc()`, `setVencAgrupar()`, `vencFiltrada()`, `pasaEstadoVenc()`, `valorVenc()`, `datosVenc()`, `celdaVenc()`, `filaGrupoVenc()`, `filaVenc()`, `renderVenc()`, `sortVencBy()`, `resumenFiltroVenc()`, `filasVencExport()`, `vencColsExport()`, `exportVencExcel()`, `exportVencPDF()`, `printVenc()`, `limpiarFiltrosVenc()` |
| Estilo común de los 3 PDF | `public/js/reports.js` → `PDF_TABLA`, `encabezadoInforme()`, `pieEnCadaPagina()`, `PDF_ANCHO_COL`, `anchosColumnasPDF()` |
| Card Documentación (columnas) | `public/js/reports.js` → `renderDoc()` (el `baseCols` de la tabla), `docFiltrada()`, `docCell()`, `filasDocExport()`, `exportDocExcel()`, `exportDocPDF()` |
| Card + CSS de impresión | `views/reports.ejs` → `#sec-vencimientos`, `#vc-doc-panel`, `#vc-empresa-panel`, `#vc-agrupar`, `.vc-multi*`, `.vc-grp*`, `#vc-subtitulo`, `td.col-empresa`, clase `body.printing-venc` |

**Columnas de la card Documentación** (12, en este orden, iguales en pantalla, Excel y PDF): Patente · Marca/Modelo · **Tipo** · Centro · Empresa · los 6 documentos (Sí/Falta) · Faltan. El campo del vehículo es `tipo` (el subtipo no entra). Todas son ordenables: la columna Tipo usa `orderVal(v,'tipo')`. El buscador de texto cubre también `tipo` y `subtipo`. **Ojo:** la card **Vencimientos ya tenía columna Tipo** (Patente · Interno · Tipo · Empresa · Vencimiento); la de Documentación era la que no la tenía.

**Filtros** (se combinan): ventana (7/15/30/60/90/180/365 días o sin límite), **documento** y **empresa** (los dos son **checklists desplegables**, se pueden elegir varios a la vez), estado (`todos` / `vencidos` / `proximos` / `15`), centro de trabajo, tipo de vehículo, búsqueda de texto y el toggle **Agrupar por empresa** (prendido por defecto).

**Los 2 filtros múltiples (documento y empresa):** `vencFilters.docs` y `vencFilters.empresas` son **arrays** (array vacío = "Todos"/"Todas"), no strings. El `<select>` se reemplazó por un botón (`.vc-multi-btn`) que muestra "Todos" / lo único elegido / "N documentos", y un panel (`.vc-multi-panel`) con un `<input type="checkbox" data-opt="...">` por opción (`itemMultiHtml()`). El valor viaja en **`data-opt`**, nunca interpolado en un `onclick`: una empresa con comilla o `&` rompería el HTML. `llenarMultiVenc()` asigna `panel.onchange` (**no** `addEventListener`) porque se vuelve a llamar al limpiar filtros y asignar reemplaza el handler en vez de acumularlo. Click fuera cierra los paneles (`document.addEventListener('click')`: si el click no es dentro de `.vc-multi`, se cierran).

**Un solo informe agrupado por empresa:** `datosVenc()` es el que arma el resultado y devuelve `{grupos, filas}`:
- `grupos === null` → vista plana (toggle apagado); `filas` es la lista ordenada.
- `grupos` → un grupo por empresa, con la clave de `normTxt(v.empresa)` (así `" obra  norte "` cae en el mismo grupo que `"Obra Norte"`), sin empresa → `"Sin empresa"`. Cada grupo trae `nombre`, `filas`, `minDias`, `vehiculos` (distintos, por patente) y `vencidos`.
- **Orden**: las **empresas** de la más urgente a la menos urgente (por su `minDias`) y, **dentro de cada empresa, los camiones por patente** (se lee como una lista de vehículos). Se implementa con `keyFila` en `datosVenc()`: si el agrupado está prendido y la columna activa es `fecha`, las filas se ordenan por `patente` y **la flecha de orden se muestra en Patente** (Vencimiento ordena las empresas). Clickear cualquier columna manda esa columna adentro del grupo. Sin agrupar manda la columna activa, como siempre.
- El encabezado de grupo (`filaGrupoVenc()`) es un `<tr class="vc-grp">` con `colspan="5"`: nombre de la empresa + "N vehículos · N documentos · N vencidos".

**Reglas de la tabla (6 columnas):**
- La tabla muestra **Patente, Interno, Tipo, Chofer, Empresa y Vencimiento**. `Tipo` es el **tipo de vehículo** (`mixer`, `Camion`, ...), no un documento. **Chofer** es el campo `chofer` del vehículo (fallback `conductorHabitual`): en pantalla va con ellipsis a 160px (`td.col-chofer`, valor completo en el `title`, sin recorte al imprimir) y es columna clicable (ordena por chofer con `orderVal`). El buscador de texto ya cubría `chofer` antes de agregar la columna.
- Solo entran vehículos con **al menos un documento dentro de la ventana**; los días negativos (ya vencidos) también entran.
- **Una fila por vehículo con 0 o 1 documento elegido** (lista de trabajo): con uno elegido muestra la fecha de **ese** documento; con `Todos`, la **más urgente** (menor `dias`) de los 7. Sin repetidos.
- **Una fila por vehículo Y documento con 2 o más documentos elegidos**: el mismo camión aparece una vez por cada documento en ventana, cada uno con su fecha, su estado y su color. El stat **Vehículos** cuenta los vehículos **distintos** (`grupos.reduce(s => s + g.vehiculos)`), no las filas.
- Dentro de la celda **Vencimiento** se lee, en chico, el nombre del documento y los días; es texto de la misma celda, no una columna aparte.
- **Empresa** con `max-width:200px` + ellipsis en pantalla (el valor completo va en el `title`), **sin recorte al imprimir** (en la pizarra tiene que leerse entero).
- Los filtros de **estado** y las **stats** se calculan sobre **la misma fecha mostrada**. Ej.: filtrando `Seguro` + `≤ 15 días`, un vehículo cuyo VTV está vencido pero cuyo seguro vence en 5 días **entra**, porque lo que se mira es el seguro.
- Orden: cualquier columna es clicable. Por defecto **Vencimiento ascendente** (lo más vencido primero), que es lo que se busca al revisar vencimientos.
- Stats: **Vehículos**, **Vencidos**, **≤ 15 días**, **Docs a vencer**. Con el filtro de documento activo, **Docs a vencer** pasa a contar los documentos de ese tipo.
- **Normalización de los filtros de texto:** `empresa`, `centroTrabajo` y `tipo` se comparan con `normTxt()` (minúsculas + `trim`). La flota tiene `"mixer"` (22 vehículos) y `"Mixer"` (1) como valores distintos; sin normalizar el dropdown los separa en dos opciones y elegir una deja fuera a los de la otra.

**El título dice QUÉ se está imprimiendo (fix `f04c43e`):** `resumenFiltroVenc()` arma una línea con `VENC_ESTADOS` tipo `Seguro + VTV · Por vencer · hasta 30 días · 2 empresas · agrupado por empresa · tipo: mixer · búsqueda: "..."` y se inyecta en dos lugares: `#vc-subtitulo` (bajo el título en pantalla) y el **título del PDF** (con `splitTextToSize`, que corre la línea y recalcula el `startY` de la tabla). `renderVenc()` la refresca en cada render, así que siempre refleja los filtros vivos. Sin esto, un PDF colgado en la pizarra con "Vencimientos" a secas no dice si es el reporte completo o el filtrado por Seguro.

**Impresión:** `printVenc()` pone `body.printing-venc`, que oculta el resto de la página (sidebar, las otras 2 cards, botones y los filtros) y fuerza `@page { size: portrait; margin: 12mm }` desde adentro de `@media print`; se limpia en `afterprint`. El CSS está calibrado para **pizarra**: header de tabla negro con letras blancas 10pt, celdas 11pt con bordes 0.5pt, `white-space: normal`, oculta la descripción web (`.rpt-desc`), saca la flecha de orden y sube las dos líneas chicas de la celda de vencimiento a 9.5/9pt. El **encabezado de empresa** se imprime en 13pt negro sobre gris (`tr.vc-grp td`), que es lo que ordena el trabajo en la pizarra.

**Exports:** los 3 PDF (Flota, Documentación, Vencimientos) llevan el logo `fp3d.png` incrustado (`getLogoBase64()`, cacheado en `_logoB64`) y usan `autoTable`. **Los 3 comparten el mismo estilo "pizarra"** (`PDF_TABLA`): cuerpo **9pt**, header **9.5pt** negro con letras blancas, **grilla de 0.5mm en #1F2937**, filas alternadas, `cellPadding: 2`, y pie con número de página **en todas las páginas** (`pieEnCadaPagina()` como `didDrawPage`, con `margin.bottom: 16`). El encabezado lo arma `encabezadoInforme()` en los tres (Flota y Documentación tenían el suyo con `y0 = 36` fijo).

> **Antes el de Flota y el de Documentación iban en 5.5pt sin bordes**, ilegibles de lejos. Si se agrega un PDF nuevo, usar `PDF_TABLA` + `encabezadoInforme()` + `pieEnCadaPagina()`.

- **Anchos:** Flota es de ancho variable (el usuario elige columnas), así que `anchosColumnasPDF()` reparte los 273 mm según `PDF_ANCHO_COL` (empresa 30, chofer 26, centroTrabajo 28, chasis/numeroMotor 24... el resto 14). Documentación tiene anchos fijos que suman 258 de los 273 disponibles: Patente 26, Marca/Modelo 44, **Tipo 24**, Centro 30, Empresa 40, 6 columnas de documento 13, Faltan 16.
- **Vencimientos** mantiene su **portrait de 6 columnas** (7 con multi-documento) con anchos fijos que suman 186 mm; los días salen como `N Dias Vencidos` / `N Dias a Vencer`.
- Los dos exports de Vencimientos salen en **el mismo orden que la pantalla** (`filasVencExport()` y `exportVencPDF()` usan `datosVenc()`). El **Excel** siempre tiene **8 columnas** (Patente, Interno, Tipo, Chofer, Empresa, Fecha vencimiento, Documento, Dias — `Empresa` con `wch:24`, `Chofer` con `wch:22`). El PDF tiene **7 columnas** (6 + `Documento` cuando hay 2+ documentos elegidos): Patente, Interno, Tipo, Chofer, Empresa, Fecha venc. y Dias — con anchos fijos que suman los 186 mm de la hoja portrait (sin Documento: 24/16/24/26/36/26/34; con Documento: 22/15/20/24/32/22/24/27). Sin la columna `Documento` el mismo camión sale dos veces y no se dice qué hay que renovar. Con agrupación, cada grupo se imprime como **fila combinada** (`colSpan`) con fondo gris y la empresa en mayúsculas. El encabezado de grupo de la web ahora va con `colspan="6"`.
- **Para probarlos en Node hay que instalar jsPDF** (la app los carga por CDN): `npm install --no-save jspdf@2.5.1 jspdf-autotable@3.8.2`, generar con `doc.output('arraybuffer')` e **inflar los streams con `zlib.inflateSync`**: ahí aparecen los `/F1 9 Tf` (tamaño de letra) y los bordes `0.5 w` + `0.12 0.16 0.22 RG`, uno por celda. Es la única forma de confirmar que el estilo entró en el archivo y no solo en el código. **Cuidado con medir un PDF viejo**: el harness escribe en `%TEMP%\reporte-test-*.pdf`, así que hay que mirar la fecha de modificación del archivo.

### Informe semanal de vencimientos (botón "Semanal" + tarea de los viernes)

Es un **cuarto PDF**, distinto de los 3 exports de la web: lo genera el
**servidor** (no el navegador) y no depende de los filtros de la pantalla.

- **Botón "Semanal"** en la barra de la card Vencimientos (`views/reports.ejs:350` → `descargarInformeSemanal()` en `public/js/reports.js:1193`). Descarga `VENCIMIENTOS_SEMANAL_<fecha>.pdf`.
- **Endpoint**: `GET /api/admin/report/vencimientos/semanal/pdf` (`routes/admin.js:647`, `verifyToken` + `requireAdmin`), con `?dias=N` (default **90**).
- **Contenido**: VTV, Seguro, Registro y Service de los vehículos **habilitados**, **solo los que vencen entre hoy y la ventana** (los vencidos NO entran). Una hoja por documento (orden VTV → Seguro → Registro → Service) + una hoja final de **Resumen por documento**. A4 horizontal, letra grande, `Quedan` en rojo si es ≤ 7 días o vence hoy.
- **Tarea programada**: `npm run informe:vencimientos` (script `scripts/informe-vencimientos-semanal.js`) deja el PDF en `informes/` (ignorado por git) y lo manda por mail si hay SMTP en `.env` (`SMTP_HOST/PORT/USER/PASS`, `INFORMES_EMAIL_TO`). Se instala una sola vez, como Administrador, con `scripts/instalar-tarea-vencimientos.bat` → tarea **"Falpat Informe Vencimientos"**, viernes 08:00.
- **Trampa documentada**: el comentario del código y el `title` del botón dicen "vencidos + próximos 30 días", pero el código **excluye los vencidos** y usa **90** por defecto. Detalle en `Update_2026.10.19.md` §1.1.

> **Ojo:** la página es `requireAdminPage` pero el ítem "Reportes" del menú se muestra a usuarios básicos. O se oculta el ítem o se habilita el acceso; hoy el endpoint responde 403 a un Usuario.

### Admin → Correos (envío por mail + cron de los lunes)

Página **`GET /informes`** (solo Admin, `requireAdminPage`; entrada "Correos" en
sidebar y menú móvil). Edita la configuración del informe **sin tocar código**:

- **Config**: `config/informesMail` → `destinatarios[]` (hasta 20), `asunto`,
  `cuerpo` (placeholders `{{fecha}} {{dias}} {{total}} {{hoy}} {{flota}} {{hoy_linea}}`),
  `dias` (1..365, default **90**) y `activo` (toggle del envío automático).
- **API**: `GET/PUT /api/informes/config`, `GET /api/informes/vista-previa`
  (acepta `asunto`/`cuerpo` de la pantalla y devuelve `stats` + `vars` + `asunto`
  + `cuerpo` + `html`) y `POST /api/informes/enviar`.
  **"Enviar ahora" manda lo que está en pantalla** (`resolverEnvio()` pisa lo
  guardado) y **no** exige Guardar antes. Los 3 correos llevan HTML corporativo
  y texto plano de respaldo; el PDF del informe de vencimientos se adjunta igual.
- **Servicio de mail**: `lib/mailer.js` usa **Brevo** si hay `BREVO_API_KEY`;
  si no, SMTP (`SMTP_HOST/PORT/USER/PASS`). La UI muestra el remitente
  (`INFORMES_EMAIL_FROM` → `SMTP_USER` → `grupo@falpat.com.ar`) y un banner rojo
  si no hay ningún servicio. Manual: `BREVO-MANUAL.md`.
- **Cron**: `vercel.json` → `GET /api/cron/vencimientos` los **lunes 11:00 UTC
  (08:00 ART)**, protegido con `CRON_SECRET` (`Authorization: Bearer` o
  `?token=`). `?forzar=1` ignora el toggle, `?mail=0` genera el PDF sin enviar,
  `?dias=N` cambia la ventana. Si no hay config guardada usa los defaults
  (`grupo@falpat.com.ar`, `administracion_hormigonera@constructoraalmajo.com.ar`
  y `ssaavedra1969@gmail.com`).
- **Local**: `DEV_READ_ONLY=true` bloquea Guardar/Enviar; el envío real se
  prueba en producción. Evidencia y checklist: `Update_2026.11.11_informes-brevo.md`.

#### Novedades de flota (envío manual, sin cron nuevo)

Sección independiente dentro de Admin → Correos. No toca la config del informe
de vencimientos ni el cron de los lunes: usa los **mismos destinatarios** y el
**mismo `lib/mailer.js`**, pero manda **solo texto** (sin PDF).

- **Qué junta**: (a) vehículos de Firestore con `createdAt`/`fechaAlta` o
  `updatedAt` dentro del período (marca `Alta` o `Datos actualizados`; excluye
  `deshabilitado`) y (b) documentos de `PATENTE/{patente}/{tipo}.ext` tocados
  según los commits de GitHub. Los cambios de datos y de documentos se ven
  juntos sin programar otro cron.
- **Orden del correo**: primero **Datos cargados** agrupados **por patente**
  (Alta / Datos actualizados y qué documentos se actualizaron), y al final
  **Documentación pendiente** de **toda la flota habilitada**, verificada
  **contra lo online** (`PATENTE/` en GitHub + PDF subidos en `docsAdjuntos`, no
  el disco local). El texto lo arma el servidor y la vista previa muestra
  exactamente lo que se envía.
- **Período**: la primera vez, **últimos 7 días**. Después arranca en
  `config/informesNovedadesFlota.ultimoEnvio`, que se escribe **solo si el mail
  fue aceptado** (si falla, se puede reintentar sin perder novedades).
- **Flujo**: "Revisar novedades" (`GET /api/informes/flota/pendientes`) muestra
  el resumen en pantalla; "Enviar novedades" (`POST /api/informes/flota/enviar`)
  pide confirmación, recomputa el período y envía. Se puede enviar **aunque no
  haya novedades**, si hay documentación pendiente para reportar. Si no hay ni
  novedades ni pendientes responde **409**; si faltan destinatarios, **400**.
- **GitHub estricto**: si `GITHUB_TOKEN` falta o la API falla, **no envía** y
  avisa (antes que omitir documentación en silencio). El listado de commits de
  `PATENTE/` se pagina (100 por página, hasta 500) y se procesan todos; el
  detalle de los que no traen `files` se consulta en lotes de 8. Recién con
  500 o más commits pide enviar más seguido.
- **Datos cargados por script**: `npm run cargar:vencimientos` actualiza
  `updatedAt` solo cuando la fecha realmente cambió (si no, no ensucia el
  resumen). El resto de las cargas hechas desde la web ya escribe `updatedAt`.
- **Estado**: envío real probado en producción (mail aceptado y
  `config/informesNovedadesFlota.ultimoEnvio` guardado). Tests: `npm run
  test:flota` (**40 checks**).

#### Choferes y movimientos (envío manual, sin cron)

Card nueva debajo de Novedades de flota. Usa los **mismos destinatarios** y el
**mismo `lib/mailer.js`**, manda **solo texto** (sin PDF) y **no programa cron**.

- **Qué junta**: altas de `employees` (nombre, DNI, quién cargó y camión),
  movimientos del historial (asignación/traslado/desasignación con camión
  origen → destino y fecha), cambios de vencimiento DNI/Registro y vencimientos
  de choferes activos (vencidos + próximos 90 días).
- **Período**: primera revisión = últimos **7 días**. Después arranca en
  `config/informesEmpleados.ultimoEnvio`, escrito **solo si el mail fue
  aceptado**. Ese doc también guarda `ultimosVencimientos` (snapshot por perfil
  de DNI/Registro) para mostrar `anterior → nueva`; si no hay registro previo,
  el correo indica la actualización sin valor anterior.
- **API**: `GET /api/informes/empleados/pendientes` devuelve el `texto` ya
  armado (la vista previa es el mail) y `POST /api/informes/empleados/enviar`
  confirma, recomputa el período y guarda el cursor tras el envío. Ambos con
  `verifyToken` + `requireAdmin`.
- **Regla de envío**: si no hay altas, movimientos ni cambios de vencimiento,
  el botón queda deshabilitado y el endpoint responde **409**. Los vencimientos
  se informan dentro del resumen, pero por sí solos no habilitan el envío.
- **Hook futuro**: `lib/informe-empleados.js` marca el punto donde sumar
  cambios de chofer registrados directamente desde Camiones, sin tocar el envío.
- **Tests**: `npm run test:empleados-movimientos` (**35 checks**).

### Service / Parámetros de service (2026-11-21)

- **Fuente**: `config/serviceParametros` (`{ items: [{ nombre, km, meses, fijo }], actualizadoEn, actualizadoPor }`), con defaults en `lib/service-parametros.js` y espejo cliente `SERVICE_PARAMS_DEFAULT` en `public/js/vehicle-detail.js`. El documento guardado **gana siempre** a los defaults.
- **Producción**: **21 ítems**, **10 fijos**. 5 por km (aceite 10000, filtro de aceite 10000, combustible 20000, aire 30000, habitáculo 15000; `meses:null`) y 5 **solo por fecha** (`Engrase de Pluma y Chasis` 3, `Engrase de Chasis` 3, `Sopleteado de Filtro de Aire` 3, `Calibrado de ruedas` 2, `Calibrado de Luces` 2; todos `km:null`). Las otras 11 son sugerencias no fijas que solo llenan el `<datalist>`: **no autocompletan**.
- **API**: `GET /api/vehicles/services/parametros` con `verifyToken` (cualquier usuario); `PUT` con `verifyToken + requireAdmin` (403 para `Usuario`).
- **UI**: card `#svc-parametros` **arriba de todo** en `/service`, solo Admin. Link **Parámetros Service** → `/service#svc-parametros` en Utilidades (sidebar, mobile-menu y `ADMIN_NAV` de la command palette).
- **Regla clave**: `km == null && meses != null` ⇒ ítem **solo por fecha**. No se aplica la regla por tipo (`Mixer 30000/9`, `Auto/Camioneta 10000/6`), no se calcula `proximoKm` y el submit usa `conKm = !!(regla && regla.intervalo != null)` para no sumar `km + null`. Un `km`/`meses` configurado gana al del tipo.
- **Caso verificado**: `AH522SJ` → `Calibrado de ruedas` con `intervaloKm:null`, `proximoKm:null` y `proximoFecha` cargada. **No hay datos sucios que limpiar**. Tests: `npm run test:negocio` (**39 checks**). Detalle completo: `Update_2026.11.21_service-y-seguros.md`.

---

## 5. Consejos para la IA / Quirks aprendidos

- **Las fechas de documento viven en 3 esquemas distintos y conviven.** En `vehicles` una misma fecha puede estar en (a) el mapa legacy `vtv.fechaVencimiento` / `seguro.fechaVencimiento` / `matafuego.fechaVto`, (b) un campo plano de vehículo (`proximoServiceFecha`), o (c) el mapa moderno `documentacion.<tipo>.fechaVencimiento`. `routes/admin.js` resuelve con `fechaDocVenc(v, tipo)` y el orden es **legacy -> plano -> moderno**; `docNoVence(v, tipo)` interpreta `documentacion.<tipo>.noVence === true`. **No leer un solo esquema:** hoy hay **57 vehículos** y ninguno tiene fecha en los 8 tipos a la vez (VTV 39, Seguro 37, Service 13, Matafuego 2, **DNI 6**, Registro 3, Cédula 6+Título 0). Census re-verificado contra producción el 2026-10-02.
- **Service no es un documento, es derivado.** `fechaDocVenc` no lo cubre: el endpoint usa `proximoServiceFecha` (13 vehículos) con fallback al `proximoFecha` más cercano dentro de `serviceSummary`. **Hoy el fallback no aporta ningún vehículo**: los 13 de `proximoServiceFecha` son exactamente los mismos 13 de `serviceSummary` (V008, V010, V014-V016, V018, V023, V024, V027, V030, V032, V034, V049), re-verificado el 2026-10-02. El código se queda (es una red de seguridad gratis) pero no esperes que sume vehículos. Ojo con los `proximoFecha: null` de `serviceSummary`: significan "sin próxima fecha calculada", no "vence hoy".
- **`documentacion.<tipo>.noVence`** marca documentos que no caducan (caso típico: cédulas). Un `noVence: true` con `fechaVencimiento` presente NO cuenta como `noVence`: manda la fecha.
- **Colisión de helpers globales:** `auth-client.js` (cargado en el footer) define helpers globales como `daysUntil()`. Cualquier página JS que cargue antes y defina el mismo nombre es **pisada**. Usar nombres específicos del módulo (ej: `serviceDaysUntil`) para datos serializados del API (`{_seconds}`).
- **Timestamps del API** llegan al cliente como `{"_seconds":..., "_nanoseconds":0}`; los del SDK web tienen `.toDate()`. `toMs()` en service.js maneja ambos.
- **Server local no recarga en caliente** cambios de `server.js`/rutas (solo vistas y estáticos). Tras tocar rutas: matar proceso del puerto 3000 y relanzar.
- **Pre-commit hook** bloquea el commit si `HEAD != origin/main` (también si quedaron commits sin pushear). Solución: hacer `git push` del commit pendiente antes de commitear de nuevo.
- **Backups** van a `backups/` (en `.gitignore`, no se suben).
- **Índices Firestore:** los `collectionGroup` con `orderBy` exigen índice compuesto manual. Preferir traer sin orden y ordenar en memoria.
- **Para probar escrituras:** `npm test` (ver `tests/README.md`). Monta las rutas reales contra un Firestore falso, así que no hay que bajar `DEV_READ_ONLY` ni arriesgar la base de producción.
- **`stash@{0}` viejo (2026-11-21):** contiene borrados de una sesión anterior. **No aplicarlo**; antes de `git stash pop`/`apply`, correr `git stash list` y revisar con `git stash show -p stash@{0}`.
- **No correr `npm run cargar:vencimientos` sin `--archivo`:** toma el Excel viejo de `PATENTE/Vtos/` y revierte las fechas de seguros. Siempre `node scripts/cargar-vencimientos.js --archivo=<excel>` con `--dry-run` previo.
- **Cache-busting:** los JS se sirven con `?v=<mtime>`. Para verificar un deploy, pedir por ejemplo `/js/vehicle-detail.js?v=78e16ff`; si no, el navegador puede mostrar la versión vieja y hacer creer que el fix no salió.
- **Deploy manual no confiable:** `vercel --prod --yes` dio `Error: Not authorized` aunque `npx vercel whoami` responde `ssaavedra1969-3480`. Un `git push origin main` dispara el deploy automático; chequear `origin/main == HEAD` al cerrar.
- **OCR de seguros:** flujo probado con Tesseract **solo `eng`**; revisar a mano O vs cero (`AH784OY`, `AH052ZE`, `AH052ZD`). La carpeta `PATENTE/` en Vercel se lee vía GitHub y puede tardar hasta 10 min en reflejarse.