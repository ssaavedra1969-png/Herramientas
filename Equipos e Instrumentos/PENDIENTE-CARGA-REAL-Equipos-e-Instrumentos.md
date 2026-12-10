# Pendiente para la carga real — Equipos e Instrumentos

Documento separado del manual del usuario.  
Estado: 30/11/2026.

Este archivo deja constancia de lo que falta para pasar del modo de prueba a la carga real. No forma parte del manual del usuario.

## Qué ya está listo

- Ruta real autenticada: `/equipos-instrumentos`, dentro del shell de la aplicación.
- Colecciones Firestore: `equiposInstrumentos` y `eqRegistros`.
- API: catálogos, equipos, registros e importación.
- Campos del FO 07-01: código, nombre, planta, sector, marca/modelo, número de serie, rango, resolución, tolerancia, estado y pruebas.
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
- Suite `npm run test:equipos`: 37 checks, 0 fallas.
- `npm test`: 333 checks, 0 fallas.

## Qué falta

### 1. Listado real del FO 07-01 de Bryan Altamirano

Es el insumo principal. Sin ese listado no se pueden crear los códigos `MED-xx` reales.

Debe venir con, al menos:

- código `MED-xx`;
- nombre del equipo;
- planta;
- sector;
- marca/modelo;
- número de serie;
- rango;
- resolución;
- tolerancia;
- estado;
- pruebas permitidas.

Si el listado viene en Excel, hay que convertirlo al formato JSON que espera `POST /api/equipos-instrumentos/equipos/import`.

### 2. Usuarios reales con responsable asignado

La firma de cada alta o modificación depende del campo `responsable` del usuario en Firestore.

Hay que revisar `/admin` y completar el responsable de cada persona:

- Laboratorio;
- Jefe de planta;
- Mantenimiento;
- Responsable del SGC;
- Asesor técnico;
- Administración.

Sin ese dato, el sistema no puede distinguir correctamente quién cargó o revisó cada registro.

### 3. Confirmar quién carga cada cosa

Antes de habilitar la carga real, definir formalmente:

- quién da de alta los equipos;
- quién carga calibraciones;
- quién carga mantenimientos correctivos;
- quién carga pruebas;
- quién firma el análisis de No apto;
- quién aprueba la no conformidad cuando hay impacto en el producto.

La UI ya respeta esos roles, pero la operación real necesita las personas asignadas.

### 4. Base real y guardia de escritura

El modo local actual usa una base falsa en memoria con `EI_LOCAL_TEST=true`. Los datos de ejemplo no son datos reales.

Para cargar en Firestore real:

- levantar la aplicación sin `EI_LOCAL_TEST`;
- verificar el valor de `DEV_READ_ONLY` en `.env`;
- si `DEV_READ_ONLY=true`, las escrituras están bloqueadas a propósito;
- no cambiar esa guardia sin confirmación, porque la base local apunta a la misma base que producción.

No se escribió en Firestore real durante esta implementación.

### 5. Adjuntos PDF (observación adicional)

El módulo guarda nombres de archivos en el campo `docs` de cada registro. No guarda los bytes de los PDF en Firestore.

Para una auditoría completa, definir dónde se archivarán físicamente los certificados y cómo se vincularán. Esto no estaba en los puntos amarillos del IT 07-01, pero conviene resolverlo antes de usar el historial como evidencia formal.

## Pasos sugeridos para la carga real

1. Recibir el FO 07-01 de Bryan.
2. Convertirlo al JSON de importación.
3. Ingresar a `/admin` y asignar el responsable real a cada usuario.
4. Verificar que el usuario que importa tenga rol Admin.
5. Entrar a **Equipos e Instrumentos → Inventario → Importar FO 07-01**.
6. Revisar que no haya códigos duplicados.
7. Verificar planta, sector, rango, resolución y tolerancia de cada equipo.
8. Cargar los mantenimientos y pruebas iniciales que Correspondan.
9. Revisar el historial y la auditoría de los primeros registros.
10. Dar por cerrada la carga solo después de la verificación en pantalla.

## Qué no se hizo

- No se modificó `Equipos e Instrumentos/Manual del Usuario.pdf`.
- No se modificó `IT 07-01 Manual de usuario - Equipos e instrumentos (Rev 0).docx`.
- No se tocó el stash antiguo.
- No se escribió en Firestore real.
- No se commiteó ni se hizo push.

## Verificación de la implementación

Comandos ya ejecutados con resultado OK:

```bash
git pull origin main
npm run test:equipos
npm test
```

Servidor local usado para prueba:

```bash
npm run dev:ei
```

URL de prueba: `http://localhost:3000/equipos-instrumentos?debug=mock`.

No usar `?debug=mock` en producción: activa una sesión de demostración.
