# Update 2026-12-28 — Documentos de flota: NYR481, AA704LJ, AD957RY, AH919IQ y corrección de AI417ZZ

**Commits de documentos publicados en `origin/main`:** `e788513` (`Docs: NYR481 vtv`), `d6da4b3` (`Docs: AA704LJ seguro`, subido por el usuario vía web), `01e9e16` (`Docs: AD957RY seguro`, subido por el usuario vía web) y **`634fe60`** (`Docs: AA704LJ, AD957RY, AH919IQ (seguro, vtv, cedula, titulo) y AI417ZZ seguro/vtv`). Push a `main` → deploy automático de Vercel.
**Commit de esta documentación:** se agrega al pushear los archivos `.md` (ver `git log` posterior a `634fe60`).
**Escrituras en Firestore:** sí, acotadas a 3 documentos de `vehicles` (`AA704LJ`, `AD957RY`, `AH919IQ`) vía Admin SDK y verificadas releyendo desde Firestore. `AI417ZZ` y `NYR481` **no** recibieron escrituras nuevas en Firestore. **Sin cambios de código** (no se corrió `npm test`). Los stashes `stash@{0}` y `stash@{1}` quedaron intactos.

## 1. Directivas del usuario que mandan sobre la sesión

1. **Alta de `AH919IQ` y corrección manual de `AI417ZZ`** (textual: *"a este ya lo corregi AI417ZZ, y AH919IQ es nuevo ya esta dado de alta"*):
   - `AI417ZZ`: el usuario reemplazó localmente `PATENTE/AI417ZZ/seguro.pdf` por la constancia correcta de `AI417ZZ` y borró `PATENTE/AI417ZZ/BACKUP/seguro_al 15.10.26.pdf`. También ya había corregido las fechas de `AI417ZZ` en Firestore (seguro `07/04/2027`, VTV `07/08/2027`). **Se respetó todo lo del usuario: se publicó su `seguro.pdf` local tal cual y no se tocó Firestore de `AI417ZZ`.**
   - `AH919IQ`: el vehículo ya existía en Firestore — es el documento `pptCw8TikE4uiKHDwRRa` (`interno: V065`, Scania `303-R420 A6X2` 2025) al que el usuario le había cambiado el campo `patente` de `AH999IQ` a `AH919IQ` (`updatedAt: 2026-12-28T19:36:22.844Z`). `AH999IQ` **ya no existe** en `vehicles`. Por eso **la carpeta correcta es `PATENTE/AH919IQ/` y NO se renombró** a `AH999IQ`.
2. **Cédulas casi nunca vencen** (textual: *"la cedula del AH919IQ dice no vence. las cedulas es raro que vensan"*):
   - `AH919IQ` cédula quedó `documentacion.cedula = { noVence: true }` (además el PDF dice `VENCE SIN VENCIMIENTO`).
   - Regla aplicada también a `AD957RY` (dorso *NO TIENE VENCIMIENTO*) y a `AA704LJ` (que tenía una fecha vieja `10/11/2017` impresa, ya vencida hace >9 años: se evitó generar una falsa alerta de vencida). Para `AA704LJ` quedó avisado al usuario de que si prefiere cargar la fecha impresa real, se puede cambiar.

## 2. Qué quedó publicado en `PATENTE/` (GitHub `main`)

### Commit `e788513` (primera tanda)
- `PATENTE/NYR481/vtv.pdf` (180.290 bytes). Firestore (`rFczz8YyWRRThCPCmYh3`) ya tenía `vtv.fechaVencimiento = 2027-12-28T15:00:00.000Z` (`28/12/2027`) y `documentacion.vtv.fechaVencimiento` igual. Seguro ya en `07/04/2027` (`SANCOR`, `Todo Riesgo`).
- El backup `PATENTE/NYR481/BACKUP/seguro_al 04.12.26.pdf` había quedado borrado localmente en esa primera tanda y **se restauró** (`git restore`) para no perderlo.

### Commits del propio usuario vía GitHub web
- `d6da4b3` → `PATENTE/AA704LJ/seguro.pdf`.
- `01e9e16` → `PATENTE/AD957RY/seguro.pdf` (tras `f8c29ff` que había borrado el viejo).

### Commit `634fe60` (publicación principal, 12 archivos)
| Patente | Archivo | Bytes | Estado |
|---|---|---|---|
| `AA704LJ` | `PATENTE/AA704LJ/vtv.pdf` | 240.988 | Nuevo |
| `AA704LJ` | `PATENTE/AA704LJ/cedula.pdf` | 158.657 | Nuevo |
| `AD957RY` | `PATENTE/AD957RY/vtv.pdf` | 236.668 | Nuevo |
| `AD957RY` | `PATENTE/AD957RY/cedula.pdf` | 40.321 | Nuevo |
| `AD957RY` | `PATENTE/AD957RY/titulo.pdf` | 68.120 | Nuevo |
| `AH919IQ` | `PATENTE/AH919IQ/seguro.pdf` | 650.773 | Nuevo |
| `AH919IQ` | `PATENTE/AH919IQ/vtv.pdf` | 802.839 | Nuevo |
| `AH919IQ` | `PATENTE/AH919IQ/cedula.pdf` | 191.427 | Nuevo |
| `AH919IQ` | `PATENTE/AH919IQ/titulo.pdf` | 287.249 | Nuevo |
| `AI417ZZ` | `PATENTE/AI417ZZ/seguro.pdf` | 3.082.999 → **742.861** | Modificado (archivo corregido por el usuario) |
| `AI417ZZ` | `PATENTE/AI417ZZ/vtv.pdf` | 75.683 | Nuevo (es **Tipificación**, no RTO — ver §3.5) |
| `AI417ZZ` | `PATENTE/AI417ZZ/BACKUP/seguro_al 15.10.26.pdf` | 400.606 → 0 | Borrado (el usuario ya lo había borrado en su working tree al corregir el seguro) |

- Publicado con `git pull origin main` (ya al día en `e788513`) → `git add -A -- PATENTE/` → `git commit` → `git push origin main` inmediato. Se usó `-A` a propósito para incluir el borrado del backup de `AI417ZZ` que ya estaba hecho en disco por el usuario; por eso también se pasó la guarda del pre-commit sin necesidad de escape en ese commit.
- **Trampa a recordar:** `git add -A -- PATENTE/` (y `npm run subir:docs`, que hace `git add PATENTE/`) **incluye también borrados locales** dentro de `PATENTE/`. Si el usuario está limpiando/moviendo archivos en otra carpeta de `PATENTE/` al mismo tiempo, conviene commitear sólo los archivos concretos o avisarle antes.

## 3. Verificación del contenido de cada PDF (antes de cargar fechas)

Se usó PyMuPDF (`fitz`) para texto embebido y extracción de imágenes (`page.get_images(full=True)` + `doc.extract_image(xref)`), y Tesseract en `C:\Program Files\Tesseract-OCR\tesseract.exe` (`-l eng`, único idioma instalado). Todas las fechas de VTV/seguro se contrastaron contra patente, chasis y/o motor.

### 3.1 `AA704LJ` — `vehicles/KBPwWieiJAbv4I0mxblL` (`V064`, Tolva Randon 2016)
- Chasis: `9ADHSRA3FGM402390`. `chofer: ""` (sin chofer asignado). Empresa: `Constructora Almajo Norte SRL`.
- **`seguro.pdf`** (ya commiteado en `d6da4b3`): Certificado de Incorporación Sancor, `Dominio: AA704LJ`, chasis `9ADHSRA3FGM402390`, vigencia `04/12/2026`–`07/04/2027`. Firestore ya tenía `seguro.fechaVencimiento` y `documentacion.seguro.fechaVencimiento` en `2027-04-07T15:00:00.000Z` → sin cambios de seguro.
- **`vtv.pdf`** (3 págs): Cert N° `0436193`, Randon semi-remolque 2016, chasis `9ADHSRA3FGM402390`, titular `CONSTRUCTORA ALMAJO NORTE S.R.L.`, resultado **Apto**. Inspección **`07/12/2026`** (planilla, TSV nativo `07/12/2026`) y vencimiento **`07/12/2027`** (crop nativo de la fila `FECHA DE VENCIMIENTO`, `--psm 7` → `07/12/2027`).
- **`cedula.pdf`** (1 pág, imágenes superpuestas): xref `7` = frente (461×311), xref `11` = dorso. Dominio `AA704LJ`, marca Randon, chasis `9ADHSRA3FGM402390`. El casillero `VENCE` dice literalmente **`10/11/2017`** (verificado carácter por carácter en ASCII de píxeles y por Tesseract). Es una fecha antigua ya vencida → **no se cargó**; se marcó `documentacion.cedula = { noVence: true }` según la regla del usuario.
- Antes de la sesión `documentacion` tenía sólo `{ seguro: { fechaVencimiento: ... } }` y `vtv.fechaVencimiento` era `null`.

### 3.2 `AD957RY` — `vehicles/sYPKsR5GEKf8p9F6Xb0c` (`V055`, Acoplado/semirremolque Randon 2019)
- Chasis: `9ADHSRA3GKM437505`. `chofer: ""`. Titular en papeles: `FALPAT S.R.L.`.
- **`seguro.pdf`** (ya commiteado en `01e9e16`, texto embebido Sancor): Firestore ya tenía `seguro.fechaVencimiento` = `2027-04-07T15:00:00.000Z` (`07/04/2027`), `seguro.compania = "SANCOR"` y `documentacion.seguro` sincronizado → sin cambios de seguro.
- **`vtv.pdf`** (3 págs): Cert N° `0903671` (`V-903671` en planilla), Dominio `AD957RY`, chasis `9ADHSRA3GKM437505`, titular `FALPAT SRL`, resultado **Apto**. Inspección **`28/01/2026`** (TSV limpio `28/01/2026` en la fila `FECHA DE INSPECCION`) y vencimiento **`28/01/2027`** (lecturas repetidas `28/ 01/2027` / `"28/01/2027"` en banda completa, segmentación en caracteres individuales con `--psm 10` + ASCII: `2`, `8`, `/`, `0`, `1`, `/`, `2`, `0`, `2`, `7`, y coherente con 1 año desde `28/01/2026`).
- **`cedula.pdf`** (2 págs, 620×876): pág 0 frente (`DOMINIO AD957RY`, RANDON, chasis `9ADHSRA3GKM437505`); pág 1 dorso estampa **`EXPEDIDA POR EL TITULAR NO TIENE VENCIMIENTO`** → `noVence: true`.
- **`titulo.pdf`** (1 pág): Dominio `AD957RY`, chasis `9ADHSRA3GKM437505`, titular `FALPAT S.R.L.`, N° de Título `005910459`, inscripción `07/10/2019`, `Fecha de vencimiento: ---`. El texto `Numero de cédula: AM B14 ... Fecha de emision: 07/10/2019` es el dato de la cédula original de inscripción (oblea), **no** un vencimiento actual; el Título en sí no vence (su control en la app es presencia del archivo `titulo.pdf`).
- `documentacion` previa ya tenía `dni: { noVence: true, sinChofer: true }`, `registro: { noVence: true, sinChofer: true }` y `seguro` cargado → **se preservaron todos**.

### 3.3 `AH919IQ` — `vehicles/pptCw8TikE4uiKHDwRRa` (`V065`, Scania `303-R420 A6X2` 2025)
- Chasis Firestore `+BSR6X200++T4110262+` ↔ PDF `9BSR6X200T4110262` (coinciden); motor `8497084`. `chofer: ""`. Empresa `Constructora Almajo Norte SRL`. Antes de la sesión tenía `documentacion` **indefinido**, `seguro.fechaVencimiento: null` y `vtv.fechaVencimiento = 2027-08-28T15:00:00.000Z`.
- **`seguro.pdf`** (escaneo sin texto, leído por OCR): Scania R 420 A 6X2 2025, chasis `9BSR6X200T4110262`, motor `8497084`, asegurado `CONSTRUCTORA ALMAJO NORTE S.R.L.`, Póliza Sancor `13859648` Cert `217`, vigencia **`07/10/2026`–`07/04/2027`** (OCR de la fuente llegó a leer la patente `AH9191Q` por la forma del glifo `I`/`1`, pero chasis+motor+póliza son los del camión). → Se cargó `seguro.fechaVencimiento` y `documentacion.seguro.fechaVencimiento` = `07/04/2027`. **`seguro.compania` se dejó en `""`** (estaba vacío y en `AI417ZZ` también está `""`; se evitó adivinarlo sin texto embebido).
- **`vtv.pdf`**: Dominio `AH919IQ`, Scania R420 2025, motor `8497084`, inspección **`28/08/2026`**, vencimiento **`28/08/2027`**, **Apto**. `vtv.fechaVencimiento` ya tenía `2027-08-28T15:00:00.000Z` → se sincronizó también `documentacion.vtv` (`fechaVencimiento` + `noVence: false`).
- **`cedula.pdf`** (imágenes superpuestas; xref `7` frente 1205×1700, xref `11` dorso, xref `13` fondo de seguridad): Dominio `AH919IQ`, chasis `...T4110262`, motor `8497084`, casillero **`VENCE SIN VENCIMIENTO`** → `noVence: true` (confirmado por el usuario).
- **`titulo.pdf`**: Título digital N° cédula `AXW36171`, emisión `28/11/2025`, titular `CONSTRUCTORA ALMAJO NORTE S.R.L.`. Menciona `Fecha de vencimiento: 28/11/2026` junto a la **oblea RTO N° `14445886`** (`VTO 28/11/2026`): **ese `28/11/2026` NO se cargó** como vencimiento de cédula, porque la cédula (`cedula.pdf`) dice `SIN VENCIMIENTO` y el usuario confirmó que no vence. Tampoco se cargó como VTV porque la VTV certificada vence `28/08/2027` (ese campo del título/oblea corresponde a otra oblea/prórroga previa). La presencia de Título queda dada por `titulo.pdf`.

### 3.4 Estado previo y posterior de `AI417ZZ` — `vehicles/VQJadZm7Wd6XWtcKQZz0` (`V059`, Scania S 500 A 6X2 2026)
- Antes de la corrección del usuario, el `seguro.pdf` local de `AI417ZZ` era por error el de `AA704LJ` (de ahí salió la confusión inicial de OCR). El usuario lo corrigió por su cuenta.
- `seguro.pdf` final (742.861 B, 2 págs): `Patente: AI417ZZ`, `Dominio: AI417ZZ`, `SCANIA S 500 A 6X2 SUPER 2026`, chasis `9BSS6X200V4123578`, motor `8509805`, Cert `218`, vigencia `07/10/2026`–`07/04/2027`. Correcto → commiteado tal cual.
- **`vtv.pdf` de `AI417ZZ` NO es una RTO/VTV**: es un **Certificado de Tipificación** (`VERIFICACION LAS FLORES S.A.`, `Camión Tractor 60.0 t`, vigencia hasta **`01-01-2042`**). Se publicó en `PATENTE/AI417ZZ/vtv.pdf` con el nombre que le puso el usuario, pero **no se usó `01/01/2042`** para `vtv.fechaVencimiento`.
- Firestore de `AI417ZZ` quedó **sin tocar**: `vtv.fechaVencimiento = 2027-08-07T03:00:00.000Z` (`07/08/2027`), `seguro.fechaVencimiento = 2027-04-07T15:00:00.000Z` (`07/04/2027`), y `documentacion` conserva `dni: { fechaVencimiento: "13/09/2037" }`, `registro: { fechaVencimiento: "01/04/2027" }` (strings, formato previo) y `seguro`. No se creó `documentacion.vtv` en `AI417ZZ` para no desincronizarlo del mapa `vtv`.

## 4. Escrituras en Firestore (exactas)

Se hicieron con un script inline `node -e` usando Admin SDK (`require('dotenv').config()` + `require('./config/firebase')`, búsqueda por `where('patente', '==', ...)`), leyendo el doc, armando los mapas completos para reemplazar sólo las claves de primer nivel necesarias y llamando `ref.update(...)`. Las fechas son `admin.firestore.Timestamp.fromDate(new Date(Date.UTC(y, m - 1, d, 15, 0, 0)))` → **`15:00:00.000Z`** (= 12:00 ART, exactamente la hora que produce `tsDate()` de `scripts/cargar-vencimientos.js:51-54` en Argentina). Se agregó `updatedAt: new Date()` en los 3 docs tocados.

- **`AA704LJ`** (`KBPwWieiJAbv4I0mxblL`):
  - `vtv` → `{ ...vtvPrevio, fechaVencimiento: 2027-12-07T15:00:00.000Z }`
  - `documentacion` → `{ ...docPrevio, vtv: { fechaVencimiento: ts(07/12/2027), noVence: false }, cedula: { noVence: true } }`
- **`AD957RY`** (`sYPKsR5GEKf8p9F6Xb0c`):
  - `vtv` → `{ ...vtvPrevio, fechaVencimiento: 2027-01-28T15:00:00.000Z }`
  - `documentacion` → `{ ...docPrevio (conserva seguro, dni, registro con sinChofer), vtv: { fechaVencimiento: ts(28/01/2027), noVence: false }, cedula: { noVence: true } }`
- **`AH919IQ`** (`pptCw8TikE4uiKHDwRRa`):
  - `seguro` → `{ ...seguroPrevio, fechaVencimiento: 2027-04-07T15:00:00.000Z }`
  - `vtv` → `{ ...vtvPrevio, fechaVencimiento: 2027-08-28T15:00:00.000Z }` (mismo valor que ya tenía)
  - `documentacion` → `{ seguro: { fechaVencimiento: ts(07/04/2027), noVence: false }, vtv: { fechaVencimiento: ts(28/08/2027), noVence: false }, cedula: { noVence: true } }`

No se usó `npm run cargar:vencimientos` porque lee un Excel completo de `PATENTE/Vtos/` y riesgaba arrastrar filas viejas; la escritura directa con Admin SDK acotada a los 3 documentos fue más segura y auditable. Se releyó cada documento de Firestore después del `update` y los 3 devolvieron exactamente los valores listados arriba.

## 5. Cómo lee esto la app (referencias de código verificadas)

- **Resolución de fecha de vencimiento en reportes e informes:** `fechaDocVenc(v, tipo)` en `routes/admin.js:514` y `lib/informe-vencimientos.js:48` busca en orden:
  1. Campo legacy: `v.vtv.fechaVencimiento` / `v.seguro.fechaVencimiento` (`documentacion.titulo`/`cedula` no tienen legacy).
  2. Campo plano `CAMPOS_TOP` (`routes/admin.js:512`: `vencimientoVTV`, `vencimientoSeguro`, `vencimientoRegistro`, `vencimientoDNI`, `vencimientoTitulo`, `vencimientoCedula`).
  3. `v.documentacion[tipo].fechaVencimiento`.
  Luego `fechaYMD` hace `toISOString().slice(0, 10)`: por eso un Timestamp a las `15:00:00.000Z` devuelve el `YYYY-MM-DD` correcto. Al escribir ambos (`v.vtv`/`v.seguro` **y** `documentacion.<tipo>`) quedan consistentes todas las vistas.
- **Dónde lee cada pantalla:**
  - **Dashboard** (`public/js/dashboard.js:58,155,205,818-820`): VTV desde `v.vtv.fechaVencimiento`, Seguro desde `v.seguro.fechaVencimiento`, Cédula desde `v.documentacion.cedula.fechaVencimiento`. Como las cédulas `noVence` **no** tienen `fechaVencimiento`, `daysUntil()` da `null` y no salen ni vencidas ni próximas.
  - **Listado/modal de vehículos** (`public/js/vehicles.js:709,716`): `v.vtv?.fechaVencimiento || v.vencimientoVTV` y `v.seguro?.fechaVencimiento`.
  - **Ficha del vehículo** (`public/js/vehicle-detail.js:392-393,418`): `vehicleData.vtv?.fechaVencimiento || documentacion.vtv?.fechaVencimiento` (ídem `seguro`); si no hay fecha y `documentacion[key].noVence` es true muestra **`No vence`**.
- **Flag `noVence` en reportes de `/reports`:** `docNoVence(v, tipo)` (`routes/admin.js:528-531`) exige **`doc.noVence === true` Y `!doc.fechaVencimiento`**; de ahí sale `cedulaNoVence` (`routes/admin.js:591,637`) que consume `public/js/reports.js:857`. Por eso `documentacion.cedula` se escribió como `{ noVence: true }` limpio, sin `fechaVencimiento` (para `AA704LJ` y `AD957RY` no había `fechaVencimiento` previa en `cedula`, así que no quedó ninguna clave residual). **Ojo con `scripts/cargar-vencimientos.js:133`:** hace `{ ...docActual, noVence: true }`, así que si alguna vez `docActual` ya tuviera una `fechaVencimiento` guardada, NO la borraría y `docNoVence` daría `false`.
- **Presencia de documentos (qué cuenta como "presente" / "faltante"):**
  - No mira `documentacion` salvo para los flags `sinChofer`. Sale de buscar archivos en `PATENTE/<patente>/` con nombre base del tipo (`titulo`, `cedula`, `seguro`, `vtv`, `registro`, `dni`) y extensión `pdf`/`jpg`/`jpeg`/`png` (`esDeTipo()` en `lib/github-docs.js:87-92` — pasa a minúsculas y admite sufijos numéricos tipo `cedula2.pdf` — y `scanDocumentosReporte`/`scanDocumentosCarpeta` en `routes/admin.js` y `routes/vehicles.js:79-96`).
  - En producción Vercel, `PATENTE/` no está en el deploy (`.vercelignore`); los listados leen el árbol de **GitHub** (`gh.listarPatenteGlobal()` o `gh.listarCarpeta()`). Hay caché en servidor (`TTL_PATENTE_ARBOL` / `TTL_ARBOL_R` ~10 min, más caché del endpoint `reporte-documentos` en `routes/vehicles.js:100`). El static `/documentos` (`server.js:146`) apunta al filesystem local y no es la fuente confiable en Vercel.
- **`sinChofer` no se deduce de `chofer: ""`:** `routes/admin.js:569-573` y `scripts/generar-control-documentacion.js:109,142` sólo miran `v.documentacion.dni.sinChofer === true` y `v.documentacion.registro.sinChofer === true`. Esos flags los pone el módulo Empleados / `desasignarChofer()` (`lib/empleados.js`), no el hecho de tener el texto `chofer` vacío.
- **`vtv.resultado`:** en la UI (`views/vehicles.ejs`) los valores válidos son `"Pendiente"`, `"Aprobado"` y `"Rechazado"` (no `"Apto"` aunque así diga el PDF). No se tocó en esta sesión.

## 6. Verificación posterior a la publicación

- `git push origin main` llevó `main` de `e788513` a **`634fe60`**. El hook pre-commit pasó (`PATENTE: sin cambios pendientes.`). Inmediatamente después del push `HEAD == origin/main == 634fe60c64d3e0dce72a03cde4463d18307db845`.
- Lectura en vivo contra la API de GitHub (`gh.listarPatenteGlobal()` sobre `git/trees/main?recursive=1` + `gh.esDeTipo()`) confirmó en `main` (ya sin caché del servidor):
  - `AA704LJ` → `cedula: cedula.pdf`, `seguro: seguro.pdf`, `vtv: vtv.pdf` (**sin `titulo`**).
  - `AD957RY` → `titulo`, `cedula`, `seguro`, `vtv` los 4 presentes.
  - `AH919IQ` → `titulo`, `cedula`, `seguro`, `vtv` los 4 presentes.
  - `AI417ZZ` → `titulo` (`Titulo.pdf` con T mayúscula: `esDeTipo` la matchea igual, verificado), `cedula`, `seguro`, `vtv` presentes.
  - `NYR481` → `titulo`, `seguro`, `vtv` presentes (sin `cedula`).
- Relectura de Firestore confirmó las fechas y flags de `AA704LJ`, `AD957RY` y `AH919IQ`, y que `AI417ZZ` y `NYR481` conservaron sus fechas correctas.

## 7. Pendientes y cosas que el usuario debe saber

1. **`AD957RY` VTV próxima a vencer:** vence el **`28/01/2027`** (~31 días desde el 28/12/2026), así que empieza a figurar como próxima a vencer en dashboard, reportes e informes (ventana default 90 días).
2. **`AA704LJ` sigue sin `titulo.pdf`** en GitHub → Título le figura faltante en la card Documentación.
3. **`AA704LJ` y `AH919IQ` no tienen chofer (`chofer: ""`) pero tampoco tienen flags `sinChofer`** en `documentacion.dni/registro` → les figuran **faltantes DNI y Registro** (2 por vehículo) en Reportes → Documentación, en `/api/vehicles/documentos/reporte` (badge de faltantes) y en `CONTROL_FALTANTES_*.xlsx`. `AD957RY` y `NYR481` sí tienen `sinChofer: true` y no los cuentan. **Si el usuario quiere que no aparezcan como faltantes mientras no tengan chofer**, hay que escribirles en `documentacion`: `dni: { noVence: true, sinChofer: true }` y `registro: { noVence: true, sinChofer: true }` (es lo que hace `desasignarChofer()` al desasignar un chofer). No se hizo sin pedido explícito.
4. **`AA704LJ` cédula con `10/11/2017` impreso:** quedó como **No vence** por decisión de regla general del usuario. Si más adelante tramita una cédula reexpedida con vencimiento real, reemplazar `PATENTE/AA704LJ/cedula.pdf` y actualizar `documentacion.cedula` (`fechaVencimiento` Timestamp y `noVence` según corresponda).
5. **`AI417ZZ/vtv.pdf` es Tipificación (`01/01/2042`), no RTO:** conviene reemplazarlo por la RTO cuando la tengan, o tener presente que quien abra el slot VTV de la ficha va a ver el certificado de tipificación mientras tanto. Su vencimiento RTO en la app sigue siendo **`07/08/2027`**. En `AI417ZZ` `documentacion.vtv` no existe (sólo `vtv.fechaVencimiento` plano): `fechaDocVenc`, dashboard y ficha lo leen bien por legacy, pero si se edita y guarda desde la ficha/modal se sincronizará solo.
6. **`vtv.resultado` en `"Pendiente"`:** los certificados dicen **Apto** y tienen fecha de inspección (`NYR481` `28/12/2026`, `AA704LJ` `07/12/2026`, `AD957RY` `28/01/2026`, `AH919IQ` `28/08/2026`), pero `vtv.resultado` sigue en `"Pendiente"` y `vtv.fechaRealizacion` en `null` porque el usuario no pidió cambiarlo. Si lo pide: setear `vtv.resultado = "Aprobado"` (no `"Apto"`) y `vtv.fechaRealizacion` (Timestamp 12:00 ART).
7. **`seguro.compania` de `AH919IQ` quedó `""`:** existe `scripts/cargar-compania-seguros.js` (`npm run cargar:companias`) pero es un script masivo; si sólo se quiere completar `AH919IQ`, alcanza con `seguro.compania: "SANCOR"` (y opcional `seguro.tipo` según póliza) una vez confirmado visualmente en el PDF.
8. **Cambios locales del usuario en `PATENTE/AH919KE/BACKUP/` al momento de documentar (posteriores al push `634fe60`):**
   - Estaban sin stagear 3 borrados que **NO hizo la IA**: `seguro_al 04.12.26.pdf`, `seguro_al 08.10.26.pdf` y `seguro_al 21.11.26.pdf` dentro de `PATENTE/AH919KE/BACKUP/`.
   - Se dejaron **intactos en el disco** y **fuera del commit de documentación** (el commit sólo incluyó `AGENTS.md` y los 3 archivos de `documentacion/`).
   - Como `scripts/verificar-patente.js` (`npm run check:patente`) y el hook pre-commit bloquean si queda cualquier modificación sin commitear dentro de `PATENTE/` (`git diff --name-only -- PATENTE`), para este commit de **sólo documentación** se usó explícitamente el escape previsto en `AGENTS.md`: **`FALPAT_ALLOW_PATENTE_PENDIENTE=1 git commit ...`** (avisado al usuario en el chat).
   - **Consecuencia:** hasta que el usuario publique esos 3 borrados (`npm run subir:docs` o `git add` + `commit` + `push`) o los restaure (`git restore -- PATENTE/AH919KE/BACKUP/...`), `npm run check:patente` seguirá mostrando la alerta por esos 3 archivos de `AH919KE/BACKUP/` — es esperado y son de él, no de esta documentación.
9. **Caché de producción:** Vercel tarda ~1–2 min en desplegar tras el push; el listado de documentos de ficha y Reportes lee de GitHub con caché de hasta ~10 minutos, así que si recién pusheado alguna ficha no muestra un PDF nuevo puede deberse a esa caché. No se enviaron mails (`informe:vencimientos` no se corrió).
