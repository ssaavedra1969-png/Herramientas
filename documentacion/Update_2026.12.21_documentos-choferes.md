# Update 2026-12-21 — Documentos de choferes: Trigo en AE943EN, corrección de Vivas/Tolosa y Quiroz/Aranda

**Commit publicado:** `aa8cbae` (`Docs: 5 vehículos`) — push a `origin/main`, deploy automático de Vercel. `HEAD == origin/main`. Sin cambios de código ni escrituras en Firestore; los dos stashes quedaron intactos.

## 1. AE943EN: de Torres a Trigo

- La consulta inicial mostraba que `AE943EN` ya tenía como chofer a **Matias Trigo** (`empleadoId: lwBIkhVea1FNWFZA5t3Z`, DNI `18/11/2027`, Registro `25/06/2028`). El perfil de Torres (`Brain Andres Torres`, `YQdKQo0XjHWaIx6ujvsw`) estaba `activo: false`, `patenteActual: null`, con sus PDF en `PATENTE/EMPLEADOS/YQdKQo0XjHWaIx6ujvsw/`.
- **Esos archivos no los movió la IA en esta sesión**: vinieron con el `git pull` inicial desde `origin/main` (commits `66a43c2`, `cc0b5b6`, `592bc51`, `d0c5f3f`). Por eso no se volvió a usar `POST /api/empleados/mover`, que habría traído los PDF de Torres de vuelta al camión.
- El usuario dejó 4 PNG en `PATENTE/AE943EN/` (`Trigo_DNI 01/02` y `Trigo_Registro 01/02`) y los convirtió en `dni.pdf` (304.983 bytes) y `registro.pdf` (257.991 bytes), ambos PDF válidos de 1 página. Los nombres `Trigo_*` no eran reconocidos por `esDeTipo()` (`lib/github-docs.js:66`).
- No hizo falta tocar Firestore: con `documentos.*.ruta = null` y `patenteActual = AE943EN`, `obtenerEmpleado()` calcula la ruta de la patente (`lib/empleados.js:223`) y `obtenerDocumentoEmpleado()` cae a `PATENTE/AE943EN/{tipo}` (`lib/empleados.js:727`).

## 2. Quiroz Julian: tenía los documentos de Aranda

- Los PDF actuales de `PATENTE/EMPLEADOS/efEqcA88tD64xykw6naP/` eran **byte-idénticos** a los de Aranda (`IGkNL2Fyt8ZEma1RMKdh`): mismos SHA256 `7F068FBE…` (dni, 460.354 B) y `B112B9A6…` (registro, 219.863 B).
- Los documentos reales de Quiroz sobrevivieron como `dni_al 30.11.26.pdf` (242.715 B, SHA `3791A1DA…`) y `registro_al 30.11.26.pdf` (155.716 B, SHA `1916D541…`), con copias idénticas `*_al 30.11.26_AE947GR.pdf`. El blob de 242.715 B estaba en `PATENTE/AG719US/dni.pdf` desde el 2026-11-26 (commit `d3c0daa`).
- Secuencia encontrada en git: el 30/11, durante el traslado de Aranda `AG388HP → AG719US`, ese camión quedó con los PDF de Aranda (commits `bdafd3b` / `b0fd849`, mensaje `Docs: migrar dni`, originados en un adjunto de Firestore) y la desasignación posterior archivó en la carpeta de Quiroz **lo que había en la patente**, pisando los suyos (`90e72ce`, `d435a50`). Los reales quedaron solo como backups.
- Arreglo: se respaldaron los archivos incorrectos como `dni_al 21.12.26_ARANDA.pdf` y `registro_al 21.12.26_ARANDA.pdf`, y se restauraron `dni.pdf`/`registro.pdf` desde los backups del 30/11. La carpeta de Aranda no se tocó.

## 3. Vivas Leonel: tenía los documentos de Tolosa

- `PATENTE/AE335KK/dni.pdf` y `registro.pdf` (151.698 y 169.041 B) eran **byte-idénticos** a los de `PATENTE/AH784OY/` (Tolosa Cesar). El OCR con PyMuPDF + Tesseract (`eng`) leyó **TOLOSA CESAR HUGO** y el número `21502322` en ambos.
- Los PDF reales de Vivas están en `PATENTE/AI417ZZ/`: el OCR del DNI da `31532457`, que coincide con su perfil (`MLQa8ReLUPOuJOWRHz81`). Vivas tiene dos vehículos asignados (`AE335KK` y `AI417ZZ`), por eso se **copiaron** (no se movieron) de `AI417ZZ` a `AE335KK`, dejando ambos camiones con el documento correcto.
- El error venía de la carga vieja: los archivos ya existían en los checkpoints de 2026-10-24 y 2026-11-25, no fue causado por el trabajo de esta sesión. Se respaldaron los incorrectos como `dni_al 21.12.26_TOLOSA.pdf` y `registro_al 21.12.26_TOLOSA.pdf`.

## 4. Causa común y lección

- `lib/empleados.js:481-507` (`moverChofer()`) y `documentosDeVehiculo()` mueven/archivan por **tipo + carpeta**, sin validar el DNI o el nombre impreso en el PDF. Si en la carpeta origen hay un archivo ajeno, el traslado o la desasignación lo propaga al nuevo titular. `esDeTipo()` (`lib/github-docs.js:66`) tampoco valida contenido.
- Antes de cualquier traslado/desasignación conviene comparar hashes/OCR del PDF contra el perfil destino; especialmente en perfiles con varios camiones o con adjuntos en Firestore, donde el archivo de la patente puede no coincidir con el chofer del perfil.
- Tras publicar con `npm run subir:docs`, el visor de `/empleados` lee de GitHub (`lib/empleados.js:721`), no del disco local: la web sigue mostrando lo viejo hasta el push y puede tardar hasta ~10 min por la caché del árbol.

## 5. Verificación

- Hashes locales después del arreglo: `AE335KK` = `AI417ZZ` (`A26B0C3B…` / `9DF5AC48…`); Quiroz = sus backups `30.11.26` (`3791A1DA…` / `1916D541…`); Aranda sigue con `7F068FBE…` / `B112B9A6…`.
- GitHub (API `contents`, después del push): `AE335KK` 208.559/178.664 B, Quiroz 242.715/155.716 B, `AE943EN` 304.983/257.991 B.
- `npm run subir:docs` hizo `pull --ff-only` + `git add PATENTE` + commit + push. El commit también incluyó los dos `PATENTE/AE943EN/BACKUP/seguro_al 04.12.26.pdf` y `seguro_al 21.11.26.pdf` borrados que estaban en el árbol desde antes de la sesión, y `PATENTE/Reportes/FALTANTE_DOCS_SIN_CHOFER_2026-12-18.pdf`.
- Quedan afuera del commit los dos archivos `Equipos e Instrumentos/MANUAL-USUARIO-... - copia.*` (no están dentro de `PATENTE/`). No se corrió `npm test`: no hubo cambios de código.

## 6. Pendiente

- Confirmación visual en la web tras el deploy: `/empleados` → Vivas Leonel debe mostrar DNI `31532457`; Quiroz Julian ya no debe mostrar los PDF de Aranda; `AE943EN` debe mostrar los de Trigo.
- Mejora futura sugerida: validar el DNI/legajo dentro del PDF antes de moverlo, para que un archivo mal ubicado no se propague hacia otro chofer.
