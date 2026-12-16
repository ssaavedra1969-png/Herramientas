[[COVER]]
[[INDEX]]
I|1. Propósito y alcance
S|1.1 Objetivo
S|1.2 Alcance
S|1.3 Relación con otros documentos
I|2. Arquitectura del módulo
S|2.1 Componentes
S|2.2 Flujo de datos
S|2.3 Autenticación y sesión
I|3. Seguridad y permisos
S|3.1 Roles y responsables
S|3.2 Matriz de permisos
S|3.3 Consideraciones
I|4. API del módulo
S|4.1 Catálogos
S|4.2 Equipos
S|4.3 Registros
I|5. Modelo de datos
S|5.1 Colecciones
S|5.2 Equipo (equiposInstrumentos)
S|5.3 Registro (eqRegistros)
S|5.4 Auditoría
I|6. Reglas de negocio
S|6.1 Validaciones de equipo
S|6.2 Validaciones de registro
S|6.3 Mantenimiento
S|6.4 Ensayo y tolerancia
S|6.5 No apto y liberación
S|6.6 Periodicidad y próximo control
I|7. Importación FO 07-01
S|7.1 Excel (recomendada)
S|7.2 JSON (alternativa técnica)
S|7.3 Comportamiento e idempotencia
S|7.4 Verificación posterior
I|8. Configuración y despliegue
S|8.1 Variables de entorno
S|8.2 Ejecución local
S|8.3 Despliegue en Vercel
S|8.4 Modo solo lectura
I|9. Pruebas y mantenimiento
S|9.1 Pruebas automatizadas
S|9.2 Troubleshooting
I|10. Control de cambios
S|10.1 Versionado
S|10.2 Registro de cambios
I|Anexo A. Endpoints
I|Anexo B. Campos técnicos del equipo
I|Anexo C. Campos técnicos del registro
I|Anexo D. Ejemplo JSON de importación
I|Anexo E. Checklist de despliegue
[[ENDINDEX]]

> IMPORTANTE: Este manual es técnico. La operación diaria de usuarios está documentada en el Manual de Usuario del módulo Equipos e Instrumentos.

# 1. Propósito y alcance

## 1.1 Objetivo

Este manual describe la arquitectura, configuración, modelo de datos, API, reglas de negocio y operación técnica del módulo **Equipos e Instrumentos** del Sistema de Control de Mantenimiento de Grupo Falpat SRL.

## 1.2 Alcance

Incluye:

- componentes frontend, backend y base de datos;
- autenticación, roles y permisos;
- endpoints HTTP;
- colecciones Firestore y estructura de documentos;
- validaciones, tolerancias, estados y auditoría;
- importación del FO 07-01 por Excel y por JSON;
- despliegue en Vercel y verificación;
- pruebas automatizadas y resolución de problemas.

No incluye la operación paso a paso para usuarios finales; esa guía está en el **Manual de Usuario**.

## 1.3 Relación con otros documentos

| Documento | Uso |
|-----------|-----|
| IT 07-01 Rev. 0 | Documento controlado del Sistema de Gestión. |
| Manual de Usuario — Equipos e Instrumentos | Guía operativa para usuarios. |
| MANUAL-TECNICO-Equipos-e-Instrumentos.md/.pdf/.docx | Fuente y salidas de este manual técnico. |
| FO 07-01 Listado de equipos e instrumentos 2026.xlsx | Planilla fuente para importación. |

# 2. Arquitectura del módulo

## 2.1 Componentes

| Capa | Archivo(s) | Responsabilidad |
|------|------------|-----------------|
| Vista | `views/equipos-instrumentos.ejs` | UI, formularios, importación Excel/JSON, historial y modales. |
| Frontend JS | `public/js/equipos-instrumentos.js` (si aplica) y lógica embebida en vista | Llamadas a API, render, validaciones de interfaz. |
| API | `routes/equipos-instrumentos.js` | Endpoints HTTP, autenticación, permisos y manejo de errores. |
| Negocio | `lib/equipos-instrumentos.js` | Catálogos, validaciones, normalización, importación FO, auditoría y reglas. |
| Auth | `middleware/auth.js` | `verifyToken`, `requireAdmin`, carga de usuario/rol/responsable. |
| DB | `config/firebase.js` | Firebase Admin / Firestore. |
| Tests | `tests/equipos-instrumentos.test.js` | Pruebas automatizadas del módulo. |

## 2.2 Flujo de datos

1. El usuario autenticado abre `/equipos-instrumentos`.
2. La vista carga catálogos, equipos y registros desde `/api/equipos-instrumentos/*`.
3. La ruta valida token y permisos.
4. La lógica de negocio valida, normaliza y persiste en Firestore.
5. Los cambios de equipos y registros generan auditoría.
6. La vista refresca el estado y muestra KPIs, inventario e historial.

## 2.3 Autenticación y sesión

- Todas las rutas API del módulo usan `verifyToken`.
- La identidad se toma de Firebase Auth; el perfil se toma de `users/{uid}`.
- La firma guardada usa `displayName/email`, `responsable` y `role`.
- `getAuthHeaders()` en frontend es asíncrono; la vista debe usar `await getAuthHeaders()` antes de llamar a la API.

# 3. Seguridad y permisos

## 3.1 Roles y responsables

- `role`: Admin o Usuario (según perfil de sistema).
- `responsable`: catálogo del módulo (`Laboratorio`, `Jefe de planta`, `Mantenimiento`, `Responsable del SGC`, `Asesor técnico`, `Administración`).

## 3.2 Matriz de permisos

| Acción | Condición |
|--------|-----------|
| Ver catálogos/equipos/registros | Usuario autenticado |
| Crear/editar equipo | `role === 'Admin'` o responsable en `Laboratorio/Jefe de planta/Asesor técnico` |
| Importar equipos/FO | Solo `Admin` (`requireAdmin`) |
| Crear registro | Usuario autenticado |
| Editar registro | Usuario autenticado (endpoint disponible) |
| Liberar equipo (cerrar No apto) | `role === 'Admin'` o `responsable === 'Laboratorio'` |

## 3.3 Consideraciones

- La UI puede ocultar acciones, pero la autorización efectiva debe mantenerse en servidor.
- La carga de registros no está restringida por responsable en el backend actual; si se requiere, endurecer en `routes/equipos-instrumentos.js`.
- No exponer tokens ni secretos en la vista.

# 4. API del módulo

## 4.1 Catálogos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/equipos-instrumentos/catalogos` | Token | Devuelve catálogos y constantes del módulo. |

## 4.2 Equipos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/equipos-instrumentos/equipos` | Token | Lista equipos. |
| GET | `/api/equipos-instrumentos/equipos/:id` | Token | Obtiene equipo + auditoría. |
| POST | `/api/equipos-instrumentos/equipos` | Token + permiso catálogo | Crea equipo. |
| PUT | `/api/equipos-instrumentos/equipos/:id` | Token + permiso catálogo | Actualiza equipo. |
| POST | `/api/equipos-instrumentos/equipos/import` | Token + Admin | Importa array JSON de equipos. |
| POST | `/api/equipos-instrumentos/equipos/import/fo` | Token + Admin | Importa filas del FO 07-01 (Excel/JSON mapeado). |

## 4.3 Registros

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/equipos-instrumentos/registros` | Token | Lista registros. |
| GET | `/api/equipos-instrumentos/registros/:id` | Token | Obtiene registro + auditoría. |
| POST | `/api/equipos-instrumentos/registros` | Token | Crea mantenimiento o ensayo. |
| PUT | `/api/equipos-instrumentos/registros/:id` | Token | Actualiza registro. |
| POST | `/api/equipos-instrumentos/registros/:id/liberar` | Token + Laboratorio/Admin | Libera un No apto con evidencia. |

# 5. Modelo de datos

## 5.1 Colecciones

| Colección | Contenido |
|-----------|-----------|
| `equiposInstrumentos` | Equipos/instrumentos. |
| `equiposInstrumentos/{id}/auditoria` | Historial de cambios del equipo. |
| `eqRegistros` | Mantenimientos y ensayos. |
| `eqRegistros/{id}/auditoria` | Historial de cambios del registro. |
| `users` | Perfiles, rol y responsable. |

## 5.2 Equipo (equiposInstrumentos)

Campos principales:

- `codigo` (único, normalizado, ej. `MED-01`)
- `nombre`, `planta`, `sector`, `responsable`
- `marcaModelo`, `numeroSerie`, `rango`, `resolucion`
- `tolerancia`, `toleranciaTipo`, `toleranciaUnidad`
- `frecuenciaMeses`
- `estado` (`en uso` / `fuera de servicio`)
- `pruebas` (array: `Peso`, `Presión`)
- `creadoPor`, `creadoEn`, `actualizadoPor`, `actualizadoEn`

## 5.3 Registro (eqRegistros)

Campos comunes: `parte`, `codigo`, `planta`, `sector`, `equipoId`, `equipoNombre`, `fecha`, `periodicidad`, `proximo`, `docs`, `activo`, `resultadoControl`, firma.

Mantenimiento (`parte='mant'`): `tipoMant`, `calibracionExterna`, `laboratorioCalibrador`, `numeroCertificado`, `errorInformado`, `falla`, `causa`, `accionCorrectiva`, `fechaVueltaServicio`.

Ensayo (`parte='prueba'`): `prueba`, `resultado`, `referencia`, `tolerancia`, `toleranciaTipo`, `toleranciaUnidad`, `desviacion`, `estado`, `accionTomada`, `fueraDeServicio`, `impactoEnsayos`, `afectaProducto`, `noConformidad`.

Liberación No apto: `liberadoPor`, `liberadoEn`, `liberacion` (`fecha`, `tipo`, `referencia`, `resultado`, `observaciones`, `docs`), `activo:false`.

## 5.4 Auditoría

Cada cambio guarda entradas en subcolección `auditoria` con:

- `campo`, `antes`, `despues`
- `por` (firma texto)
- `en` (timestamp ISO)

# 6. Reglas de negocio

## 6.1 Validaciones de equipo

- Código obligatorio y único (`MED-01`).
- Planta, sector y estado deben pertenecer al catálogo.
- Tolerancia numérica >= 0.
- Tipo tolerancia: `porcentaje` o `absoluta`.
- Pruebas permitidas solo `Peso` y/o `Presión`.

## 6.2 Validaciones de registro

- El equipo debe existir.
- `parte` debe ser `mant` o `prueba`.
- Fecha válida ISO (`YYYY-MM-DD`).
- Periodicidad en días > 0.
- `proximo` se calcula con `fecha + periodicidad`.

## 6.3 Mantenimiento

- `tipoMant` obligatorio.
- Calibración externa exige laboratorio, certificado, error informado y documento.
- Mantenimiento correctivo exige falla, causa y acción correctiva.

## 6.4 Ensayo y tolerancia

- Prueba debe estar permitida por el equipo.
- Resultado y referencia obligatorios.
- Tolerancia se toma del equipo; puede ser porcentaje o absoluta.
- Desviación:
  - porcentaje: `abs(resultado - referencia) / referencia * 100`
  - absoluta: `abs(resultado - referencia)`
- Estado:
  - `Apto` si desviación <= tolerancia.
  - `No apto` si desviación > tolerancia.

## 6.5 No apto y liberación

- Un ensayo `No apto` puede marcar `fueraDeServicio` y requiere acción/impacto/NC según reglas.
- `recalcularEstadoEquipo` pone el equipo en `fuera de servicio` si existe un No apto activo.
- La liberación (`POST /registros/:id/liberar`) solo la puede hacer Admin o responsable Laboratorio.
- Liberar exige evidencia (fecha, tipo, referencia, resultado, observación/documento) y cierra el registro (`activo:false`).

## 6.6 Periodicidad y próximo control

- `PERIODICIDADES` de referencia: 1, 7, 30, 90, 180, 365 días.
- `frecuenciaMeses` se convierte a días: 1→30, 2→60, 3→90, 6→180, 12→365; otros valores `round(meses*30)`.

# 7. Importación FO 07-01

## 7.1 Excel (recomendada)

Endpoint: `POST /api/equipos-instrumentos/equipos/import/fo` (Admin).

- Acepta filas mapeadas desde la planilla FO 07-01.
- La vista lee Excel con SheetJS y detecta hoja con nombre que contiene "medici".
- Detecta encabezados por `Código` y columna de equipo.
- Normaliza responsable `Laboratorista` → `Laboratorio`.
- Infiere sector/prueba cuando faltan.
- Convierte frecuencia mensual y tolerancia absoluta.

## 7.2 JSON (alternativa técnica)

Endpoint: `POST /api/equipos-instrumentos/equipos/import` (Admin).

Body: array de equipos o `{ equipos: [...] }`.

Campos JSON aceptados:

```json
[
  {
    "codigo": "MED-001",
    "nombre": "Balanza Moretti",
    "planta": "Luján",
    "sector": "Laboratorio",
    "responsable": "Laboratorio",
    "marcaModelo": "Moretti M-30",
    "numeroSerie": "SER-001",
    "rango": "0 a 30 kg",
    "resolucion": "1 g",
    "tolerancia": 0.1,
    "toleranciaTipo": "porcentaje",
    "toleranciaUnidad": "%",
    "frecuenciaMeses": 12,
    "estado": "en uso",
    "pruebas": ["Peso"]
  }
]
```

## 7.3 Comportamiento e idempotencia

- La importación es idempotente por `codigo`: crea si no existe, actualiza si existe.
- Los errores por fila se reportan en la respuesta; las filas previas no se revierten.
- La importación no crea usuarios ni asigna perfiles.

## 7.4 Verificación posterior

- Confirmar cantidad esperada (FO vigente: 18 equipos).
- Verificar `M-001` para MED-01 cuando la planilla trae fecha.
- Revisar auditoría y campos normalizados.

# 8. Configuración y despliegue

## 8.1 Variables de entorno

| Variable | Uso |
|----------|-----|
| `FIREBASE_*` / credenciales Admin SDK | Acceso a Firestore. |
| `DEV_READ_ONLY=true` | Bloquea escrituras (middleware). |
| `EI_LOCAL_TEST=true` | Modo local de pruebas con DB en memoria. |
| `PORT` | Puerto local (default 3000). |

## 8.2 Ejecución local

- `npm run dev`: servidor con watch.
- Antes de tocar código: `git pull origin main`.
- No bajar `DEV_READ_ONLY` contra base real para pruebas manuales.

## 8.3 Despliegue en Vercel

- Proyecto: `sandro1969/falpat-maintenance-control`.
- Alias productivo: `falpat-control-de-vehiculos.vercel.app`.
- El push a `main` debería disparar deploy, pero puede no hacerlo: verificar y usar `npx vercel --prod --yes` si hace falta.
- Verificar por API de Vercel (SHA/archivos) o con sesión autenticada; una respuesta 200 sin sesión puede ser login.

## 8.4 Modo solo lectura

En local, `DEV_READ_ONLY=true` bloquea POST/PUT/PATCH/DELETE en la API. Para probar lógica usar `npm test` con fake DB.

# 9. Pruebas y mantenimiento

## 9.1 Pruebas automatizadas

- `npm run test:equipos`: suite del módulo (61 checks al 10/12/2026).
- `npm test`: suite completa (417 checks al 10/12/2026).

Cobertura relevante:

- validaciones de equipo/registro;
- importación FO (idempotencia, normalización, errores por fila);
- tolerancia absoluta/porcentaje;
- No apto/liberación y permisos;
- render/handlers de UI en vista.

## 9.2 Troubleshooting

| Síntoma | Causa probable | Acción |
|---------|----------------|--------|
| 401 en llamadas API | `getAuthHeaders()` no awaited | Usar `await eiHeaders()`. |
| Botón Importar no lee Excel | Falta CDN de SheetJS | Verificar script XLSX en la vista. |
| Filas rechazadas por responsable | Valor fuera de catálogo | Normalizar valor o ampliar catálogo en `lib`. |
| Cambio no aparece en prod | Deploy automático no disparó | Verificar deploy en Vercel y desplegar manualmente. |
| No se puede escribir en local | `DEV_READ_ONLY=true` | Usar tests con fake DB. |

# 10. Control de cambios

## 10.1 Versionado

- Manual técnico: v1.0 (10/12/2026).
- Mantener alineado con cambios en rutas, modelo y reglas de negocio.

## 10.2 Registro de cambios

| Fecha | Versión | Cambio |
|-------|---------|--------|
| 10/12/2026 | 1.0 | Creación del manual técnico para IT/Admin con arquitectura, API, modelo de datos, reglas, importación y despliegue. |

# Anexo A. Endpoints

Ver sección 4. Resumen:

- `GET /api/equipos-instrumentos/catalogos`
- `GET/POST /api/equipos-instrumentos/equipos`
- `GET/PUT /api/equipos-instrumentos/equipos/:id`
- `POST /api/equipos-instrumentos/equipos/import`
- `POST /api/equipos-instrumentos/equipos/import/fo`
- `GET/POST /api/equipos-instrumentos/registros`
- `GET/PUT /api/equipos-instrumentos/registros/:id`
- `POST /api/equipos-instrumentos/registros/:id/liberar`

# Anexo B. Campos técnicos del equipo

| Campo | Tipo | Nota |
|-------|------|------|
| codigo | string | Único, normalizado. |
| nombre | string | Obligatorio. |
| planta | string | Luján/Campana. |
| sector | string | Laboratorio/Balanza/Planta. |
| responsable | string | Catálogo. |
| marcaModelo | string |  |
| numeroSerie | string |  |
| rango | string |  |
| resolucion | string |  |
| tolerancia | number | >= 0. |
| toleranciaTipo | string | porcentaje/absoluta. |
| toleranciaUnidad | string | %, °C, mm, kg, g, kN. |
| frecuenciaMeses | number | opcional. |
| estado | string | en uso/fuera de servicio. |
| pruebas | string[] | Peso/Presión. |

# Anexo C. Campos técnicos del registro

| Campo | Aplica | Nota |
|-------|--------|------|
| parte | común | mant/prueba. |
| codigo | común | M-xxx / P-xxx. |
| equipoId | común | referencia a equipo. |
| tipoMant | mant | catálogo. |
| calibracionExterna | mant | bool. |
| laboratorioCalibrador/numeroCertificado/errorInformado | mant ext | obligatorios si externa. |
| falla/causa/accionCorrectiva | mant correctivo | obligatorios. |
| prueba | prueba | Peso/Presión. |
| resultado/referencia | prueba | obligatorios. |
| desviacion/estado | prueba | calculados. |
| accionTomada/impactoEnsayos/noConformidad | prueba no apta | según regla. |
| fecha/periodicidad/proximo | común | control de vigencia. |
| docs | común | nombres/refs de respaldo. |
| activo/liberadoPor/liberadoEn/liberacion | común | cierre/liberación. |

# Anexo D. Ejemplo JSON de importación

```json
[
  {
    "codigo": "MED-001",
    "nombre": "Balanza Moretti",
    "planta": "Luján",
    "sector": "Laboratorio",
    "responsable": "Laboratorio",
    "marcaModelo": "Moretti M-30",
    "numeroSerie": "SER-001",
    "rango": "0 a 30 kg",
    "resolucion": "1 g",
    "tolerancia": 0.1,
    "toleranciaTipo": "porcentaje",
    "toleranciaUnidad": "%",
    "frecuenciaMeses": 12,
    "estado": "en uso",
    "pruebas": ["Peso"]
  }
]
```

# Anexo E. Checklist de despliegue

- Pull de `main` y tests en verde.
- Confirmar que no se commitean `PATENTE/` ni `.env`.
- Push a `main` y verificar deploy en Vercel.
- Si no hay auto-deploy, ejecutar `npx vercel --prod --yes`.
- Verificar endpoint con sesión autenticada.
- Importar FO solo con usuario Admin.
- Confirmar conteos en Firestore (`equiposInstrumentos`, `eqRegistros`).
