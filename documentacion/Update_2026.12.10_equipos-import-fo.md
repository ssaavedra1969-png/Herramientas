# Update 2026-12-10 — Equipos e Instrumentos: importación FO 07-01 y carga real

**Fecha:** 2026-12-10  
**Rama:** `main`  
**Estado:** cambios de código y documentación listos; deploy manual en Vercel verificado.  
**Pruebas:** `npm run test:equipos` = **61 checks, 0 fallas**; `npm test` = **417 checks, 0 fallas**.  
**Producción:** `equiposInstrumentos = 18` (`MED-01` a `MED-18`); `eqRegistros = 1` (`M-001`).  
**Manual:** `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.md/.pdf/.docx` actualizado a **v3.2**.

## 1. Objetivo

Dejar operativa la importación del FO 07-01 en producción y corregir los defectos que impedían cargar y visualizar correctamente los equipos y registros.

## 2. Causas encontradas

La importación no funcionaba por tres motivos acumulados:

1. **Faltaba la librería XLSX** en `views/equipos-instrumentos.ejs`. El botón abría el archivo, pero no podía leer Excel.
2. **`eiHeaders()` usaba `getAuthHeaders()` de forma sincrónica**, pero `getAuthHeaders()` es `async`. Todas las llamadas a `/api/equipos-instrumentos` salían sin `Authorization` y el servidor respondía `401`. El error solo se veía en un toast.
3. **`Laboratorista` no era un responsable válido** del catálogo. Las filas `MED-01` a `MED-06` y `MED-18` se rechazaban; por eso la primera importación cargó 11 de 18.

## 3. Cambios de código

- `views/equipos-instrumentos.ejs`:
  - se agregó el script de XLSX por CDN;
  - `eiHeaders()` pasó a `async` y `eiApi()` usa `headers: await eiHeaders()`;
  - la importación lee `.xlsx`, `.xls` y `.json`; usa la hoja cuyo nombre contiene “medici” y detecta la fila de encabezados por `Código` + `Equipo`;
  - el resultado de importación muestra errores por fila (fila, código y motivo).
- `lib/equipos-instrumentos.js`:
  - `mapearFilaFO()` normaliza `Laboratorista` a `Laboratorio`;
  - se mantienen la inferencia de sector y prueba, la conversión de frecuencia en meses a días y la tolerancia absoluta (`± 0,5 °C`).
- Correcciones de visualización del historial:
  - `fmtFecha()` formatea `AAAA-MM-DD` sin corrimiento por zona horaria;
  - `hoyISO()` usa fecha local;
  - la columna `Equipo` usa `equipoNombre` guardado en el registro;
  - los mantenimientos muestran `resultadoControl`;
  - el origen muestra `externo` cuando `calibracionExterna` es verdadero;
  - el próximo control usa el valor guardado y el estado/filtro usan `resultadoControl`.

Commits de referencia: `cc05a74`, `f12db36`, `710f0d3`, `8e84403`.

## 4. Deploy

El `git push` llegó a GitHub, pero el deploy automático de Vercel no se disparó. Se desplegó manualmente con `npx vercel --prod --yes` y se verificó el contenido desplegado contra la API de Vercel (SHA y archivos). El proyecto es `sandro1969/falpat-maintenance-control`; los alias incluyen `falpat-control-de-vehiculos.vercel.app`.

> IMPORTANTE: si un cambio no aparece en producción, no asumir que el push alcanza. Verificar el deploy y, si hace falta, ejecutar el deploy manual. Las respuestas sin sesión devuelven la pantalla de login, así que no sirven para verificar marcadores del código.

## 5. Carga real

- Se importó el FO 07-01 completo en producción.
- Resultado: **18 equipos** (`MED-01` a `MED-18`) y **1 registro inicial** (`M-001`).
- `M-001` corresponde a `MED-01`: fecha `29/01/2026`, próximo control `29/01/2027`, periodicidad `365`, resultado **Apto**, calibración externa, documentos `Certificado 869-393/869-392`.
- El FO solo trae fecha para `MED-01`; por eso los demás equipos no generan registro inicial.
- La importación es idempotente por código: se puede repetir la planilla para corregir datos sin duplicar equipos.

## 6. Manual actualizado (v3.2)

- Se corrigió la codificación del `.md` (contenido con doble codificación UTF-8 que mostraba `Ã³`, `â€œ`, etc.).
- Se actualizó la importación del FO 07-01: ahora se explica la carga directa de Excel, la detección de hoja/encabezados, la normalización de `Laboratorista`, la frecuencia y la tolerancia absoluta.
- Se actualizaron las secciones de verificación, solución de problemas, FAQ, Anexo B, Anexo D, control de versiones y registro de cambios.
- Se espera **18 equipos** y **1 registro** (`M-001`) para el FO vigente.
- Las listas numeradas se generan como `1 - texto`, con el número en **negrita** y al mismo tamaño que el cuerpo, tanto en PDF como en DOCX (con sangría francesa para que el texto quede alineado).
- Se regeneraron `.pdf` (36 páginas en esa sesión; luego regenerado a **35 páginas** el 2026-12-11 con estilo corporativo, ver `Update_2026.12.11_manuales-brand.md`) y `.docx` con la versión **v3.2**.
- El manual original `Equipos e Instrumentos/Manual del Usuario.pdf` **no se modificó**.

## 7. Pendientes

1. Revisar el nombre de `MED-17` (contiene “(si hay)”) y corregirlo por **Editar** si Calidad lo aprueba.
2. Cargar los registros de `MED-02` a `MED-18` cuando se realicen sus controles; el FO no traía fechas.
3. Confirmar usuarios reales con responsable asignado y quién carga cada tipo de registro.
4. Definir el repositorio físico de los PDF; el módulo guarda solo los nombres en `docs`.

## 8. Precauciones

- No aplicar el `stash@{0}` antiguo.
- No commitear los cambios ajenos en `PATENTE/AG388HP/` (PDFs borrados y nuevos sin seguimiento).
- No ejecutar `npm run cargar:vencimientos` sin `--archivo`: revierte fechas con el Excel viejo.
