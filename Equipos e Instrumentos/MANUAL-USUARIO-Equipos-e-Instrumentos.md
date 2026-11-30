[[COVER]]

[[INDEX]]
I|1. Introducción
S|1.1 Objetivo del módulo
S|1.2 Alcance y usuarios
S|1.3 Convenciones del manual
I|2. Acceso y estructura general
S|2.1 Inicio del módulo
S|2.2 Barra superior
S|2.3 Menú lateral y temas
S|2.4 Indicadores KPI
S|2.5 Catálogos fijos
I|3. Secciones principales
S|3.1 Inventario de equipos
S|3.2 Mantenimiento de Instrumentos
S|3.3 Pruebas/Ensayos
S|3.4 Filtros y búsqueda
S|3.5 Semáforo de vencimientos
I|4. Carga de registros
S|4.1 Formularios disponibles
S|4.2 Alta de equipo
S|4.3 Formulario de Mantenimiento
S|4.4 Formulario de Pruebas/Ensayos
S|4.5 Reglas por equipo y sector
I|5. Tolerancia, estado y acción tomada
S|5.1 Tolerancia admitida por equipo
S|5.2 Valor de referencia y desviación
S|5.3 Criterio Apto / No apto
S|5.4 Acción tomada para No apto
I|6. Consulta, edición, auditoría y documentos
S|6.1 Detalle del registro
S|6.2 Edición y auditoría
S|6.3 Certificados/documentación
S|6.4 Historial y trazabilidad
I|7. Importación del FO 07-01
S|7.1 Quién puede importar
S|7.2 Formato de datos
S|7.3 Verificación posterior
I|8. Buenas prácticas y control
S|8.1 Recomendaciones operativas
S|8.2 Errores comunes y validaciones
S|8.3 Glosario
S|8.4 Control documental
I|9. Cambios respecto de la versión 1.0
[[ENDINDEX]]

> IMPORTANTE: Este manual describe el módulo integrado en el sistema, con datos en Firestore y firma por usuario. La demo local sigue disponible solo para prueba. Los datos y responsables reales se documentan fuera de este manual.

[[PAGEBREAK]]

# 1. Introducción

## 1.1 Objetivo del módulo

El módulo **Equipos e Instrumentos** permite gestionar el control técnico de los equipos utilizados por **GRUPO FALPAT SRL** en laboratorio y balanza. Su objetivo es centralizar la información de inventario, mantenimiento, calibración, ensayos, vencimientos y evidencia documental, facilitando la trazabilidad y la toma de decisiones sobre la aptitud de los equipos.

La versión actual funciona dentro del sistema de mantenimiento, con acceso autenticado, datos en Firestore y firma por usuario responsable.

## 1.2 Alcance y usuarios

El módulo cubre tres procesos principales:

- **Inventario de equipos:** altas, edición e importación de los códigos `MED-xx` del FO 07-01.
- **Mantenimiento de Instrumentos:** control de calibraciones, mantenimientos preventivos, correctivos y chequeos de sensores.
- **Pruebas/Ensayos:** registro de ensayos de **Peso** y **Presión**, con evaluación de aptitud por tolerancia.

| Perfil | Uso esperado | Acciones principales |
|--------|--------------|----------------------|
| Responsable de laboratorio | Cargar ensayos y verificar equipos. | Alta de pruebas, consulta de estado, revisión de vencimientos. |
| Jefe de planta | Mantener el inventario de su planta. | Alta y edición de equipos, revisión de planta y sector. |
| Responsable de calidad/mantenimiento | Controlar calibraciones y acciones correctivas. | Alta de mantenimientos, revisión de No aptos, definición de acciones tomadas. |
| Asesor técnico | Evaluar incidencias técnicas. | Análisis de No apto y seguimiento de acciones. |
| RGC | Consultar historial y auditoría. | Revisión de trazabilidad y no conformidades. |
| Supervisor/administración | Consultar el estado general. | Revisión de KPIs, filtros, detalle e importación del FO 07-01. |

## 1.3 Convenciones del manual

| Convención | Significado |
|------------|-------------|
| Campo * | Campo obligatorio. El sistema no permite guardar si falta. |
| Badge verde / Apto | Cumple el criterio o está vigente. |
| Badge amarillo / Por vencer | El próximo control ocurre dentro de 30 días. |
| Badge rojo / Vencido o No apto | Requiere atención inmediata o acción correctiva. |
| `MED-xx` | Código del equipo según el FO 07-01. |
| Demo local | Modo de prueba con base falsa; no reemplaza registros oficiales. |
| Producción | Modo real con usuarios, Firestore y auditoría. |

> INFO: La carga real todavía requiere el listado del FO 07-01 de Bryan Altamirano y usuarios con responsable asignado. Ese detalle está documentado fuera de este manual en `PENDIENTE-CARGA-REAL-Equipos-e-Instrumentos.md`.

# 2. Acceso y estructura general

## 2.1 Inicio del módulo

En la navegación principal, entrar por **Utilidades → Equipos e Instrumentos**. La ruta es `/equipos-instrumentos`.

Si la sesión no está iniciada, el sistema redirige a `/login`. Ingresar con el usuario asignado por la Administración; cada persona debe usar el suyo para que la firma de los registros sea correcta.

> INFO: Para probar sin escribir en Firestore real, ejecutar `npm run dev:ei` y abrir `http://localhost:3000/equipos-instrumentos?debug=mock`. No usar `?debug=mock` en producción.

## 2.2 Barra superior

| Elemento | Función |
|----------|---------|
| Menú móvil | Muestra u oculta el menú lateral en pantallas chicas. |
| Ruta / contexto | Indica la ubicación actual: Utilidades / Equipos e Instrumentos. |
| Buscador rápido (Ctrl+K) | Abre la paleta de comandos para ir a secciones o registros. |
| Selector de tema | Cambia la apariencia visual: Pro, Claro, Industrial o Auto. |
| Reloj | Muestra fecha y hora actual para referencia operativa. |

## 2.3 Menú lateral y temas

El menú lateral agrupa la navegación principal. **Equipos e Instrumentos** aparece como sección activa dentro de **Utilidades**. El botón de colapsar permite ganar espacio de trabajo. La preferencia de tema y el estado del menú se guardan localmente en el navegador.

## 2.4 Indicadores KPI

En la parte superior se muestran indicadores resumidos:

- **Equipos:** cantidad total de equipos del inventario.
- **Fuera de servicio:** equipos marcados para no uso.
- **Registros:** total de mantenimientos y pruebas.
- **No aptos vigentes:** ensayos con resultado No apto que siguen activos.

## 2.5 Catálogos fijos

El bloque de catálogos resume los valores maestros del módulo. Incluye plantas, sectores, responsables, equipos, pruebas, periodicidades, tipos de control, acciones y tolerancias por equipo.

| Catálogo | Valores actuales |
|----------|------------------|
| Planta/Ubicación | Luján · Campana. |
| Sectores | Laboratorio · Balanza. |
| Responsables | Laboratorio · Jefe de planta · Mantenimiento · RGC · Asesor técnico · Administración. |
| Tipos de control | Calibración · Mantenimiento Preventivo · Mantenimiento Correctivo · Chequeo de sensores. |
| Pruebas | Peso · Presión. |
| Periodicidad | 1, 7, 30, 90, 180 y 365 días. |
| Estados de equipo | en uso · fuera de servicio. |
| Tolerancia por equipo | Configurable por equipo; se usa para calcular Apto/No apto. |

# 3. Secciones principales

El módulo tiene tres pestañas de trabajo: **Inventario**, **Mantenimiento** y **Pruebas / Ensayos**. Al final aparece el historial de registros con búsqueda y filtro por estado.

## 3.1 Inventario de equipos

La tabla de inventario muestra código, equipo, planta/sector, marca y modelo, número de serie, rango/resolución, tolerancia, estado, responsable y botones de auditoría y edición.

Los códigos `MED-xx` identifican cada equipo del FO 07-01. No se permite repetir un código.

Desde el inventario se pueden:

- crear un equipo nuevo;
- editar un equipo existente;
- importar el listado del FO 07-01;
- ver la auditoría de cambios;
- filtrar por texto, planta, sector y estado.

## 3.2 Mantenimiento de Instrumentos

Registra controles realizados sobre equipos de medición, prueba o ensayo. Campos visibles en la tabla: equipo, tipo de control, fecha, próximo control, estado, creado por y auditoría.

Los tipos de control son:

- **Calibración**
- **Mantenimiento Preventivo**
- **Mantenimiento Correctivo**
- **Chequeo de sensores**

`Calibración` aparece una sola vez en el selector.

## 3.3 Pruebas/Ensayos

Registra ensayos sobre equipos. Incluye tipo de prueba, fecha, resultado, referencia/patrón, desviación calculada, estado, acción tomada y próximo control.

Solo existen dos pruebas:

- **Peso:** para balanzas y básculas, con pesa patrón.
- **Presión:** para prensas.

> INFO: Humedad, Probetas y Cocina ya no son secciones de este módulo. La humedad se usa en el laboratorio para corregir el agua de la mezcla y las probetas se registran en el laboratorio.

## 3.4 Filtros y búsqueda

| Sección | Filtros disponibles |
|---------|---------------------|
| Inventario | Buscar por código, nombre, marca o serie; planta; sector; estado. |
| Historial | Buscar por equipo, código o tipo; estado Apto/No apto. |

## 3.5 Semáforo de vencimientos

El próximo control se calcula como **Fecha de Control + Periodicidad**. El sistema compara ese valor con la fecha actual para mostrar el estado visual:

| Estado | Condición | Color |
|--------|-----------|-------|
| Vigente | Faltan más de 30 días. | Verde. |
| Por vencer | Faltan 30 días o menos. | Amarillo. |
| Vencido | La fecha ya pasó. | Rojo. |

> IMPORTANTE: El semáforo de vencimiento es distinto del estado Apto/No apto. El primero controla fechas; el segundo controla la aptitud técnica del ensayo según tolerancia.

# 4. Carga de registros

## 4.1 Formularios disponibles

Cada pestaña tiene su propio formulario:

- **Inventario → Nuevo equipo**
- **Mantenimiento → Cargar mantenimiento**
- **Pruebas / Ensayos → Cargar prueba / ensayo**

El popup de edición no se cierra al hacer clic afuera. Para cerrarlo, usar la **X** o el botón **Cancelar**.

## 4.2 Alta de equipo

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Código FO 07-01 | Identificador `MED-xx`, único en el inventario. | Sí |
| Nombre | Nombre del equipo. | Sí |
| Planta | Luján o Campana. | Sí |
| Sector | Laboratorio o Balanza. | Sí |
| Marca / modelo | Identificación comercial. | Sí |
| N° de serie | Identificador del fabricante. | Sí |
| Rango | Capacidad o rango de medición. | Sí |
| Resolución | Unidad mínima medible. | Sí |
| Tolerancia | Diferencia máxima aceptable. | Sí |
| Estado | en uso o fuera de servicio. | Sí |
| Pruebas permitidas | Peso, Presión o ambas. | Según equipo |

> INFO: Si el equipo está en el sector **Balanza** o es una báscula de planta, debe quedar habilitado para **Peso** con pesa patrón. **Balanza UTEST** se carga como Peso porque el equipo se llama Balanza; una prensa se carga como Presión.

## 4.3 Formulario de Mantenimiento de Instrumentos

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo a controlar. | Sí |
| Tipo de control | Calibración, preventivo, correctivo o chequeo de sensores. | Sí |
| Fecha | Fecha en que se realizó el control. | Sí |
| Periodicidad | Frecuencia del control en días. | No |
| Documentos | Nombres de archivos separados por coma. | No |
| Calibración externa | Habilita el campo laboratorio calibrador. | Según casillero |
| Laboratorio calibrador | Laboratorio que emitió la calibración. | Si externo |
| Falla detectada | Solo para mantenimiento correctivo. | Si correctivo |
| Causa | Solo para mantenimiento correctivo. | Si correctivo |
| Qué se hizo | Solo para mantenimiento correctivo. | Si correctivo |
| Fecha de vuelta a servicio | Solo para mantenimiento correctivo. | Si correctivo |

## 4.4 Formulario de Pruebas/Ensayos

| Campo | Descripción | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo usado en el ensayo. | Sí |
| Prueba | Peso o Presión, según el equipo. | Sí |
| Fecha | Fecha del ensayo. | Sí |
| Periodicidad | Frecuencia del ensayo en días. | No |
| Documentos | Nombres de archivos separados por coma. | No |
| Resultado | Valor medido. | Sí |
| Referencia / patrón | Valor esperado para comparar. | Sí |
| Desviación | Cálculo automático. | Automático |
| Estado | Apto o No apto según tolerancia. | Automático |
| Qué se hizo | Acción correctiva si el resultado es No apto. | Si No apto |
| Evaluación de ensayos | Ensayos realizados desde el último control válido. | Si No apto |
| Afectó el producto | Marca si hubo impacto en el producto. | No |
| N° de no conformidad | Se habilita al marcar impacto en el producto. | Si aplica |

## 4.5 Reglas por equipo y sector

| Equipo / Sector | Regla |
|-----------------|-------|
| Balanza Moretti / Distribal / Casilda | Prueba de Peso con pesa patrón. |
| Balanza UTEST | Prueba de Peso con pesa patrón. |
| Prensa Cosacob | Prueba de Presión. |
| Sector Balanza | Puede cargar mantenimiento y pruebas de Peso con pesa patrón. |
| Sector Laboratorio | Permite mantenimiento y pruebas según el equipo. |

> IMPORTANTE: El sistema bloquea el guardado si falta un campo obligatorio, si la referencia es cero, si el tipo de prueba no corresponde al equipo, o si un registro No apto no tiene acción tomada y evaluación de ensayos.

# 5. Tolerancia, estado y acción tomada

## 5.1 Tolerancia admitida por equipo

La tolerancia se configura una vez por equipo desde el formulario del inventario. Se expresa en porcentaje (`± %`). Esta configuración representa el criterio aceptado para el equipo y no debe modificarse en cada ensayo individual.

Cualquier cambio de tolerancia debe quedar validado por el responsable de calidad o mantenimiento, ya que impacta en la evaluación Apto/No apto de futuros registros.

## 5.2 Valor de referencia y desviación

Para cada ensayo se carga el **resultado** y la **referencia/patrón**. El sistema calcula automáticamente:

`Desviación obtenida (%) = |Resultado − Referencia| / |Referencia| × 100`

La referencia debe ser distinta de cero.

## 5.3 Criterio Apto / No apto

| Condición | Estado | Consecuencia |
|-----------|--------|--------------|
| Desviación ≤ Tolerancia admitida | Apto | El equipo cumple el criterio. |
| Desviación > Tolerancia admitida | No apto | El equipo no cumple. Debe indicarse acción tomada y evaluación. |
| Falta resultado o referencia | Sin calcular | No se puede guardar hasta completar los datos. |

## 5.4 Acción tomada para No apto

Cuando el estado es No apto, los campos de respuesta técnica pasan a ser obligatorios.

| Acción tomada | Cuándo usarla |
|---------------|---------------|
| Recalibración | Cuando el equipo requiere ajuste metrológico por desvío. |
| Ajuste | Cuando se realiza una corrección operativa o mecánica menor. |
| Reparación | Cuando existe falla o desgaste que requiere intervención técnica. |
| Reposición | Cuando el equipo o componente no es recuperable/confiable. |
| Observación / seguimiento | Cuando se define monitoreo o verificación adicional. |
| Otro | Cuando la acción no encaja en las anteriores; detallar en la documentación. |

> IMPORTANTE: Un resultado No apto marca el equipo como **fuera de servicio** y muestra la etiqueta **NO USAR**. Debe evaluarse qué ensayos se hicieron desde el último control válido. Si el producto fue afectado, cargar el número de no conformidad del procedimiento PG 06.

# 6. Consulta, edición, auditoría y documentos

## 6.1 Detalle del registro

Desde la tabla, el botón de auditoría abre el detalle de cambios del equipo o del registro. Allí se visualizan los campos modificados, valores anteriores, valores nuevos, responsable y fecha.

El historial permite buscar por equipo, código o tipo y filtrar por estado.

## 6.2 Edición y auditoría

El botón **Editar** abre el formulario con los datos precargados. Al guardar, el registro se actualiza conservando su ID y se escribe una entrada en la subcolección `auditoria`.

Toda carga queda firmada con el nombre del usuario y su responsable. Se recomienda editar solo con justificación y evidencia documental.

## 6.3 Certificados/documentación

Cada registro puede llevar los nombres de los documentos de respaldo, separados por coma. En la implementación real, esos nombres deben vincular el certificado, informe, acta o evidencia digital correspondiente.

## 6.4 Historial y trazabilidad

Para cada control o ensayo, conservar:

- documento fuente;
- fecha;
- responsable;
- equipo;
- resultado;
- criterio/tolerancia;
- estado;
- acción tomada;
- próximo control.

> INFO: El módulo guarda nombres de documentos, no bytes de PDF. La auditoría formal de archivos requiere definir dónde se archivan los certificados y cómo se vinculan.

# 7. Importación del FO 07-01

## 7.1 Quién puede importar

El botón **Importar FO 07-01** está disponible solo para usuarios Admin. Permite cargar o actualizar varios equipos en una sola operación.

## 7.2 Formato de datos

Cada elemento del listado debe tener:

| Campo | Observación |
|-------|-------------|
| `codigo` | Código `MED-xx`, único. |
| `nombre` | Nombre del equipo. |
| `planta` | Luján o Campana. |
| `sector` | Laboratorio o Balanza. |
| `marcaModelo` | Marca y modelo. |
| `numeroSerie` | Número de serie. |
| `rango` | Rango de medición. |
| `resolucion` | Resolución del equipo. |
| `tolerancia` | Valor en porcentaje. |
| `estado` | en uso o fuera de servicio. |
| `pruebas` | Arreglo con Peso y/o Presión. |

Si el código ya existe, se actualiza el equipo. Si no existe, se crea.

## 7.3 Verificación posterior

Después de importar:

1. revisar que no haya códigos duplicados;
2. verificar planta, sector, rango, resolución y tolerancia;
3. confirmar que las pruebas permitidas sean correctas;
4. revisar la auditoría de los primeros registros.

# 8. Buenas prácticas y control

## 8.1 Recomendaciones operativas

- Verificar la planta, sector y equipo antes de guardar.
- Cargar la fecha real del control; no usar fechas estimadas salvo justificación.
- Revisar la tolerancia del equipo antes de iniciar campañas de ensayo.
- Ante un resultado No apto, registrar qué se hizo y evaluar los ensayos afectados.
- Usar el filtro Estado para revisar rápidamente equipos No aptos.
- Controlar semanalmente los indicadores de vencidos y por vencer.
- Cerrar los formularios con **X** o **Cancelar**.
- Usar siempre el usuario personal; no compartir credenciales.

## 8.2 Errores comunes y validaciones

| Situación | Mensaje/Comportamiento | Resolución |
|-----------|------------------------|------------|
| Faltan campos obligatorios | Muestra toast de error. | Completar los campos marcados con *. |
| Referencia cero o vacía | No permite guardar. | Cargar una referencia distinta de cero. |
| Resultado No apto sin acción | Bloquea guardado. | Seleccionar una Acción tomada. |
| No apto sin evaluación | Bloquea guardado. | Indicar qué ensayos se revisaron desde el último control válido. |
| Impacto en producto sin no conformidad | Bloquea guardado. | Cargar el número de no conformidad PG 06. |
| Código `MED-xx` repetido | Conflicto 409. | Usar el código único del FO 07-01. |
| Sin usuario/responsable | La firma queda incompleta. | Asignar responsable desde `/admin`. |

## 8.3 Glosario

| Término | Definición |
|---------|------------|
| Tolerancia admitida | Desvío máximo aceptado para considerar apto un equipo/ensayo. |
| Valor de referencia/patrón | Valor esperado usado como base de comparación. |
| Desviación obtenida | Diferencia porcentual entre resultado y referencia. |
| Apto | Resultado dentro de la tolerancia admitida. |
| No apto | Resultado fuera de tolerancia; requiere acción y evaluación. |
| Próximo control | Fecha calculada para el siguiente control según periodicidad. |
| Certificado / evidencia | Documento que respalda el control o ensayo realizado. |
| Auditoría | Registro de quién modificó un campo, qué valor cambió y cuándo. |

## 8.4 Control documental

**GRUPO FALPAT SRL — Manual de Usuario Equipos e Instrumentos. Versión 2.0. Fecha: 30/11/2026.** Este documento es de uso interno y debe revisarse cuando cambien los campos, catálogos o reglas del módulo.

# 9. Cambios respecto de la versión 1.0

| Tema | Versión 1.0 | Versión 2.0 |
|------|-------------|-------------|
| Acceso | Demo local `demo-equipos-instrumentos.html`. | Sección real autenticada en `/equipos-instrumentos`. |
| Datos | Estado en el navegador. | Inventario y registros en Firestore. |
| Identidad | Sin firma por usuario. | Firma por usuario y responsable. |
| Inventario | Catálogo fijo simple. | Altas, edición, códigos `MED-xx` e importación FO 07-01. |
| Trazabilidad | Sin auditoría. | Auditoría de equipos y registros. |
| Humedad / Probetas / Cocina | Presentes en el demo. | Retirados de este módulo. |
| Balanza UTEST | Se trataba como Presión. | Se trata como Peso con pesa patrón. |
| Sector Balanza | Pruebas no disponibles. | Pruebas de Peso disponibles con pesa patrón. |
| Calibración | Aparecía en el catálogo general. | Opción única en el tipo de control. |
| Correctivo | Sin campos específicos. | Falla, causa, qué se hizo y vuelta a servicio. |
| No apto | Acción tomada obligatoria. | Acción, evaluación de ensayos, fuera de servicio y etiqueta `NO USAR`. |
| PDF demo | Vista previa local. | No aplica en el módulo real. |
