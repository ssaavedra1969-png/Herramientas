# Update 2026-11-30 — Empleados: traslado, cartel del chofer desplazado y desasignación sin destino

## Resumen

Sesión de puesta al día y cierre documental. Primero se terminó la entrega de **Equipos e Instrumentos**: se regeneró el manual v2.0 con el estilo visual del `Manual del Usuario.pdf` original, se verificó y se publicó con el commit `f55926f`. Después el usuario pidió pasar a **Empleados** y aclarar el traslado de Aranda desde `AG388HP` a `AG719US`.

La consulta real a Firestore (solo lectura) confirmó que el backend ya había hecho el traslado correctamente: Aranda quedó en `AG719US` con DNI y Registro en la patente destino, y Quiroz Julian quedó **activo / Sin asignar** con sus PDFs en `PATENTE/EMPLEADOS/efEqcA88tD64xykw6naP/`. El problema era de **UI/mensajería**: el modal de traslado no decía qué pasaba con el chofer reemplazado. Se ajustó el cartel de confirmación, el toast final y el texto del checkbox, con tests de regresión.

Después el usuario detectó que Quiroz Julian seguía figurando como chofer en `AE947GR`, aunque su perfil estaba `patenteActual: null`. La consulta confirmó un **espejo viejo** en `vehicles` y los PDF `dni.pdf` / `registro.pdf` todavía en `PATENTE/AE947GR/`. Se implementó `desasignarChofer()` con **dry-run por defecto**, endpoint Admin, botón en la UI y el script `npm run desasignar:empleado`; se ejecutó el dry-run real y recién después el `--apply` autorizado para limpiar `AE947GR`, respaldando los PDF en la carpeta del empleado.

## Estado de git / deploy

- **Inicio de la sesión**: `HEAD == origin/main == f55926f`, working tree limpio después del push del manual v2.0.
- **Stash**: existe `stash@{0}: WIP on main: 7d89f46 Correos: novedades por patente + documentacion pendiente online`. **No se aplicó ni se borró.**
- Durante la sesión llegaron cambios de la otra PC. Al documentar se ejecutó `git pull origin main` y `origin/main` pasó de `f55926f` a `a9d70cb` (17 commits, todos de movimiento/respaldo de PDFs de Empleados):
  - DNI: `a8f0e2b`, `81a0268`, `9cbb23c`, `71fa39e`, `f31bb94`, `e3719f2`, `90e72ce`, `23e297f`, `bdafd3b`.
  - Registro: `cde3761`, `bec8963`, `74baee9`, `313f80f`, `d0d7d87`, `d435a50`, `ea59814`, `b0fd849`, `a9d70cb`.
  - Resultado verificado por el pull: `PATENTE/AG719US/dni.pdf` y `PATENTE/AG719US/registro.pdf` actualizados; DNI/Registro de Quiroz movidos a `PATENTE/EMPLEADOS/efEqcA88tD64xykw6naP/` con backups `*_al 30.11.26.pdf`.
- **Commit propio ya pusheado antes de esta parte**: `f55926f Equipos e Instrumentos: módulo, tests y manual v2.0`. Vercel deploya automáticamente por push a `main`.
- La limpieza de `AE947GR` generó 4 commits vía la API de GitHub, ya pusheados: `bc81865 Docs: respaldo dni AE947GR`, `9d0a78e Docs: quitar dni del origen`, `5a50a86 Docs: respaldo registro AE947GR`, `66500db Docs: quitar registro del origen`. `HEAD == origin/main == 66500db` después del pull.
- **Commit de código/tests/docs**: `9fcc0eb Empleados: cartel del chofer desplazado y desasignación sin destino` (12 archivos, 585 inserciones / 17 borrados), pusheado a `main`. El cierre documental con este hash se incluye en el commit siguiente de la sesión.
- **Archivos incluidos en `9fcc0eb`**:
  - `lib/empleados.js`
  - `package.json`
  - `public/js/empleados.js`
  - `routes/empleados.js`
  - `scripts/desasignar-empleado.js`
  - `tests/empleados.test.js`
  - `views/empleados.ejs`
  - `AGENTS.md`, `documentacion/CHANGELOG.md`, `documentacion/README.md`, `tests/README.md` y `documentacion/Update_2026.11.30_empleados-traslado-y-cartel.md`.
- **Fuera del commit**: `D PATENTE/AE449YW/BACKUP/seguro_al 21.11.26.pdf` (ajeno a esta sesión; no se tocó).
- El usuario autorizó primero la limpieza de datos y después el commit/push. Los 4 commits de movimientos de PDF los generó el script antes del commit de código; Vercel deploya automáticamente con cada push a `main`.

## Continuación de Equipos e Instrumentos (cierre de la sesión anterior)

Antes de cambiar de tema se terminó el manual:

- `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.pdf` regenerado con **13 páginas**, 21.596 caracteres extraíbles, **sin directivas `[[...]]`** y con el logo del PDF original.
- Se regeneraron también el `.docx` y el `.md` desde el mismo contenido.
- El estilo se copió del `Manual del Usuario.pdf` original: portada, encabezado, pie, tipografías, colores y logo.
- `Manual del Usuario.pdf` original **no se sobrescribió**.
- `documentacion/README.md` quedó apuntando al manual v2.0.
- Verificación previa al push: secciones 1-9 presentes, `Versión 2.0`, `npm test` → 333 checks / 0 fallas.
- Commit `f55926f` pusheado; `origin/main == HEAD` al cerrar esa entrega.

## Documentación revisada

Se revisó el índice completo de `documentacion/` y los archivos de Empleados, sin abrir ni reportar `documentacion/privado/`.

Fuentes clave:

| Archivo | Para qué sirve |
|---|---|
| `documentacion/README.md` | Índice maestro; línea de `Update_*.md` y nota de `privado/` ignorado. |
| `documentacion/CHANGELOG.md` | Historial por sesión; última fecha antes de esta entrega: 2026-11-28. |
| `documentacion/Update_2026.11.21_empleados.md` | Diseño original del módulo Empleados, traslado, historial y guardas `sinChofer`. |
| `documentacion/Update_2026.11.25_choferes-fechas-handoff.md` | Handoff de fechas `dd/mm/aaaa`; `employees` como fuente de verdad. |
| `documentacion/TAREAS_PENDIENTES/00-INDICE.md` | Backlog; confirma que quedan temas diferidos. |
| `documentacion/TAREAS_PENDIENTES/P2-Refactor/03-dedup-dateHelpers.md` | Tarea P2-3 (helpers de fecha); el ejemplo `new Date(val)` quedó obsoleto tras el handoff del 11-25. |
| `AGENTS.md` | Reglas críticas y corrección importante: los helpers de GitHub viven en `lib/github-docs.js`, **no existe `lib/github-empleados.js`**. |

Reglas que se respetaron:

- `employees/{id}` es la **fuente de verdad**; `vehicles/{id}` es el espejo operativo.
- Los vencimientos de chofer son strings `dd/mm/aaaa`, con parsers explícitos (`parseFecha`, `fechaParaInput`, `fechaDesdeValor`).
- No se usa `POST /api/empleados/sincronizar` porque copia en dirección inversa.
- Los PDFs de empleados viven en `PATENTE/EMPLEADOS/{id}/` y no entran en el árbol de patentes.
- Durante la primera parte se consultó solo lectura y se mantuvo `DEV_READ_ONLY === 'true'` en local. Después el usuario autorizó la limpieza: `scripts/desasignar-empleado.js` preservó el dry-run por defecto y recién con `--apply` escribió Firestore y GitHub.

## Estado real verificado (solo lectura)

| Registro | Estado encontrado |
|---|---|
| Aranda Ramon Hernan | `id: IGkNL2Fyt8ZEma1RMKdh`, DNI `23892050`, `patenteActual: "AG719US"`, activo. |
| Historial de Aranda | `AG388HP` cerrado el `2026-11-30` con motivo `Cierre automático`; `AG719US` abierto (`hasta: null`), `interno: "V036"`, motivo `Traslado`, `creadoPor: SANDRO`. |
| Documentos de Aranda | `PATENTE/AG719US/dni.pdf` y `PATENTE/AG719US/registro.pdf`. |
| Quiroz Julian | `id: efEqcA88tD64xykw6naP`, DNI `41991111`, `activo: true`, `patenteActual: null`. |
| Historial de Quiroz | `AG719US` cerrado el `2026-11-30` (`Cierre automático`); después de la limpieza se cerró también el espejo `AE947GR` con `creadoPor: script-desasignar`. |
| Documentos de Quiroz | `PATENTE/EMPLEADOS/efEqcA88tD64xykw6naP/dni.pdf` y `.../registro.pdf` intactos; los viejos de `AE947GR` quedaron como `dni_al 30.11.26_AE947GR.pdf` y `registro_al 30.11.26_AE947GR.pdf`. |
| `AG388HP` | `id: DXL8nGpLFwcrxqq5W7qM`, sin chofer; `documentacion.dni.sinChofer: true`, `documentacion.registro.sinChofer: true`. |
| `AG719US` | `id: gzVGh8JHoIWiFcVhq8vl`, `chofer: "Aranda Ramon Hernan"`, `empleadoId: "IGkNL2Fyt8ZEma1RMKdh"`. |
| `AE947GR` (antes) | `id: mjMSnpbx4FJaMxNTCnq9`, interno `V015`, `chofer: "Quiroz Julian"`, `empleadoId: efEqcA88tD64xykw6naP`, DNI/Registro `41991111`. |
| `AE947GR` (después) | `chofer: ""`, `conductorHabitual: ""`, `empleadoId: ""`, DNI/Registro vacíos; `documentacion.dni/registro` con `sinChofer: true` y `noVence: true`; `docsAdjuntos: {}`. |
| `PATENTE/AE947GR/` | Ya no tiene `dni.pdf` ni `registro.pdf`; quedan `titulo.pdf`, `cedula.pdf`, `seguro.pdf` y `vtv.pdf`. |
| Quiroz Franco | `AE344VR`, `id: vOPOr1zOXfLaeLLrzV4d`, DNI `42881733`, otro perfil. **No se tocó.** |

Conclusión: **Quiroz Julian no se perdió ni quedó borrado**. Quedó como perfil activo, disponible (`patenteActual: null`), con sus DNI y Registro archivados en su carpeta de empleado. El chofer que aparecía en `AE947GR` era un espejo viejo, no una reasignación; quedó limpio y documentado en el historial.

## Diagnóstico

El backend ya devolvía el dato del chofer desplazado (`lib/empleados.js:508`, campo `desplazado`) y la UI ya renderizaba un toast cuando existía (`public/js/empleados.js:316`), pero el mensaje previo no lo mostraba:

> Se moverá al empleado de AG388HP a AG719US, junto con sus documentos DNI y Registro.

El usuario preguntó dónde había quedado el chofer anterior. El fix fue de **comunicación**, no de datos ni de Firestore.

### Diagnóstico 2: espejo viejo en `AE947GR`

Después del traslado correcto a `AG719US`, `moverChofer()` solo limpia la patente de origen que recibe como parámetro (`lib/empleados.js:444-445`, `:491`). Como Quiroz había estado antes en `AE947GR`, ese vehículo conservó `chofer`, `empleadoId`, DNI/Registro y los PDF en su carpeta.

El perfil ya decía `patenteActual: null`, así que no era una reasignación: era un espejo huérfano en `vehicles`. No se podía corregir con el traslado normal (no hay patente destino), ni con `POST /api/empleados/sincronizar` (copia en dirección inversa). Por eso se agregó una operación explícita de **desasignar**, que busca todos los espejos por `empleadoId` o por nombre+DNI normalizados, con filtro opcional por patente.

## Cambios aplicados

### `public/js/empleados.js`

- Nueva helper `choferEnPatente(patente, idActual)` en `public/js/empleados.js:269`:
  - normaliza la patente con `trim().toUpperCase()`;
  - ignora al empleado que se está trasladando (`idActual`);
  - devuelve el perfil que ocupa la patente destino, si existe.
- `confirmarTraslado()` ahora calcula `const desplazado = choferEnPatente(patenteDestino, id)`.
- Si `reemplazar === true` y hay desplazado, el cartel incluye:

  > `<nombre>` quedará Sin asignar; sus documentos DNI y Registro se guardarán en su carpeta de empleado.

- Si `reemplazar === false` y hay desplazado, el cartel advierte:

  > `<nombre>` está asignado a `<patente>`. Marcá «Reemplazar» para desplazarlo.

- El toast final usa `data.empleado?.nombre` y `data.desplazado?.nombre`; si hay desplazado real agrega:

  > `<nombre> quedó Sin asignar`

  (texto en `public/js/empleados.js:336`).

### `views/empleados.ejs`

- El label del checkbox pasó a `Reemplazar chofer, DNI y Registro si la patente destino ya los tiene cargados` (`views/empleados.ejs:172`).

### `tests/empleados.test.js`

- Helper `choferEnPatente` extraíble del JS por texto y ejecutable con `new Function`, igual que el patrón ya usado para `fechaEmpleado`.
- Nuevos checks:
  - `helper de traslado extraible del JS`.
  - `detecta chofer desplazado en la patente destino`.
  - `no marca al mismo empleado como desplazado`.
  - `cartel de traslado avisa que queda Sin asignar`.
  - `modal de traslado menciona reemplazar chofer`.

### `lib/empleados.js` — desasignación sin destino

- Nuevos helpers `bytesDeArchivo()` y `documentosDeVehiculo()` para consultar los PDF de DNI/Registro en `PATENTE/{patente}/` y en la carpeta del perfil sin depender del caché de GitHub.
- Nueva función `desasignarChofer(db, params, usuario, opciones = {})`, exportada al final del módulo:
  - valida `empleadoId`, opcionalmente `patente`, y que el perfil exista;
  - busca espejos por `empleadoId` **o** por nombre+DNI normalizados (`empleado.dni || empleado.registro`), para cubrir vehículos viejos sin `empleadoId`;
  - cierra el historial vigente con `cambiosHistorialCierre()` y, si no había uno abierto pero se pasó `patente`, deja un registro cerrado con `desde = hasta = hoy` y `motivo: "Cierre automático"` para dejar traza;
  - actualiza el perfil con `patenteActual: null` y `documentos.{tipo}` apuntando a `PATENTE/EMPLEADOS/{id}/`;
  - limpia todos los vehículos encontrados con `camposEspejo({}, { sinChofer: true })`, `conductorHabitual: ''` y borrado explícito de `docsAdjuntos.{tipo}`;
  - PDFs: si el destino del empleado no existe, usa `moverRuta()` / `moverDesdeAdjunto()`; si ya existe, guarda el origen como `{tipo}_al DD.MM.YY_{patente}.pdf` en la carpeta del empleado y borra el original de la patente;
  - con `opciones.dryRun !== false` **no escribe** nada; devuelve igualmente `patentes`, `vehiculos`, `documentos` y `historialCerrado`;
  - al aplicar hace un único `batch.commit()` y llama a `invalidarCache()`.
- Errores tipados: `VALIDACION` (400), `NO_ENCONTRADO` (404) y `CONFLICTO` (409).

### `routes/empleados.js`

- `POST /api/empleados/desasignar` con `verifyToken` + `requireAdmin`.
- Acepta `{ empleadoId, patente?, dryRun? }`, usa `getFirestore()` real y el `uid` del usuario como auditoría.

### `public/js/empleados.js`

- Botón **Desasignar** en las acciones de cada perfil con patente asignada.
- `desasignarEmpleado(ref)` pide confirmación con SweetAlert, llama al endpoint con `dryRun: false` y muestra: `<nombre> desasignado de <patente>. Quedó Sin asignar.`.

### `scripts/desasignar-empleado.js` + `package.json`

- Alias: `npm run desasignar:empleado -- --empleado=<ID> [--patente=<PATENTE>] [--dry-run|--apply]`.
- **Dry-run por defecto**: imprime el JSON planeado y no escribe. `--apply` habilita escrituras en Firestore y GitHub.
- Permite desasignar todas las patentes de un perfil o limitar a una sola con `--patente=`.

### `tests/empleados.test.js`

- Sección `DESASIGNAR SIN PATENTE DESTINO` con 15 checks:
  - validación de `empleadoId`, perfil inexistente y patente sin espejo;
  - dry-run sin escrituras;
  - limpieza de `chofer`/`empleadoId`/vencimientos y `sinChofer: true`;
  - respaldo del PDF viejo cuando ya existe el destino;
  - movimiento del PDF cuando el destino está libre;
  - cierre de historial y auditoría con el usuario;
  - rechazo por conflicto y limpieza de `docsAdjuntos`;
  - botón de UI presente.
- `npm run test:empleados` pasó de 40 a **56 checks**.

## Verificación

Comandos ejecutados:

```powershell
node --check lib/empleados.js
node --check public/js/empleados.js
node --check routes/empleados.js
node --check scripts/desasignar-empleado.js
node --check tests/empleados.test.js
git diff --check
npm test
```

- `node --check`: limpio en los 5 archivos.
- `git diff --check`: sin errores; solo avisos de LF → CRLF de Git en Windows.
- `EJS`: compila (`ejs.compile`) con el label nuevo.
- Prueba manual del helper: `destino ocupado Quiroz Julian` y `mismo empleado null`.
- `npm test`: **354 checks, 0 fallas** (eran 338 antes del flujo de desasignación). Desglose de las 11 suites:
  - `test:escrituras` 47 · `test:negocio` 39 · `test:numeracion` 16 · `test:import` 17 · `test:deshabilitado` 30 · `test:inventario` 21 · `test:informes` 42 · `test:flota` 40 · `test:github` 9.
  - `test:empleados` **56** (40 del cartel + 16 nuevos: 15 de `desasignarChofer` y 1 de botón en UI).
  - `test:equipos` 37.
  - Total: 47+39+16+17+30+21+42+40+9+56+37 = **354**.

Dry-run real y aplicación:

```powershell
npm run desasignar:empleado -- --empleado=efEqcA88tD64xykw6naP --patente=AE947GR
npm run desasignar:empleado -- --empleado=efEqcA88tD64xykw6naP --patente=AE947GR --apply
```

- Dry-run: una sola patente (`AE947GR`), un vehículo (`mjMSnpbx4FJaMxNTCnq9`, V015), dos planes (`dni`, `registro`) con acción `respaldar-y-quitar-origen`, `historialCerrado: true`. No escribió nada.
- Apply: mismo resultado con `ok: true`, `dryRun: false`. Generó los 4 commits de PDF indicados arriba.
- Verificación posterior con script de solo lectura:
  - Quiroz Julian sigue `activo`, `patenteActual: null`, con `dni.pdf`/`registro.pdf` presentes en su carpeta.
  - `vehiculosConQuiroz` ya solo devuelve a **Quiroz Franco** (`AE344VR`, DNI `42881733`).
  - `AE947GR` sin chofer, sin `empleadoId`, sin vencimientos de chofer y con `sinChofer: true` en DNI/Registro.
  - `git pull origin main` trajo las 4 renombradas de PDF; `PATENTE/AE947GR/` conserva `titulo`, `cedula`, `seguro` y `vtv`.

## Lo que NO se hizo

- Durante la primera parte no se escribió en Firestore; la escritura posterior fue **solo** la limpieza autorizada de `AE947GR`, con dry-run previo.
- No se aplicó `stash@{0}`.
- No se abrió `documentacion/privado/` ni se guardaron secretos.
- No se incluyó el borrado ajeno de `AE449YW` en el commit.
- No se tocó a Quiroz Franco ni a `AE344VR`.
- No se hicieron los otros arreglos diferidos por el usuario.
- No se verificó visualmente en producción (requiere deploy/hard refresh).

## Pendientes y avisos

El usuario pidió dejar para después:

1. **P2-3 — dedup de helpers de fecha** (`documentacion/TAREAS_PENDIENTES/P2-Refactor/03-dedup-dateHelpers.md`). Ojo: el ejemplo `new Date(val)` de esa tarea quedó obsoleto; el handoff del 2026-11-25 manda parsers `dd/mm/aaaa`.
2. **Verificación visual** de las pantallas de chofer en producción, incluido el botón **Desasignar**.
3. ~~**Dato sucio `[object Object]`** en 27 perfiles de empleados.~~ **Resuelto el 2026-12-01:** verificación real dio 0 valores inválidos en `employees`/`vehicles` y se cerró la causa raíz (`fechaTexto()` en `lib/empleados.js`).
4. **DNI/Registro de `AE449YW`**.
5. No queda código/tests/docs por commitear de esta sesión; el borrado ajeno de `AE449YW` sigue afuera.

Aviso importante detectado al documentar:

- En el working tree apareció `D PATENTE/AE449YW/BACKUP/seguro_al 21.11.26.pdf`.
- **No fue borrado por esta sesión** (el working tree estaba limpio al empezar; los commits propios de PDF son solo los 4 de `AE947GR`).
- Se dejó intacto. Hay que aclarar su origen antes de incluirlo en cualquier commit.

## Cómo retomar

```powershell
git status --short
git diff -- lib/empleados.js public/js/empleados.js routes/empleados.js scripts/desasignar-empleado.js package.json tests/empleados.test.js views/empleados.ejs
npm test
```

Para desasignar otro perfil:

```powershell
npm run desasignar:empleado -- --empleado=<ID> --patente=<PATENTE>
# recién si el dry-run es correcto:
npm run desasignar:empleado -- --empleado=<ID> --patente=<PATENTE> --apply
```

El commit de esta sesión incluye solo los archivos de código/tests/docs acordados y deja afuera el borrado de `AE449YW` hasta aclararlo.

## Continuación 2026-12-01 — origen editable, alta sin origen y selector con toda la flota

El usuario retomó el modal y reportó tres problemas: no podía cargar la **patente de origen**, no había forma de asignar a un camión a un empleado nuevo y en la lista no aparecían todos los camiones.

Causas encontradas:

1. `views/empleados.ejs` tenía `emp-traslado-origen` con `readonly`.
2. `abrirTraslado()` armaba `emp-traslado-patente` solo con las patentes que devolvía `/api/empleados` (calculadas desde vehículos con chofer). Verificación real de solo lectura: **28** patentes en ese selector contra **56** vehículos activos; faltaban 28 (por ejemplo `AG388HP`, `AE947GR`, `HOA036`, `AH657LB`).
3. La tabla solo ofrecía **Trasladar** cuando `patenteActual` existía; para un perfil nuevo/sin asignar no había acción equivalente.

Cambios aplicados:

- `views/empleados.ejs`: etiqueta "Patente de origen (opcional)", input editable con `list="emp-flota-patentes"`, `<datalist id="emp-flota-patentes">` y ayuda para cargar la patente previa si el empleado ya estaba en otro camión. El `<h3>` ahora tiene id `emp-traslado-titulo`.
- `public/js/empleados.js`: `flotaData` + `cargarFlota()` consultan `GET /api/vehicles` al abrir la página (y bajo demanda al abrir el modal). `opcionesPatentes()` une la flota activa con patentes legacy de empleados, descarta `estadoGeneral === 'Baja'` y deshabilitados, dedupe por patente y ordena con `localeCompare(..., { numeric: true })`; el `<option>` muestra `PATENTE · interno`.
- `abrirTraslado(ref, modo)`: con `modo === 'asignar'` deja el origen vacío y cambia título a **Asignar empleado a un camión** y botón a **Asignar**; con traslado mantiene el texto anterior y precarga `e.patenteActual`.
- `renderEmpleados()`: si `e.patenteActual` existe muestra **Trasladar**; si no, muestra **Asignar** con el mismo modal. El checkbox "Reemplazar chofer, DNI y Registro..." se mantiene para ambos casos.
- `confirmarTraslado()`: si no hay origen, el cartel dice que los documentos se toman de la carpeta del empleado y avisa que, si ya figuraba en otro camión, hay que volver y cargar esa patente. El toast final dice **Empleado asignado** en ese caso.

Backend (sin cambios): `moverChofer()` ya resolvía `patenteOrigen` opcional (`lib/empleados.js:462`); con origen vacío usa `gh.rutaDocumentoEmpleado(id, tipo)` como fuente de DNI/Registro y apertura el historial con motivo `Traslado`. No se tocó esa lógica.

Tests y verificación:

- `tests/empleados.test.js`: nuevo bloque **ASIGNAR EMPLEADO NUEVO SIN PATENTE DE ORIGEN** (4 checks: 200, espejo del vehículo, PDFs desde `PATENTE/EMPLEADOS/empNuevo/`, historial abierto) y 5 checks de UI (origen editable con datalist, selector desde `/api/vehicles`, acción `asignar`, helper de patentes y exclusión de bajas).
- `npm run test:empleados`: **70 OK / 0 FAIL**. `npm test`: **368 checks, 0 fallas**. `node --check` y `git diff --check` limpios (solo avisos de LF→CRLF).
- **Sin escrituras en Firestore; publicado el 2026-12-01.** El stash viejo y los cambios ajenos de `PATENTE/` (`AE449YW`, `HOA036`) quedaron afuera del commit. Para ver el cambio en el navegador, pedir `/js/empleados.js?v=<mtime>` para no leer la versión cacheada.
