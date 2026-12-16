# Carga real — Equipos e Instrumentos

Documento de seguimiento, separado del manual del usuario.
Estado: 10/12/2026 — carga real completada en producción.

## Resultado de la carga

- FO 07-01 importado en producción: **18 equipos** (`MED-01` a `MED-18`).
- **1 registro inicial**: `M-001`, de `MED-01`, fecha `29/01/2026`, próximo control `29/01/2027`, resultado **Apto**, calibración externa.
- La importación lee la planilla **Excel** directamente (`.xlsx` o `.xls`) y es idempotente por código.
- `Laboratorista` se normaliza a `Laboratorio`, para que entren todas las filas del FO.
- Correcciones de visualización del historial: fecha `dd/mm/aaaa`, nombre del equipo, resultado de control y origen interno/externo.

## Qué ya está listo

- Ruta real autenticada: `/equipos-instrumentos`, dentro del shell de la aplicación.
- Colecciones Firestore: `equiposInstrumentos` y `eqRegistros`.
- API: catálogos, equipos, registros, importación FO e importación JSON.
- Campos del FO 07-01: código, nombre, planta, sector, marca/modelo, número de serie, rango, resolución, tolerancia, tipo y unidad de tolerancia, frecuencia, estado y pruebas.
- Reglas de carga:
  - Peso o Presión según el equipo;
  - `Balanza` habilitada para Peso con pesa patrón;
  - `Balanza UTEST` tratada como balanza;
  - `Calibración` única en el catálogo;
  - correctivo con falla, causa, acción y fecha de vuelta a servicio;
  - No apto con evaluación obligatoria, fuera de servicio y etiqueta `NO USAR`.
- Auditoría de altas y modificaciones.
- Firma por usuario y responsable.
- Permisos: Admin o responsables habilitados para catálogo; importación solo Admin.
- Suite `npm run test:equipos`: **61 checks, 0 fallas**.
- `npm test`: **417 checks, 0 fallas**.

## Pendientes menores

1. Revisar el nombre de `MED-17` (contiene “(si hay)”) y corregirlo por **Editar** si Calidad lo aprueba.
2. Cargar los registros de los equipos que no traían fecha en el FO (`MED-02` a `MED-18`); el FO vigente solo trae fecha para `MED-01`.
3. Confirmar usuarios reales con responsable asignado y quién carga cada cosa:
   - quién da de alta los equipos;
   - quién carga calibraciones y mantenimientos;
   - quién carga ensayos;
   - quién firma el análisis de No apto;
   - quién aprueba la no conformidad cuando hay impacto en el producto.
4. Adjuntos PDF: el módulo guarda nombres en el campo `docs`, no los bytes. Definir el repositorio físico y la vinculación para auditoría.

## Cómo se importa (resumen)

1. Entrar a **Equipos e Instrumentos → Inventario → Importar FO 07-01** con un usuario Admin.
2. Seleccionar la planilla `.xlsx` o `.xls` (hoja **Equipos de medición**).
3. Revisar el resultado: creados, actualizados y errores por fila (número de fila, código y motivo).
4. Corregir la planilla y volver a importar si hay errores; los equipos ya creados se actualizan, no se duplican.
5. Verificar **18 equipos** (`MED-01` a `MED-18`) y **1 registro** (`M-001`).

## Historial

- 30/11/2026: implementación y pruebas locales con base falsa, sin escrituras reales.
- 10/12/2026: importación del FO 07-01 en producción, correcciones de importación y visualización, manual del usuario v3.2.

## Verificación

Comandos ejecutados con resultado OK:

```bash
git pull origin main
npm run test:equipos
npm test
```

No usar `?debug=mock` en producción: activa una sesión de demostración.
