# Update 2026-12-03 — Manual de Usuario de Equipos e Instrumentos v3.0

> **Actualización 2026-12-10:** la importación del FO 07-01 pasó a leer Excel directamente y se cargó el FO real en producción (18 equipos, 1 registro). Ver `documentacion/Update_2026.12.10_equipos-import-fo.md` y el manual v3.2.

**Fecha:** 2026-12-03  
**Rama:** `main`  
**Estado:** cambios locales, sin commit ni push.  
**Pruebas de aplicación:** `npm test` = **390 checks, 0 fallas**; `npm run test:equipos` = **37 OK**.  
**Escrituras en Firestore:** ninguna.  
**Manual original:** `Equipos e Instrumentos/Manual del Usuario.pdf` **no se modificó**.

## 1. Objetivo

Rehacer desde cero el manual de usuario del módulo **Equipos e Instrumentos** con calidad profesional, reemplazando el manual v2.0 (13 páginas) por una versión v3.0 que:

- refleje el comportamiento real del módulo implementado;
- explique inventario, mantenimiento, calibración, ensayos, No apto y auditoría;
- incluya permisos reales, validaciones, mensajes y criterios de auditoría;
- sirva como documentación de capacitación y consulta operativa;
- mantenga intacto el manual original aportado por el gerente.

## 2. Verificación funcional previa

Antes de redactar se revisaron las fuentes reales:

- `views/equipos-instrumentos.ejs`
- `lib/equipos-instrumentos.js`
- `routes/equipos-instrumentos.js`
- `tests/equipos-instrumentos.test.js`
- `server.js`
- `views/admin.ejs`, `public/js/admin.js`
- documentación existente en `documentacion/` y `Equipos e Instrumentos/PENDIENTE-CARGA-REAL-Equipos-e-Instrumentos.md`

También se verificó producción en solo lectura:

- Aplicación: `https://falpat-control-de-vehiculos.vercel.app/equipos-instrumentos/`
- API de catálogo sin sesión: `HTTP 401` (protegida).
- Firestore: `equiposInstrumentos = 0`, `eqRegistros = 0`.
- Usuarios: **8** creados, todos con `responsable = SIN ASIGNAR`.
- El módulo pasó **37 pruebas automáticas propias** y **390 en total**.

## 3. Correcciones de precisión incorporadas

El manual anterior tenía afirmaciones que no coincidían exactamente con la implementación. Se corrigieron:

- El acceso al tema visual está en un **botón flotante**, no en la topbar.
- No existe un “semáforo de colores” formal; se describe el estado real.
- Los documentos de respaldo y la periodicidad **sí son obligatorios** en mantenimiento y ensayo.
- Marca, número de serie, rango y resolución **no bloquean** el guardado del equipo.
- El historial **no permite editar** registros; las correcciones se coordinan con Administración y quedan auditadas.
- `Calibración` aparece **una sola vez** en el filtro.
- **Humedad, Probetas y Cocina** quedan fuera del módulo real; solo se explican como alcance excluido.
- **Balanza UTEST** está configurada como balanza de **Peso**; queda pendiente confirmar con Bryan si en realidad es una prensa.
- Permisos reales:
  - alta/edición: `Admin` o responsables `Laboratorio`, `Jefe de planta`, `Asesor técnico`;
  - importación: solo `Admin`;
  - carga de registros: cualquier usuario autenticado;
  - la UI puede mostrar botones que el backend rechaza si el rol no corresponde.
- Importación FO 07-01:
  - no sube Excel;
  - se pega un arreglo JSON;
  - claves exactas: `codigo`, `nombre`, `planta`, `sector`, `marcaModelo`, `numeroSerie`, `rango`, `resolucion`, `tolerancia`, `estado`, `pruebas`;
  - acepta importación parcial.
- Validaciones:
  - documentos obligatorios en mantenimiento y ensayo;
  - periodicidad obligatoria dentro de `[1, 7, 30, 90, 180, 365]`;
  - tolerancia por equipo;
  - referencia distinta de cero;
  - acción tomada exacta según opciones;
  - un No apto deja el equipo fuera de servicio y un nuevo Apto no lo rehabilita mientras el No apto siga activo.

## 4. Nuevo manual v3.0

Archivo fuente:

- `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.md`

Características:

- **30 páginas** en PDF.
- Portada con datos del documento.
- Índice automático con secciones y anexos.
- Secciones 1 a 13 + Anexos A a F.
- **2 figuras nuevas**:
  - flujo operativo del módulo;
  - criterio Apto / No apto.
- Tablas de campos, permisos, validaciones y checklist.
- Notas de advertencia/información.
- Bloque JSON de ejemplo para la importación FO 07-01.
- Encabezado y pie con versión, fecha y numeración.
- Marcadores internos del Markdown:
  - `[[COVER]]`
  - `[[INDEX]]`
  - `[[ENDINDEX]]`
  - `[[PAGEBREAK]]`
  - `[[FIG:flujo]]`
  - `[[FIG:apto]]`

Contenido principal:

1. Propósito, alcance y uso del manual.
2. Acceso y navegación.
3. Flujo general del módulo.
4. Inventario de equipos.
5. Mantenimiento de Instrumentos.
6. Pruebas y ensayos.
7. Reglas por equipo y sector.
8. Documentación, auditoría y trazabilidad.
9. Administración y puesta en marcha.
10. Solución de problemas y mensajes.
11. Buenas prácticas y control periódico.
12. Glosario.
13. Control documental y registro de versiones.
- Anexo A: matriz de campos del inventario.
- Anexo B: ejemplo de importación JSON.
- Anexo C: matriz de permisos.
- Anexo D: checklist de verificación.
- Anexo E: estructura de datos de referencia.
- Anexo F: registro de cambios.

## 5. Generador PDF/DOCX

El manual se regenera con un script local que **no forma parte del deploy**:

- `C:\Users\EFECTI~1\AppData\Local\Temp\opencode\manual_ei_v3\generar_manual_v3.py`
- Figuras: `C:\Users\EFECTI~1\AppData\Local\Temp\opencode\manual_ei_v3\generar_figuras.py`
- Salidas:
  - `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.pdf`
  - `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.docx`
- Respaldo previo de las salidas v2.0:
  - `C:\Users\EFECTI~1\AppData\Local\Temp\opencode\manual_ei_v3\backup_v2`

Dependencias usadas:

- Python 3.11.9
- PyMuPDF 1.27.2.3
- Pillow 12.3.0
- ReportLab 4.0.4
- python-docx 1.2.0
- Fuentes de Windows: Calibri, Calibri Bold/Italic, Consolas
- Logo: `public/images/fp3d.png`, con fallback a `Equipos e Instrumentos/fp3d.png`

Comando de generación:

```powershell
$env:PYTHONIOENCODING='utf-8'
python "C:\Users\EFECTI~1\AppData\Local\Temp\opencode\manual_ei_v3\generar_manual_v3.py"
```

El generador:

- crea respaldo de PDF/DOCX v2.0 antes de sobrescribir;
- registra fuentes Calibri/Consolas en ReportLab;
- genera portada, índice, encabezado/pie y numeración;
- arma tablas, notas y bloques de código;
- inserta las 2 figuras;
- genera DOCX con campos `PAGE`/`NUMPAGES` y TOC actualizable con F9;
- completa por postproceso el número de página de la última entrada del índice (`Anexo F`), por una limitación de ReportLab con la última fila del TOC.

## 6. Verificación de las salidas

PDF:

- **30 páginas**
- **0 páginas vacías**
- **32 imágenes** (logo de encabezado + portada + 2 figuras)
- **0 textos faltantes** de la lista de control
- **0 residuos Markdown** (`[[...]]`, `**`, etc.)
- Índice con entradas y números de página; última entrada completada a página 30.

DOCX:

- **435 párrafos**
- **76 tablas**
- **3 imágenes** (logo de portada + 2 figuras)
- **0 textos faltantes**
- `updateFields = True` para actualizar campos al abrir
- Encabezado/pie con versión, fecha y `Página X de Y`

Validación de sintaxis del generador:

```powershell
python -m py_compile "C:\Users\EFECTI~1\AppData\Local\Temp\opencode\manual_ei_v3\generar_manual_v3.py"
```

## 7. Mensaje de WhatsApp preparado

Se dejó listo el siguiente mensaje para Enrique, actualizado a manual v3.0 y con la URL de la aplicación:

---

Hola Enrique, buen día…

Revisé punto por punto los ajustes de Equipos e Instrumentos. La versión con base de datos y usuarios ya está desplegada en producción; el módulo pasó 37 pruebas automáticas propias (390 en total, 0 fallas). Detalle:

1. Inventario: el alta/edición ya guarda código FO 07-01, N° de serie, marca/modelo, rango, resolución, tolerancia y estado (en uso / fuera de servicio), y la importación masiva contempla dosificadoras de Luján y Campana, termómetros, conos y tamices. Falta recibir el FO 07-01 real de Bryan: la base de producción hoy tiene 0 equipos y 0 registros.

2. Mantenimiento correctivo: implementado con falla, causa, qué se hizo y fecha de vuelta a servicio. En correctivo, esos campos son obligatorios.

3. Usuario por responsable: en Admin se puede asignar el responsable a cada usuario (Laboratorio, Jefe de planta, Mantenimiento, Responsable del SGC, Asesor técnico, Administración). Cada alta/edición queda firmada con usuario + responsable, y la auditoría guarda qué cambió, quién y cuándo. Hoy hay 8 usuarios creados, pero todos figuran “Sin asignar”: falta completar ese dato antes de la carga real.

4. No apto: el sistema calcula la desviación; si supera la tolerancia exige acción tomada y evaluación de impacto en los ensayos, y si afecta producto pide N° de no conformidad (PG 06). Además marca el equipo “fuera de servicio” y muestra “NO USAR” hasta que vuelva a Apto.

5. Sector Balanza: quedó habilitado el flujo de Pruebas de Peso con referencia/patrón. La báscula de planta se carga con prueba Peso y queda operativa.

6. Humedad y Probetas: retiradas del módulo real; solo quedan Peso y Presión. El Manual de Usuario v3.0 refleja ese alcance.

7. Detalles: “Calibración” ya aparece una sola vez en el filtro. Sobre “Balanza UTEST”: hoy está configurada como balanza (Peso); si Bryan confirma que es una prensa, la pasamos a Presión antes de la carga.

8. Manual: no modifiqué tu manual original; se mantiene como guía de pantallas. Actualicé y regeneré el Manual de Usuario a v3.0, que reemplaza al v2.0 e incorpora el alcance real del módulo, permisos, validaciones, flujo No apto, criterios de auditoría y el IT 07-01 Rev. 0. Queda acordado que cada vez que modifiquemos el módulo te paso un resumen de cambios para que actualices el instructivo.

Observación: queda un archivo de demo histórico que todavía muestra Humedad/Probetas, pero no está enlazado en el menú; la sección real no las muestra. Si querés, lo retiramos para que no quede accesible.

Para avanzar con la carga real necesitamos: (a) el FO 07-01 completo de Bryan, (b) asignar el responsable a cada usuario en Admin, y (c) definir quién carga y firma cada tipo de registro. Con eso cargamos el inventario y hacemos la primera prueba de punta a punta.

Podés ver la aplicación acá:
https://falpat-control-de-vehiculos.vercel.app/equipos-instrumentos/

También te adjunto el Manual de Usuario actualizado v3.0, para que lo revises y lo incorpores como documentación de referencia del módulo.

Por último, como parte de la puesta en marcha, me parece conveniente descargar e confirmar acceso a la norma vigente aplicable para consulta y auditoría (no requiere impresión para certificación; licencia individual).

---

## 8. Archivos modificados o creados

Manual:

- `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.md`
- `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.pdf`
- `Equipos e Instrumentos/MANUAL-USUARIO-Equipos-e-Instrumentos.docx`

Documentación:

- `documentacion/Update_2026.12.03_manual-equipos-v3.md` (este archivo)
- `documentacion/README.md`
- `documentacion/CHANGELOG.md`
- `AGENTS.md`

No se modificó código de la aplicación, ni Firestore, ni `PATENTE/`.

## 9. Estado final y pendientes

- `stash@{0}` viejo: **intacto, no aplicar**.
- Manual original `Equipos e Instrumentos/Manual del Usuario.pdf`: **sin cambios**.
- No se hizo commit ni push; los cambios quedaron locales.
- No se ejecutó ninguna escritura en Firestore.
- El generador y las figuras quedaron en el directorio temporal de trabajo; si se limpia `%TEMP%`, hay que regenerarlos o conservar una copia antes.
- Pendiente operativo: enviar el mensaje de WhatsApp, adjuntar el manual v3.0 y recibir el FO 07-01 real de Bryan para iniciar la carga.
