# Update 2026-12-21 — Empleados: nombres con apellido primero y tabla ordenable

## Pedido

En `/empleados`, el campo `nombre` debía cargarse como **Apellido y Nombre**. Se recibió el listado completo de 33 perfiles; 9 no estaban en ese orden y se corrigieron:

| Antes | Después |
|---|---|
| Alfredo Coronel | Coronel Alfredo |
| Juan Cruz Dovale | Dovale Juan Cruz |
| Juan Molina | Molina Juan |
| Javier Pequer | Pequer Javier |
| Enzo Schlluzar | Schlluzar Enzo |
| Jose Segovia | Segovia Jose |
| Brain Andres Torres | Torres Brain Andres |
| Matias Trigo | Trigo Matias |
| Leonardo Valentini | Valentini Leonardo |

Se mantuvo **Schlluzar** (sin la `u` del PDF `PATENTE/UPDATES/DNI SCHULLZAR ENZO.pdf`) porque el usuario confirmó expresamente la escritura de su lista.

## Cambio en datos

Nuevo script `scripts/corrigir-nombres-empleados.js` (alias `npm run corregir:nombres-empleados`), con las 9 tuplas `desde → hasta + DNI`, búsqueda por `claveDe(nombre, dni)` y **dry-run por defecto**; `--apply` escribe.

Por cada perfil se usó `actualizarEmpleado()` de `lib/empleados.js`, que actualiza en Firestore:

- `employees/{id}.nombre`
- `nombreNormalizado`
- `clave` (nombre normalizado + DNI)
- `actualizadoEn` / `actualizadoPor = correccion-nombres-2026-12-21`
- los espejos de `vehicles`vía `sincronizarEspejos()` (`empleadoId`, `chofer`, DNI, Registro y vencimientos)

Dry-run: 9/9 encontrados. Espejos detectados: `AG255NT`, `AC264CZ`, `AH136TE`, `AE943EN`, `AH052ZE`. El resto son perfiles inactivos o sin patente.

Verificación real posterior: los 9 perfiles quedaron con el nombre pedido y su `clave` coherente; los 5 vehículos quedaron con `chofer` = nombre nuevo y el mismo `empleadoId`. No se tocó el historial ni los PDF de `PATENTE/`.

## Cambio en la UI

- `public/js/empleados.js`: estado `ordenEmpleadosState`, helpers `fechaOrdenEmpleado()`, `valorOrdenEmpleado()`, `ordenarEmpleados()` y `actualizarIndicadoresOrden()`.
- `renderEmpleados()` ordena la lista filtrada por la columna activa, con `localeCompare(..., 'es', { numeric: true, sensitivity: 'base' })`; las fechas `dd/mm/aaaa` se convierten a `aaaa-mm-dd` para ordenar bien; `Documentos` cuenta los presentes y `Patente(s)` concatena las patentes.
- `views/empleados.ejs`: las 8 cabeceras de datos (Empleado, DNI, Registro, Venc. DNI, Venc. Registro, Patente(s), Documentos, Estado) pasaron a ser `onclick="ordenarEmpleados(...)"` con un `<span data-emp-sort="...">` que muestra `▲`/`▼`. Acciones queda sin ordenar.
- Tests nuevos en `tests/empleados.test.js`: cabeceras ordenables, helpers extraíbles, orden de fechas, orden por nombre y conteo de documentos.

## Verificación

- `npm run corregir:nombres-empleados` (dry-run): 9/9, sin escrituras.
- `npm run corregir:nombres-empleados -- --apply`: 9/9 aplicados.
- `npm run test:empleados`: 78 OK, 0 fallas.
- `npm test`: 484 checks, 0 fallas.
- Consulta de solo lectura a Firestore: nombres, normalizados y claves correctos; 5 espejos en `vehicles` actualizados.
- Sin cambios en `PATENTE/`; el deploy sale del push a `main`.
