[[COVER]]

[[INDEX]]
I|1. Propósito, alcance y uso del manual
S|1.1 Objetivo
S|1.2 Alcance
S|1.3 Documento de referencia y vigencia
S|1.4 Convenciones de lectura
S|1.5 Perfiles, roles y permisos
S|1.6 Requisitos previos
I|2. Acceso y navegación
S|2.1 Ingreso al módulo
S|2.2 Estructura de la pantalla
S|2.3 Barra superior y menú lateral
S|2.4 Indicadores KPI
S|2.5 Catálogos y valores maestros
S|2.6 Tema visual
I|3. Flujo general del módulo
S|3.1 Las tres pestañas de trabajo
S|3.2 Inventario de equipos
S|3.3 Mantenimiento de Instrumentos
S|3.4 Pruebas / Ensayos
S|3.5 Historial de registros
S|3.6 Búsqueda y filtros
I|4. Inventario de equipos
S|4.1 Consulta del inventario
S|4.2 Alta de equipo
S|4.3 Edición de equipo
S|4.4 Reglas de identificación y códigos
S|4.5 Pruebas permitidas por equipo
S|4.6 Importación del FO 07-01
S|4.7 Verificación posterior a la importación
I|5. Mantenimiento de Instrumentos
S|5.1 Cuándo usar este formulario
S|5.2 Carga paso a paso
S|5.3 Campos y obligatoriedad
S|5.4 Mantenimiento correctivo
S|5.5 Calibración externa
S|5.6 Periodicidad y próximo control
I|6. Pruebas y ensayos
S|6.1 Alcance de Peso y Presión
S|6.2 Carga paso a paso
S|6.3 Campos y obligatoriedad
S|6.4 Cálculo de la desviación
S|6.5 Criterio Apto / No apto
S|6.6 Acción tomada y evaluación de ensayos
S|6.7 No apto, NO USAR y vuelta a servicio
S|6.8 Ejemplos de cálculo
I|7. Reglas por equipo y sector
S|7.1 Balanzas y básculas
S|7.2 Balanza UTEST
S|7.3 Prensas
S|7.4 Sector Balanza/Planta
S|7.5 Sector Laboratorio
S|7.6 Humedad, probetas y cocina
S|7.7 Calibración
I|8. Documentación, auditoría y trazabilidad
S|8.1 Documentos de respaldo
S|8.2 Firma del usuario y responsable
S|8.3 Auditoría
S|8.4 Historial de registros
S|8.5 Conservación y retención
I|9. Administración y puesta en marcha
S|9.1 Asignar rol y responsable
S|9.2 Carga inicial del FO 07-01
S|9.3 Verificación de datos
S|9.4 Checklist de puesta en marcha
I|10. Solución de problemas y mensajes
S|10.1 Validaciones frecuentes
S|10.2 Permisos
S|10.3 Problemas de guardado
S|10.4 Preguntas frecuentes
I|11. Buenas prácticas y control periódico
S|11.1 Rutina recomendada
S|11.2 Buenas prácticas operativas
S|11.3 Indicadores para supervisión
I|12. Glosario
I|13. Control documental y registro de versiones
I|Anexo A. Campos del inventario
I|Anexo C. Matriz de permisos
I|Anexo D. Checklist de verificación
I|Anexo E. Referencia técnica
I|Anexo F. Registro de cambios
[[ENDINDEX]]

> IMPORTANTE: Este manual es una guía operativa de apoyo para el uso del módulo. El documento controlado del Sistema de Gestión es **IT 07-01 Rev. 0 — Equipos e instrumentos**. Ante cualquier diferencia, prevalece el instructivo aprobado y las decisiones del responsable de Calidad.

[[PAGEBREAK]]

# 1. Propósito, alcance y uso del manual

## 1.1 Objetivo

El módulo **Equipos e Instrumentos** centraliza el inventario, los mantenimientos, las calibraciones y los ensayos de los equipos utilizados en las plantas de **GRUPO FALPAT SRL**. Su finalidad es asegurar que cada equipo esté identificado, que su estado sea visible y que cada control quede firmado, documentado y auditado.

Este manual explica cómo usar el módulo en la operación diaria: desde el alta de un equipo hasta la carga de un ensayo, la evaluación de su resultado y la consulta del historial.

## 1.2 Alcance

El módulo cubre los siguientes procesos:

- **Inventario:** alta, edición, consulta e importación de equipos identificados con el código `MED-01` del FO 07-01.
- **Mantenimiento de Instrumentos:** calibraciones, mantenimientos preventivos, mantenimientos correctivos y chequeos de sensores.
- **Pruebas / Ensayos:** ensayos de **Peso** y **Presión**, con cálculo de desviación y evaluación **Apto / No apto** según la tolerancia del equipo.
- **Trazabilidad:** firma del usuario, firma del responsable, historial de registros y auditoría de cambios.

Quedan fuera de este módulo:

- el registro de **humedad** de áridos y mezclas;
- el registro de **probetas** de hormigón;
- la **cocina** o cualquier otro ensayo que no sea Peso o Presión;
- el almacenamiento físico de los certificados y documentos de respaldo.

> INFO: La humedad se registra en el laboratorio para corregir el agua de la mezcla y las probetas se registran en el laboratorio. Este módulo no reemplaza esos registros.

## 1.3 Documento de referencia y vigencia

| Campo | Valor |
|-------|-------|
| Empresa | GRUPO FALPAT SRL |
| Módulo | Equipos e Instrumentos |
| Versión del manual | 3.2 |
| Fecha de emisión | 10/12/2026 |
| Documento de referencia | IT 07-01 Rev. 0 — Equipos e instrumentos |
| Formulario de inventario | FO 07-01 — Listado de equipos e instrumentos |
| Clasificación | Uso interno / Capacitación |
| Estado | Vigente para operación y capacitación |

> IMPORTANTE: Si el instructivo IT 07-01 Rev. 0 o el FO 07-01 cambian, este manual debe revisarse. No modificar códigos, tolerancias ni criterios sin la aprobación del responsable de Calidad.

## 1.4 Convenciones de lectura

| Convención | Significado |
|------------|-------------|
| `MED-01` | Código de equipo del FO 07-01. Es único en el inventario. |
| `M-xxx` | Código automático de un mantenimiento. |
| `P-xxx` | Código automático de una prueba o ensayo. |
| **Obligatorio** | El sistema no permite guardar si el campo está vacío o es inválido. |
| **Completar** | No bloquea el guardado, pero es necesario para identificar el equipo según el FO 07-01. |
| **Apto** | El resultado está dentro de la tolerancia admitida. |
| **No apto** | El resultado está fuera de tolerancia. El equipo queda fuera de servicio. |
| **NO USAR** | Etiqueta visible en el historial cuando un ensayo No apto deja el equipo fuera de servicio. |
| **Registro** | Mantenimiento o ensayo cargado en el módulo. |
| **Auditoría** | Detalle de quién cambió un dato, qué valor había antes y qué valor quedó. |

## 1.5 Perfiles, roles y permisos

En el sistema conviven dos conceptos distintos:

- **Rol de usuario:** `Admin` o `Usuario`. Se administra desde **Usuarios** (`/admin`).
- **Responsable:** perfil funcional del usuario. Se asigna en **Usuarios** y se usa en la firma y en los permisos del catálogo de equipos.

| Perfil / responsable | Puede consultar | Alta / edición de equipos | Importar FO 07-01 | Cargar mantenimientos o ensayos |
|----------------------|-----------------|---------------------------|-------------------|---------------------------------|
| Admin | Sí | Sí | Sí | Sí |
| Laboratorio | Sí | Sí | No | Sí |
| Jefe de planta | Sí | Sí | No | Sí |
| Asesor técnico | Sí | Sí | No | Sí |
| Mantenimiento | Sí | No | No | Sí |
| Responsable del SGC | Sí | No | No | Sí |
| Administración | Sí | No | No | Sí |
| Usuario sin responsable | Sí | No | No | Sí, con firma incompleta |

> IMPORTANTE: La pantalla puede mostrar botones de edición o importación a usuarios sin permiso. El servidor valida el permiso y rechaza la operación con un error. Si aparece un error de permisos, solicitar la asignación del responsable a la Administración.

> INFO: El campo **responsable** no es un rol de Firebase. Es un dato del perfil del usuario que se usa para firmar y para habilitar el alta y la edición de equipos.

## 1.6 Requisitos previos

Antes de operar el módulo en producción, verificar:

1. Que cada usuario tenga su cuenta personal y su **responsable** asignado en **Usuarios**.
2. Que exista al menos un usuario **Admin** para la administración del sistema.
3. Que se haya recibido el **FO 07-01 vigente** con los códigos `MED-01` aprobados.
4. Que las **tolerancias** de cada equipo estén definidas y aprobadas por Calidad.
5. Que se haya definido la carpeta o repositorio donde se archivan los certificados, informes y evidencias.
6. Que esté confirmada la clasificación de los equipos que generan dudas, en particular **Balanza UTEST**.
7. Que los usuarios hayan recibido la capacitación de este manual y del flujo de **No apto**.

> INFO: Para capacitación o prueba funcional se puede usar el entorno local con `npm run dev:ei`. Ese entorno trabaja con una base falsa en memoria y usuarios de prueba; no debe usarse para carga real.

# 2. Acceso y navegación

## 2.1 Ingreso al módulo

1. Abrir el sistema en el navegador.
2. Iniciar sesión con la cuenta personal asignada por la Administración.
3. En el menú lateral, entrar por **Utilidades → Equipos e Instrumentos**.
4. Verificar que la barra superior muestre el contexto **Equipos e Instrumentos**.

La ruta directa es `/equipos-instrumentos`. Si la sesión no está iniciada, el sistema redirige a `/login`.

> IMPORTANTE: Cada persona debe usar su propio usuario. La firma de los registros y la auditoría dependen de la sesión activa. No compartir credenciales.

## 2.2 Estructura de la pantalla

La pantalla principal se organiza de arriba hacia abajo:

1. **Encabezado del módulo:** título, subtítulo y aviso de que los datos están en Firestore.
2. **Indicadores KPI:** cuatro tarjetas con el resumen del inventario y de los registros.
3. **Pestañas de trabajo:** Inventario, Mantenimiento y Pruebas / Ensayos.
4. **Panel de la pestaña activa:** tabla de inventario o formulario de carga.
5. **Historial de registros:** tabla común de mantenimientos y ensayos, con búsqueda, filtro y auditoría.

> INFO: Las pestañas no recargan la página. Al cambiar de pestaña se muestra el panel correspondiente sin perder la sesión.

## 2.3 Barra superior y menú lateral

| Elemento | Función |
|----------|---------|
| Menú móvil | Abre o cierra el menú lateral en pantallas pequeñas. |
| Ruta de contexto | Indica la ubicación actual dentro del sistema. |
| Buscador rápido | Abre la paleta de comandos con `Ctrl+K` para navegar a otras secciones. |
| Acciones rápidas | Accesos a Vehículo o Service, según el rol y la página. |
| Reloj | Muestra la fecha y la hora actual. |
| Menú lateral | Agrupa Dashboard, Vehículos, Service, Centros, Empleados, utilidades y administración. |
| Botón de colapso | Reduce el menú lateral para ganar espacio de trabajo. |
| Tarjeta de usuario | Muestra el nombre, el rol y la opción de cerrar sesión. |

La sección **Equipos e Instrumentos** aparece dentro de **Utilidades** y queda resaltada cuando está activa.

## 2.4 Indicadores KPI

| Indicador | Qué cuenta | Cómo interpretarlo |
|-----------|------------|--------------------|
| Equipos | Total de documentos del inventario. | Debe coincidir con el listado FO 07-01 vigente. |
| Fuera de servicio | Equipos con estado `fuera de servicio`. | Requiere revisión y liberación antes de volver a usar. |
| Registros | Total de mantenimientos y ensayos cargados. | Es el volumen histórico del módulo. |
| No aptos vigentes | Ensayos con estado `No apto` y registro activo. | Mientras sea mayor que cero, hay equipos que no deben usarse. |

> IMPORTANTE: Un ensayo **Apto** nuevo no borra un **No apto** anterior. Mientras el No apto siga activo, el equipo permanece fuera de servicio y el KPI lo sigue contando. La vuelta a servicio se explica en la sección 6.7.

## 2.5 Catálogos y valores maestros

Estos valores alimentan los selectores y las validaciones del módulo:

| Catálogo | Valores actuales | Dónde se usa |
|----------|------------------|--------------|
| Plantas | Luján · Campana | Alta y edición de equipos. |
| Sectores | Laboratorio · Balanza | Alta y edición de equipos. |
| Tipos de control | Calibración · Mantenimiento Preventivo · Mantenimiento Correctivo · Chequeo de sensores | Formulario de mantenimiento. |
| Pruebas | Peso · Presión | Formulario de ensayos y pruebas permitidas del equipo. |
| Periodicidad | 1 · 7 · 30 · 90 · 180 · 365 días | Mantenimientos y ensayos. |
| Estados de equipo | en uso · fuera de servicio | Inventario y estado operativo. |
| Acciones tomadas | Recalibración · Ajuste · Reparación · Reposición · Observación / seguimiento · Otro | Respuesta a un resultado No apto. |
| Responsables | Laboratorio · Jefe de planta · Mantenimiento · Responsable del SGC · Asesor técnico · Administración | Perfil del usuario; no es un selector del formulario. |
| Tolerancia | Definida por equipo | Evaluación Apto / No apto. |

> INFO: No existe un catálogo global de tolerancias. La tolerancia se configura en cada equipo y se copia al registro en el momento del ensayo. Cambiar la tolerancia después no recalcula los registros anteriores.

## 2.6 Tema visual

El botón flotante de tema permite elegir entre **Pro**, **Claro**, **Industrial** y **Auto**. La preferencia se guarda en el navegador y no afecta los datos del módulo.

# 3. Flujo general del módulo

## 3.1 Las tres pestañas de trabajo

| Pestaña | Para qué sirve | Resultado esperado |
|---------|----------------|--------------------|
| Inventario | Identificar los equipos y mantener sus datos maestros. | Equipo creado o actualizado, con código único y pruebas permitidas. |
| Mantenimiento | Registrar calibraciones, preventivos, correctivos y chequeos. | Mantenimiento firmado, con documentos y próximo control. |
| Pruebas / Ensayos | Registrar un ensayo de Peso o Presión. | Resultado con desviación, estado Apto / No apto y acción si corresponde. |

[[FIG:flujo]]

## 3.2 Inventario de equipos

El inventario es la base del módulo. Si un equipo no existe en el inventario, no puede seleccionarse para un mantenimiento o un ensayo. Por eso la carga inicial del FO 07-01 es el primer paso de la puesta en marcha.

La tabla muestra:

- **Código:** identificador `MED-01`.
- **Equipo:** nombre y pruebas permitidas.
- **Planta / Sector:** ubicación operativa.
- **Marca y modelo:** identificación comercial.
- **N° serie:** identificador del fabricante.
- **Rango / Resolución:** capacidad y unidad mínima de medida.
- **Tolerancia:** porcentaje admitido para la evaluación.
- **Estado:** en uso o fuera de servicio.
- **Responsable:** última firma de creación o edición.
- **Acciones:** Auditoría y Editar.

## 3.3 Mantenimiento de Instrumentos

El formulario de mantenimiento registra la tarea realizada sobre el equipo. No evalúa Apto / No apto; su función es dejar constancia del control, la evidencia y el próximo vencimiento.

Los tipos disponibles son:

- **Calibración**
- **Mantenimiento Preventivo**
- **Mantenimiento Correctivo**
- **Chequeo de sensores**

`Calibración` aparece una sola vez en el selector. No se debe cargar un mantenimiento correctivo como si fuera una calibración.

## 3.4 Pruebas / Ensayos

El formulario de ensayos registra el valor medido y el valor de referencia o patrón. El sistema calcula la desviación y decide el estado:

- **Peso:** para balanzas y básculas, con pesa patrón.
- **Presión:** para prensas.

El resultado puede ser **Apto** o **No apto**. Un No apto exige acción tomada, evaluación de los ensayos afectados y, si corresponde, número de no conformidad.

## 3.5 Historial de registros

El historial es común para mantenimientos y ensayos. Muestra:

| Columna | Contenido |
|---------|-----------|
| Código | `M-xxx` o `P-xxx`, generado automáticamente. |
| Fecha | Fecha del control o ensayo, mostrada como `dd/mm/aaaa`. |
| Equipo | Nombre del equipo asociado (se conserva aunque el registro sea anterior a un cambio de nombre). |
| Tipo | Tipo de mantenimiento o prueba, con el origen: interno o externo (calibración externa). |
| Resultado | En ensayos, valor medido, referencia y desviación. En mantenimientos, el resultado de control (Apto, No apto o Sin resultado). |
| Próximo control | Fecha calculada y días restantes entre paréntesis. |
| Estado | Apto o No apto; en mantenimientos se usa el resultado de control y, si no se cargó, queda Sin resultado. |
| Creado por | Usuario y responsable que firmaron el registro. |
| Acciones | Auditoría del registro. |

> INFO: El historial muestra los días restantes del próximo control. Un número negativo indica que la fecha ya pasó y cero indica que vence hoy. No se usa un semáforo de color separado: el estado **Apto / No apto** se refiere al resultado técnico, no a la fecha. La fecha se guarda internamente como `AAAA-MM-DD` y se muestra como `dd/mm/aaaa`.

## 3.6 Búsqueda y filtros

| Sección | Búsqueda | Filtros |
|---------|----------|---------|
| Inventario | Código, nombre, marca o número de serie. | Planta, sector y estado. |
| Historial | Código, equipo, tipo, falla o resultado. | Estado Apto / No apto. |

La búsqueda se aplica mientras se escribe. Para limpiar un filtro, seleccionar la opción **Todas** o **Todos**.

# 4. Inventario de equipos

## 4.1 Consulta del inventario

1. Entrar a la pestaña **Inventario**.
2. Usar la búsqueda o los filtros de planta, sector y estado.
3. Revisar que el código, la planta, el sector y las pruebas permitidas sean correctos.
4. Usar **Auditoría** para ver los cambios de un equipo.
5. Usar **Editar** solo si el usuario tiene permiso y existe una justificación.

> IMPORTANTE: La columna **Responsable** del inventario muestra la última firma de creación o edición. No es el responsable funcional asignado en el perfil del usuario.

## 4.2 Alta de equipo

1. En **Inventario**, presionar **Nuevo equipo**.
2. Completar los datos del equipo.
3. Marcar las **Pruebas permitidas** que correspondan.
4. Presionar **Guardar**.
5. Verificar el mensaje de confirmación y que el equipo aparezca en la tabla.

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Código FO 07-01 | Código `MED-01`, único en el inventario. | Sí |
| Nombre | Nombre del equipo según el FO 07-01. | Sí |
| Planta | Luján o Campana. | Sí |
| Sector | Laboratorio o Balanza. | Sí |
| Marca / modelo | Identificación comercial del equipo. | Completar |
| N° de serie | Identificador del fabricante. | Completar |
| Rango | Capacidad o rango de medición. | Completar |
| Resolución | Unidad mínima medible. | Completar |
| Tolerancia | Diferencia máxima aceptable, expresada en porcentaje. | Sí |
| Estado | en uso o fuera de servicio. | Sí |
| Pruebas permitidas | Peso, Presión o ambas, según el equipo. | Configurar siempre |

> IMPORTANTE: El servidor bloquea el guardado si falta el código, el nombre, la planta, el sector, la tolerancia o el estado. La marca, el número de serie, el rango y la resolución no bloquean el guardado, pero son obligatorios para identificar el equipo según el FO 07-01. Un inventario con esos campos vacíos no se considera completo.

> INFO: Un código repetido se rechaza con un conflicto. No usar el mismo `MED-01` para dos equipos ni cambiar el código de un equipo existente para “liberar” el anterior.

## 4.3 Edición de equipo

1. Localizar el equipo en el inventario.
2. Presionar **Editar**.
3. Corregir únicamente los datos necesarios.
4. Guardar y verificar la auditoría.

Al guardar, el sistema conserva el identificador del equipo, actualiza solo los campos modificados y registra una entrada de auditoría por cada cambio. La edición no elimina el historial anterior.

> IMPORTANTE: La edición del inventario está reservada a Admin y a los responsables Laboratorio, Jefe de planta y Asesor técnico. Si el botón aparece pero el servidor rechaza la operación, solicitar el permiso correspondiente.

## 4.4 Reglas de identificación y códigos

- El código `MED-01` es la clave de identificación del equipo y debe coincidir con el FO 07-01.
- El código no se debe reutilizar ni reciclar para otro equipo.
- El nombre debe ser suficientemente claro para distinguir el equipo en el historial.
- La planta y el sector deben reflejar la ubicación operativa real.
- La marca, el modelo, el número de serie, el rango y la resolución deben completarse con la información del fabricante o del FO 07-01.
- La tolerancia debe estar aprobada por Calidad antes de cargar ensayos.

## 4.5 Pruebas permitidas por equipo

Las pruebas permitidas se configuran en el equipo y condicionan el selector del formulario de ensayos.

| Equipo | Prueba esperada | Regla |
|--------|-----------------|-------|
| Balanza / báscula | Peso | Usar pesa patrón. |
| Balanza UTEST | Peso | Configurada como balanza. Confirmar si en realidad es una prensa antes de cargar ensayos. |
| Prensa / Cosacob | Presión | El sistema fuerza Presión cuando el nombre contiene “prensa” o “cosacob”. |
| Dosificadora, termómetro, cono, tamiz | No corresponde Peso ni Presión | Usar el equipo para inventario y mantenimiento; no cargar ensayos de este módulo. |

> IMPORTANTE: Si un equipo no tiene pruebas configuradas, la interfaz puede ofrecer Peso y Presión, pero el servidor solo acepta Peso por defecto. Para evitar rechazos, configurar siempre las pruebas permitidas en el inventario.

> INFO: La clasificación de **Balanza UTEST** debe confirmarse con Calidad. Si se trata de una prensa, corregir el equipo y sus pruebas antes de continuar.

## 4.6 Importación del FO 07-01

La importación permite cargar o actualizar varios equipos en una sola operación. Está reservada al rol **Admin**.

El módulo lee directamente la planilla del FO 07-01 en **Excel (`.xlsx` o `.xls`)**.

1. Presionar **Importar FO 07-01**.
2. Seleccionar la planilla. El sistema usa la hoja cuyo nombre contiene “medici” (por ejemplo, **Equipos de medición**); si no la encuentra, usa la primera hoja.
3. El sistema detecta la fila de encabezados: debe contener **Código** y una columna de **Equipo**.
4. Confirmar. El resultado informa equipos creados, actualizados y errores por fila (con número de fila y código).
5. Revisar el inventario y la auditoría de los equipos importados.

Comportamiento de la importación:

- Si el código ya existe, el equipo se actualiza; si no existe, se crea. La importación es idempotente por código: se puede repetir la planilla sin duplicar equipos.
- El **sector** se completa solo cuando la planilla no lo trae: dosificadora, báscula o balanza → **Planta**; el resto → **Laboratorio**.
- La **prueba** se deriva del nombre cuando la planilla no la trae: prensa o Cosacob → **Presión**; balanza o báscula → **Peso**.
- El **responsable** se normaliza contra los valores del sistema. En particular, **Laboratorista** se interpreta como **Laboratorio**.
- La **frecuencia en meses** se convierte a días: 1 → 30, 2 → 60, 3 → 90, 6 → 180, 12 → 365.
- La **tolerancia** se interpreta como porcentaje. Si la planilla trae una tolerancia absoluta con unidad (por ejemplo, `± 0,5 °C`), se guarda como tolerancia absoluta en °C.
- Se crea un **registro inicial de mantenimiento** solo cuando la fila trae fecha, tipo de mantenimiento y los datos necesarios para calcular el próximo control. Las filas sin fecha no generan registro.
- Si una fila tiene un error, se informa en el resultado y las filas anteriores no se revierten.

> IMPORTANTE: La importación no crea usuarios ni asigna responsables de perfil. Si una fila falla por responsable, corregir el valor en la planilla (o usar **Laboratorio**) y volver a importar: los equipos ya creados se actualizan, no se duplican.

## 4.7 Verificación posterior a la importación

Después de importar:

1. Verificar que la cantidad de equipos coincida con el FO 07-01 (para el FO vigente, **18 equipos**: `MED-01` a `MED-18`).
2. Revisar que no haya códigos duplicados.
3. Confirmar planta, sector, marca, serie, rango, resolución y tolerancia.
4. Revisar las pruebas permitidas de cada equipo.
5. Consultar la auditoría de los primeros equipos creados o actualizados.
6. Corregir por edición los datos faltantes o mal cargados.
7. Verificar los registros iniciales: el FO vigente solo trae fecha para `MED-01`, por lo que debe existir **1 registro** (`M-001`).
8. En el historial, confirmar que la fecha se vea `dd/mm/aaaa`, que el equipo tenga nombre y que los mantenimientos muestren el resultado de control y el origen (interno/externo).

# 5. Mantenimiento de Instrumentos

## 5.1 Cuándo usar este formulario

Usar **Mantenimiento** para registrar:

- una calibración interna o externa;
- un mantenimiento preventivo;
- un mantenimiento correctivo;
- un chequeo de sensores.

No usar este formulario para registrar un ensayo de Peso o Presión. Los ensayos van en **Pruebas / Ensayos**.

## 5.2 Carga paso a paso

1. Entrar a la pestaña **Mantenimiento**.
2. Seleccionar el **Equipo**.
3. Seleccionar el **Tipo de control**.
4. Cargar la **Fecha** real del control.
5. Seleccionar la **Periodicidad**.
6. Escribir los nombres de los **Documentos** separados por coma.
7. Si es una calibración externa, marcar el casillero y cargar el laboratorio.
8. Si es un mantenimiento correctivo, completar falla, causa, qué se hizo y fecha de vuelta a servicio.
9. Presionar **Guardar mantenimiento**.
10. Verificar el registro en el historial y revisar el próximo control.

## 5.3 Campos y obligatoriedad

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo al que se le realizó el control. | Sí |
| Tipo de control | Calibración, preventivo, correctivo o chequeo de sensores. | Sí |
| Fecha | Fecha real del control. | Sí |
| Periodicidad | Frecuencia del control en días. | Sí |
| Documentos | Nombres de certificados, informes o evidencias, separados por coma. | Sí, al menos uno |
| Calibración externa | Indica que el control lo realizó un laboratorio externo. | Según el caso |
| Laboratorio calibrador | Nombre del laboratorio que emitió la calibración. | Sí, si es externa |
| Falla detectada | Descripción de la falla. | Sí, en correctivo |
| Causa | Causa raíz o probable. | Sí, en correctivo |
| Qué se hizo | Acción correctiva realizada. | Sí, en correctivo |
| Fecha de vuelta a servicio | Fecha en que el equipo volvió a estar operativo. | Sí, en correctivo |

> IMPORTANTE: El sistema exige al menos un documento de respaldo. El campo guarda los nombres, no los archivos. La existencia física o digital del documento debe verificarse por fuera del módulo.

## 5.4 Mantenimiento correctivo

El mantenimiento correctivo se usa cuando el equipo presentó una falla y fue intervenido.

Además de los campos comunes, exige:

- **Falla detectada:** qué ocurrió.
- **Causa:** por qué ocurrió o cuál es la causa probable.
- **Qué se hizo:** reparación, ajuste, reemplazo u otra acción.
- **Fecha de vuelta a servicio:** fecha real de retorno.

> IMPORTANTE: Un mantenimiento correctivo no cambia automáticamente el estado del equipo. Si existe un ensayo No apto activo, el equipo sigue fuera de servicio hasta que se cierre ese registro y se libere con evidencia.

## 5.5 Calibración externa

1. Seleccionar el tipo **Calibración**.
2. Marcar **Calibración externa**.
3. Cargar el nombre del **Laboratorio calibrador**.
4. Adjuntar el nombre del certificado en **Documentos**.
5. Guardar.

> INFO: Si el casillero de calibración externa está marcado y el laboratorio queda vacío, el sistema rechaza el guardado.

## 5.6 Periodicidad y próximo control

La **periodicidad** es la cantidad de días que deben transcurrir hasta el próximo control. El sistema calcula:

`Próximo control = Fecha del control + Periodicidad`

Ejemplo: un control del 03/12/2026 con periodicidad de 90 días genera un próximo control el 03/03/2027.

> IMPORTANTE: La periodicidad se elige de la lista permitida: 1, 7, 30, 90, 180 o 365 días. No se ingresa un valor libre.

# 6. Pruebas y ensayos

## 6.1 Alcance de Peso y Presión

| Prueba | Equipos | Referencia |
|--------|---------|------------|
| Peso | Balanzas y básculas. | Pesa patrón. |
| Presión | Prensas. | Manómetro o patrón de presión. |

No se cargan ensayos de Humedad, Probetas, Cocina ni otros tipos en este módulo.

## 6.2 Carga paso a paso

1. Entrar a la pestaña **Pruebas / Ensayos**.
2. Seleccionar el **Equipo**.
3. Verificar que la **Prueba** seleccionada sea la que corresponde al equipo.
4. Cargar la **Fecha** del ensayo.
5. Seleccionar la **Periodicidad**.
6. Escribir los nombres de los **Documentos** separados por coma.
7. Cargar el **Resultado** medido.
8. Cargar la **Referencia / patrón**.
9. Si el resultado es No apto, completar la acción tomada y la evaluación de ensayos.
10. Si el equipo afectó el producto, marcar el casillero y cargar el número de no conformidad.
11. Presionar **Guardar ensayo**.
12. Leer el mensaje: si fue No apto, el sistema informa que el equipo quedó marcado **NO USAR**.

## 6.3 Campos y obligatoriedad

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo utilizado en el ensayo. | Sí |
| Prueba | Peso o Presión, según las pruebas permitidas del equipo. | Sí |
| Fecha | Fecha real del ensayo. | Sí |
| Periodicidad | Frecuencia del ensayo en días. | Sí |
| Documentos | Nombres de certificados, planillas o evidencias, separados por coma. | Sí, al menos uno |
| Resultado | Valor medido en el ensayo. | Sí |
| Referencia / patrón | Valor esperado de la pesa o patrón. | Sí |
| Desviación | Cálculo automático del sistema. | Automático |
| Estado | Apto o No apto según la tolerancia del equipo. | Automático |
| Acción tomada | Acción realizada si el resultado es No apto. | Sí, si es No apto |
| Evaluación de ensayos | Ensayos realizados desde el último control válido. | Sí, si es No apto |
| Afectó el producto | Indica si el resultado pudo impactar en el producto. | Según el caso |
| N° de no conformidad | Número de la NC PG 06. | Sí, si afectó el producto |

> IMPORTANTE: El campo **Documentos** es obligatorio. Si no se carga al menos un nombre, el sistema no permite guardar el ensayo. No se debe inventar un nombre: debe corresponder a una evidencia real.

## 6.4 Cálculo de la desviación

El sistema calcula la desviación con la siguiente fórmula:

`Desviación (%) = |Resultado − Referencia| / |Referencia| × 100`

La referencia debe ser distinta de cero. La desviación se redondea a dos decimales.

> INFO: La tolerancia se expresa en porcentaje y se toma del equipo seleccionado. No se carga en el formulario de ensayos.

## 6.5 Criterio Apto / No apto

[[FIG:apto]]

| Condición | Estado | Consecuencia |
|-----------|--------|--------------|
| Desviación menor o igual a la tolerancia | Apto | El equipo cumple el criterio del ensayo. |
| Desviación mayor a la tolerancia | No apto | El equipo no cumple. Exige acción y evaluación. |
| Referencia igual a cero o vacía | Sin calcular | El sistema no permite guardar. |
| Resultado o referencia faltante | Sin calcular | El sistema no permite guardar. |

> IMPORTANTE: El estado Apto / No apto se calcula con la tolerancia vigente del equipo al momento del ensayo. Si la tolerancia del equipo cambia después, los registros anteriores conservan la tolerancia con la que fueron evaluados.

## 6.6 Acción tomada y evaluación de ensayos

Cuando el resultado es **No apto**, el sistema exige:

- una **acción tomada**;
- una **evaluación de los ensayos** realizados desde el último control válido;
- el **número de no conformidad** si el producto fue afectado.

| Acción tomada | Cuándo usarla |
|---------------|---------------|
| Recalibración | El equipo requiere ajuste metrológico por desvío. |
| Ajuste | Se realiza una corrección operativa o mecánica menor. |
| Reparación | Existe una falla o desgaste que requiere intervención técnica. |
| Reposición | El equipo o componente no es recuperable o confiable. |
| Observación / seguimiento | Se define monitoreo o verificación adicional. |
| Otro | La acción no encaja en las anteriores; debe quedar detallada en la evidencia. |

> IMPORTANTE: La acción tomada debe escribirse exactamente como figura en la lista. Si se escribe una frase libre, el sistema puede rechazar el guardado. Usar una de las opciones indicadas.

La **evaluación de ensayos** debe indicar qué ensayos o registros se revisaron desde el último control válido y cuál fue el impacto. Ejemplo: “Se revisaron las probetas del 20/11/2026 y la dosificación del turno mañana; no se detectó producto afectado.”

## 6.7 No apto, NO USAR y vuelta a servicio

Un resultado **No apto**:

- marca el registro como No apto;
- marca el equipo como **fuera de servicio**;
- muestra la etiqueta **NO USAR** en el historial;
- incrementa el KPI de No aptos vigentes.

Procedimiento recomendado:

1. Identificar y separar físicamente el equipo.
2. Colocar la etiqueta **NO USAR**.
3. Informar al responsable de Calidad y al responsable del sector.
4. Completar la acción tomada y la evaluación de ensayos.
5. Si el producto fue afectado, registrar la no conformidad PG 06.
6. Corregir la causa y verificar el equipo.
7. Realizar un nuevo control o ensayo con evidencia.
8. El responsable de **Laboratorio** (o Admin) presiona **Liberar** en el registro No apto, cargando la evidencia (nuevo ensayo/calibración aprobado o link).
9. Confirmar que el equipo volvió a **en uso** antes de usarlo.

> IMPORTANTE: Cargar un ensayo nuevo con resultado Apto no rehabilita el equipo por sí solo. Mientras el registro No apto siga activo, el equipo continúa fuera de servicio y el KPI lo sigue contando. Para volver a servicio, el responsable de Laboratorio o Admin debe usar **Liberar** y registrar la evidencia aprobada; la acción queda auditada.

> INFO: El historial no ofrece edición libre de registros. La liberación se hace con **Liberar** (requiere evidencia) y queda auditada. No crear un registro duplicado para ocultar el anterior.

## 6.8 Ejemplos de cálculo

| Resultado | Referencia | Tolerancia | Desviación | Estado |
|-----------|------------|------------|------------|--------|
| 20,0 | 20,5 | 0,10 % | 2,44 % | No apto |
| 20,5 | 20,5 | 0,10 % | 0,00 % | Apto |
| 1001,0 | 1000,0 | 1,00 % | 0,10 % | Apto |
| 1001,1 | 1000,0 | 1,00 % | 0,11 % | No apto |

> INFO: La comparación es “menor o igual”. Una desviación exactamente igual a la tolerancia se considera Apto.

# 7. Reglas por equipo y sector

## 7.1 Balanzas y básculas

Las balanzas y básculas se controlan con ensayos de **Peso** usando una pesa patrón. La tolerancia debe estar definida por Calidad y cargada en el equipo antes del ensayo.

## 7.2 Balanza UTEST

La Balanza UTEST está configurada como **Balanza / Peso**. Antes de cargar ensayos, confirmar con Calidad que el equipo es realmente una balanza y no una prensa. Si se confirma que es una prensa, corregir el inventario y las pruebas permitidas.

## 7.3 Prensas

Las prensas se controlan con ensayos de **Presión**. El sistema fuerza la prueba de Presión cuando el nombre del equipo contiene “prensa” o “cosacob”.

## 7.4 Sector Balanza/Planta

El sector **Balanza** puede cargar mantenimientos y ensayos de Peso con pesa patrón. Verificar que el equipo esté identificado con el código correcto y que la pesa patrón utilizada esté indicada en la evidencia.

## 7.5 Sector Laboratorio

El sector **Laboratorio** permite mantenimientos y ensayos según las pruebas permitidas del equipo. No cargar Peso o Presión en equipos que no correspondan.

## 7.6 Humedad, probetas y cocina

Estos registros no forman parte del módulo:

- **Humedad:** se registra en el laboratorio para corregir el agua de la mezcla.
- **Probetas:** se registran en el laboratorio.
- **Cocina:** no es una prueba de este módulo.

> INFO: Si se necesita controlar estos procesos, debe definirse un módulo o registro específico. No forzar su carga como Peso o Presión.

## 7.7 Calibración

**Calibración** es un tipo de mantenimiento, no una prueba. Aparece una sola vez en el selector de tipo de control. Para calibraciones externas, marcar el casillero y cargar el laboratorio.

# 8. Documentación, auditoría y trazabilidad

## 8.1 Documentos de respaldo

Cada mantenimiento y cada ensayo exige al menos un documento de respaldo. El campo guarda **nombres**, separados por coma. Ejemplo:

`MED-001_calibracion_2026-12-03.pdf, certificado_laboratorio.pdf`

Recomendaciones:

- Usar nombres claros, con código de equipo, tipo de control y fecha.
- No usar comas dentro del nombre del archivo.
- Verificar que el documento exista en la carpeta o repositorio definido.
- Para calibración externa, nombrar el certificado del laboratorio.
- Para ensayos de Peso, nombrar la planilla o certificado de la pesa patrón.
- Para ensayos de Presión, nombrar el certificado del manómetro o patrón.

> IMPORTANTE: El módulo no sube ni almacena los archivos. Solo guarda los nombres. La conservación, el respaldo y el control de acceso de los documentos se realizan en el repositorio definido por Calidad.

## 8.2 Firma del usuario y responsable

La firma se compone con:

`Nombre del usuario — Responsable del perfil`

Ejemplo: `Laboratorio Local — Laboratorio`.

Si el responsable no está asignado, la firma queda solo con el nombre del usuario. Por eso es obligatorio completar el campo **Responsable** en **Usuarios** antes de operar.

> IMPORTANTE: La firma se toma de la sesión activa. No se puede elegir otro usuario ni otro responsable desde el formulario.

## 8.3 Auditoría

La auditoría registra:

| Dato | Contenido |
|------|-----------|
| Campo | Nombre del campo modificado o “creacion”. |
| Antes | Valor anterior. |
| Después | Valor nuevo. |
| Por | Usuario y responsable que realizaron el cambio. |
| En | Fecha y hora del cambio. |

Se abre desde el botón **Auditoría** del inventario o del historial. La auditoría no se edita ni se elimina desde la interfaz.

> INFO: Un equipo o registro puede tener varias entradas de auditoría. La creación genera una entrada y cada edición genera una entrada por campo modificado.

## 8.4 Historial de registros

El historial permite:

- buscar por código, equipo, tipo, falla o resultado;
- filtrar por estado Apto / No apto;
- consultar el próximo control y los días restantes;
- abrir la auditoría de cada registro;
- identificar el usuario que firmó.

El historial no elimina registros. Si un dato es incorrecto, debe corregirse con evidencia y auditoría, no ocultarse con un registro nuevo.

## 8.5 Conservación y retención

La conservación de los documentos y registros debe seguir el procedimiento de Calidad. Como mínimo:

- mantener los certificados y evidencias en el repositorio definido;
- conservar la trazabilidad entre el registro y el documento;
- no borrar registros ni auditoría;
- revisar periódicamente los próximos controles;
- asegurar copias de respaldo de la base y de los documentos.

# 9. Administración y puesta en marcha

## 9.1 Asignar rol y responsable

1. Ingresar a **Usuarios** (`/admin`) con un usuario Admin.
2. Abrir el usuario.
3. Asignar el **Rol**: Admin o Usuario.
4. Asignar el **Responsable**: Laboratorio, Jefe de planta, Mantenimiento, Responsable del SGC, Asesor técnico o Administración.
5. Guardar.
6. Verificar que el usuario vuelva a iniciar sesión para tomar los cambios.

> IMPORTANTE: Un usuario sin responsable puede consultar y cargar registros, pero no puede dar de alta ni editar equipos y su firma queda incompleta. Completar el responsable antes de la carga real.

## 9.2 Carga inicial del FO 07-01

1. Obtener el FO 07-01 vigente y aprobado.
2. Revisar que cada equipo tenga código, nombre, planta, sector y tolerancia.
3. Completar marca, modelo, número de serie, rango y resolución.
4. Definir las pruebas permitidas de cada equipo.
5. Importar la planilla Excel con un usuario Admin (ver 4.6).
6. Revisar el resultado y corregir los errores por fila.
7. Verificar el inventario contra el FO 07-01.

> INFO: Para el FO vigente se esperan **18 equipos** (`MED-01` a `MED-18`) y **1 registro inicial** (`M-001`, de `MED-01`). Si faltan filas, revisar que el responsable sea un valor válido del sistema (`Laboratorio`, `Jefe de planta`, `Mantenimiento`, `Responsable del SGC`, `Asesor técnico` o `Administración`). “Laboratorista” se normaliza a `Laboratorio`.

> INFO: No inventar códigos ni tolerancias para completar la carga. Si falta un dato, solicitar la definición a Calidad.

## 9.3 Verificación de datos

Antes de habilitar la operación diaria, verificar:

- cantidad de equipos;
- códigos únicos;
- plantas y sectores;
- pruebas permitidas;
- tolerancias aprobadas;
- responsables de usuario;
- documentos de respaldo;
- clasificación de Balanza UTEST;
- criterio de No apto y vuelta a servicio.

> INFO: Con el FO vigente, la verificación mínima es: **18 equipos** (`MED-01` a `MED-18`), **1 registro** (`M-001`) y fechas visibles como `dd/mm/aaaa`. En el historial, `M-001` debe mostrar el nombre del equipo, resultado **Apto**, origen **externo** y próximo control **29/01/2027**.

## 9.4 Checklist de puesta en marcha

| Verificación | Estado |
|--------------|--------|
| Usuarios creados y activos | Pendiente |
| Responsable asignado a cada usuario | Pendiente |
| FO 07-01 vigente recibido | Pendiente |
| Inventario importado y revisado | Pendiente |
| Pruebas permitidas configuradas | Pendiente |
| Tolerancias aprobadas por Calidad | Pendiente |
| Repositorio de documentos definido | Pendiente |
| Clasificación de Balanza UTEST confirmada | Pendiente |
| Flujo de No apto y vuelta a servicio capacitado | Pendiente |
| Prueba funcional en entorno local realizada | Pendiente |

# 10. Solución de problemas y mensajes

## 10.1 Validaciones frecuentes

| Mensaje o situación | Causa probable | Solución |
|---------------------|----------------|----------|
| “El código del FO 07-01 es obligatorio” | El campo código está vacío. | Completar el `MED-01`. |
| “Ya existe un equipo con ese código” | El código está repetido. | Usar el código único del FO 07-01. |
| “La planta debe ser Luján o Campana” | Se seleccionó o escribió un valor inválido. | Elegir una planta de la lista. |
| “El sector debe ser Laboratorio o Balanza” | Se seleccionó o escribió un valor inválido. | Elegir un sector de la lista. |
| “La tolerancia debe ser un número mayor o igual a cero” | La tolerancia está vacía, no es numérica o es negativa. | Cargar la tolerancia aprobada. |
| “Adjuntá al menos un certificado o documento de respaldo” | No se cargó ningún nombre en Documentos. | Cargar al menos un nombre real. |
| “La fecha de control debe estar en formato AAAA-MM-DD” | La fecha está vacía o mal formada. | Usar el selector de fecha. |
| “La periodicidad no es válida” | No se seleccionó una periodicidad permitida. | Elegir 1, 7, 30, 90, 180 o 365 días. |
| “La referencia del patrón debe ser distinto de cero” | La referencia es cero o está vacía. | Cargar el valor real del patrón. |
| “La prueba no corresponde al equipo seleccionado” | Se eligió una prueba no permitida. | Corregir las pruebas permitidas del equipo. |
| “La acción tomada es obligatoria cuando da No apto” | El ensayo es No apto y no se cargó acción. | Seleccionar una acción de la lista. |
| “Evaluá si afectó los ensayos desde el último control” | Falta la evaluación de ensayos. | Describir qué se revisó y el impacto. |
| “Registrá la no conformidad (PG 06)” | Se marcó afectación al producto sin NC. | Cargar el número de NC. |
| “Indicá el laboratorio que calibró” | Calibración externa sin laboratorio. | Cargar el laboratorio. |
| “La falla es obligatoria en el mantenimiento correctivo” | Correctivo sin falla. | Completar falla, causa, acción y vuelta a servicio. |
| “Importación: 0 creados, 0 actualizados” o no pasa nada | El archivo no es una planilla válida, la sesión venció o el usuario no es Admin. | Verificar el archivo, recargar con `Ctrl+F5` e iniciar sesión como Admin. |
| Faltan filas del FO 07-01 | El responsable o el código de la fila no son válidos. | Revisar el detalle de errores por fila. “Laboratorista” se normaliza a `Laboratorio`; si persiste, usar un responsable del catálogo. |

## 10.2 Permisos

| Situación | Explicación | Solución |
|-----------|-------------|----------|
| No puedo dar de alta un equipo | El usuario no es Admin ni tiene responsable Laboratorio, Jefe de planta o Asesor técnico. | Solicitar el responsable o el rol adecuado. |
| No puedo importar el FO 07-01 | La importación es solo para Admin. | Pedir a un Admin que realice la importación. |
| El botón aparece pero la operación falla | La interfaz muestra el botón, pero el servidor valida el permiso. | Verificar el rol y el responsable. |
| La firma aparece solo con mi nombre | El perfil no tiene responsable asignado. | Administración debe completar el responsable. |

## 10.3 Problemas de guardado

Si el sistema no guarda:

1. Leer el mensaje del toast rojo en la parte inferior derecha.
2. Revisar los campos obligatorios.
3. Verificar que la fecha y la periodicidad sean válidas.
4. Verificar que los documentos tengan al menos un nombre.
5. Verificar que el equipo exista y que la prueba corresponda.
6. Si es una importación, abrir el detalle de errores (fila, código y motivo) y corregir la planilla antes de reintentar.
7. Si el problema persiste, informar a Administración con el mensaje exacto y el código de equipo.

## 10.4 Preguntas frecuentes

**¿Por qué un equipo no aparece en el selector de Mantenimiento o Ensayos?**
Porque no existe en el inventario. Primero debe crearse o importarse.

**¿Por qué el selector de prueba no me deja elegir la prueba que necesito?**
Porque el equipo no tiene esa prueba permitida o el sistema fuerza otra prueba por el nombre. Revisar las pruebas permitidas del equipo.

**¿Dónde se guarda el PDF del certificado?**
El módulo guarda solo el nombre del documento. El archivo debe estar en el repositorio definido por Calidad.

**¿Puedo borrar un registro equivocado?**
No desde la interfaz. Los registros se conservan con auditoría. Coordinar la corrección con Administración.

**¿Por qué el equipo sigue NO USAR si ya cargué un ensayo Apto?**
Porque el registro No apto anterior sigue activo. Administración debe corregirlo o cerrarlo con evidencia para que el equipo vuelva a en uso.

**¿Qué significa “No aptos vigentes”?**
Es la cantidad de ensayos No aptos que siguen activos. Un equipo con un No apto vigente no debe usarse.

**¿Puedo cambiar la tolerancia de un equipo?**
Sí, con la aprobación de Calidad. El cambio impacta en los ensayos futuros; los registros anteriores conservan la tolerancia con la que fueron evaluados.

**¿Cómo sé si un mantenimiento está vencido?**
En el historial, el próximo control muestra la fecha y los días restantes. Un número negativo indica vencimiento.

**¿Importé el Excel y no cargó nada?**
Verificar que el archivo sea `.xlsx` o `.xls`, que la hoja se llame **Equipos de medición**, que los encabezados incluyan **Código** y **Equipo**, y que la sesión sea de un usuario **Admin**. Si el botón no responde, recargar con `Ctrl+F5` y volver a iniciar sesión.

**¿Por qué solo aparece un registro si importé 18 equipos?**
Porque el registro inicial se crea solo cuando la fila trae fecha y tipo de mantenimiento. El FO vigente solo trae fecha para `MED-01`, por eso existe un único registro (`M-001`). Los demás equipos se registran cuando se carga su primer control.

**¿Por qué antes una fecha se veía un día antes?**
Era un problema de zona horaria al mostrar la fecha. Ya está corregido: las fechas se guardan como `AAAA-MM-DD` y se muestran como `dd/mm/aaaa`.

# 11. Buenas prácticas y control periódico

## 11.1 Rutina recomendada

| Frecuencia | Tarea |
|------------|-------|
| Antes de cada ensayo | Verificar que el equipo esté en uso, con tolerancia y prueba correctas. |
| En cada carga | Usar la fecha real, cargar documentos reales y revisar el próximo control. |
| Diario | Revisar los equipos fuera de servicio y los No aptos vigentes. |
| Semanal | Revisar próximos controles de los equipos de laboratorio y balanza. |
| Mensual | Revisar el inventario contra el FO 07-01 y las pruebas permitidas. |
| Ante un No apto | Separar el equipo, etiquetar NO USAR y avisar a Calidad. |
| Antes de liberar | Confirmar la corrección, la evidencia y el cierre del No apto. |

## 11.2 Buenas prácticas operativas

- Verificar la planta, el sector y el equipo antes de guardar.
- No usar fechas estimadas sin justificación.
- No modificar tolerancias sin aprobación.
- No cargar documentos inexistentes.
- No duplicar registros para ocultar errores.
- No compartir usuarios ni credenciales.
- Revisar la auditoría cuando un dato no coincide.
- Mantener el inventario actualizado cuando se incorpora o da de baja un equipo.
- Confirmar la clasificación de equipos dudosos antes de cargar ensayos.
- Documentar la evaluación de ensayos cuando el resultado es No apto.

## 11.3 Indicadores para supervisión

| Indicador | Qué revisar |
|-----------|-------------|
| Equipos | Que el total coincida con el FO 07-01. |
| Fuera de servicio | Que cada equipo tenga una causa, acción y responsable. |
| No aptos vigentes | Que no queden equipos sin liberación. |
| Registros | Que no haya faltantes de documentación. |
| Próximos controles | Que no haya fechas vencidas sin reprogramación. |
| Auditoría | Que los cambios tengan justificación y evidencia. |

# 12. Glosario

| Término | Definición |
|---------|------------|
| Apto | Resultado dentro de la tolerancia admitida. |
| Auditoría | Registro de cambios con valor anterior, valor nuevo, usuario y fecha. |
| Calibración | Control metrológico que ajusta o verifica un equipo contra un patrón. |
| Documento de respaldo | Certificado, informe, planilla o evidencia que respalda un control o ensayo. |
| Desviación | Diferencia porcentual entre el resultado y la referencia. |
| Equipo fuera de servicio | Equipo que no debe usarse hasta su liberación. |
| Firma | Identificación del usuario y su responsable en un registro. |
| FO 07-01 | Formulario de listado de equipos e instrumentos. |
| IT 07-01 | Instructivo de equipos e instrumentos del Sistema de Gestión. |
| No apto | Resultado fuera de tolerancia; exige acción y evaluación. |
| NO USAR | Etiqueta de un equipo con un No apto vigente. |
| Patrón | Elemento de referencia utilizado para comparar la medición. |
| Periodicidad | Días entre un control y el siguiente. |
| Próximo control | Fecha calculada a partir de la fecha y la periodicidad. |
| Tolerancia | Porcentaje máximo de desviación aceptado para un equipo. |

# 13. Control documental y registro de versiones

| Versión | Fecha | Cambios principales |
|---------|-------|---------------------|
| 1.0 | 28/11/2026 | Versión inicial de demostración, con Humedad, Probetas y Cocina, sin persistencia real. |
| 2.0 | 30/11/2026 | Módulo integrado con Firestore, inventario, FO 07-01, auditoría y pruebas de Peso y Presión. |
| 3.0 | 03/12/2026 | Revisión integral: permisos, obligatoriedad, importación JSON, No apto y vuelta a servicio, documentación, anexos y criterios operativos. |
| 3.1 | 10/12/2026 | Regeneración del manual (PDF/DOCX) y corrección de precisión sobre permisos, documentos y criterios operativos. |
| 3.2 | 10/12/2026 | Importación del FO 07-01 desde Excel, normalización de “Laboratorista” y corrección de fechas, equipo, resultado y origen en el historial. |

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| Elaboración | Administración del sistema |  |  |
| Revisión | Responsable de Calidad / Gerencia |  |  |
| Aprobación | Gerencia |  |  |

> IMPORTANTE: Este manual es una guía de apoyo. El documento controlado del Sistema de Gestión es IT 07-01 Rev. 0. Cualquier cambio de alcance, campo, catálogo o criterio debe reflejarse en una nueva versión.

# Anexo A. Campos del inventario

| Etiqueta en pantalla | Tipo | Obligatorio | Observación |
|----------------------|------|-------------|-------------|
| Código FO 07-01 | Texto | Sí | Único. Formato `MED-01`. |
| Nombre | Texto | Sí | Nombre del equipo. |
| Planta | Lista | Sí | Luján o Campana. |
| Sector | Lista | Sí | Laboratorio, Balanza o Planta. |
| Marca / modelo | Texto | Completar | Identificación comercial. |
| N° de serie | Texto | Completar | Identificador del fabricante. |
| Rango | Texto | Completar | Rango de medición. |
| Resolución | Texto | Completar | Unidad mínima. |
| Tolerancia | Número | Sí | Porcentaje o valor absoluto, mayor o igual a cero. La importación acepta `± 0,5 °C` como tolerancia absoluta. |
| Estado | Lista | Sí | En uso o fuera de servicio. |
| Pruebas permitidas | Lista múltiple | Configurar | Peso y/o Presión. |
# Anexo C. Matriz de permisos

| Acción | Admin | Responsable Laboratorio / Jefe de planta / Asesor técnico | Otros usuarios |
|--------|-------|------------------------------------------------------------|----------------|
| Ingresar al módulo | Sí | Sí | Sí |
| Consultar catálogos, equipos y registros | Sí | Sí | Sí |
| Crear equipo | Sí | Sí | No |
| Editar equipo | Sí | Sí | No |
| Importar FO 07-01 | Sí | No | No |
| Cargar mantenimiento | Sí | Sí | Sí |
| Cargar ensayo | Sí | Sí | Sí |
| Consultar auditoría | Sí | Sí | Sí |
| Editar registros desde la interfaz | No disponible | No disponible | No disponible |

> INFO: La carga de registros no está restringida por responsable en el servidor. La recomendación operativa es que cada usuario cargue únicamente los controles que realizó o supervisó.

# Anexo D. Checklist de verificación

| Verificación | Cómo comprobarla |
|--------------|------------------|
| El usuario ingresó con su cuenta personal | Revisar la tarjeta de usuario del menú lateral. |
| El usuario tiene responsable asignado | Revisar `/admin` o la firma de un registro. |
| El equipo existe en el inventario | Buscar el código `MED-01`. |
| El equipo está en uso | Revisar la columna Estado. |
| Las pruebas permitidas son correctas | Abrir el equipo y revisar el bloque Pruebas permitidas. |
| La tolerancia está aprobada | Comparar con el FO 07-01 o el criterio de Calidad. |
| Los documentos están cargados | Revisar el campo Documentos del registro. |
| El próximo control es válido | Revisar la fecha y los días restantes en el historial. |
| El inventario coincide con el FO 07-01 | Contar **18 equipos** (`MED-01` a `MED-18`). |
| El registro inicial existe | Verificar `M-001`, de `MED-01`, con fecha `29/01/2026`. |
| Un No apto está identificado | Revisar el KPI y la etiqueta NO USAR. |
| La vuelta a servicio está autorizada | Confirmar el cierre del No apto y la evidencia. |

# Anexo E. Referencia técnica

La estructura de datos, colecciones Firestore, campos internos y formato JSON de importación se documentan en el **Manual Técnico para IT/Admin** del módulo.

| Tema | Dónde consultarlo |
|------|-------------------|
| Arquitectura y componentes | Manual Técnico, sección 2 |
| API, autenticación y permisos | Manual Técnico, secciones 3 y 4 |
| Colecciones y campos internos | Manual Técnico, sección 5 y Anexos B y C |
| Importación FO 07-01 (Excel y JSON) | Manual Técnico, sección 7 y Anexo D |
| Despliegue y verificación | Manual Técnico, sección 8 y Anexo E |

# Anexo F. Registro de cambios

| Fecha | Cambio | Motivo |
|-------|--------|--------|
| 28/11/2026 | Versión 1.0 del manual. | Documentar la demostración inicial. |
| 30/11/2026 | Versión 2.0 del manual. | Documentar el módulo real con Firestore e inventario. |
| 03/12/2026 | Versión 3.0 del manual. | Revisión integral, precisión operativa y anexos de control. |
| 10/12/2026 | Versión 3.1 del manual. | Regeneración y corrección de precisión sobre permisos y documentos. |
| 10/12/2026 | Versión 3.2 del manual. | Importación FO 07-01 desde Excel y correcciones de visualización del historial. |

> INFO: Para registrar un cambio futuro, agregar una fila con fecha, versión, sección modificada y responsable de la revisión.




