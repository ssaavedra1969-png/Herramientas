[[COVER]]

[[INDEX]]
I|1. PropÃ³sito, alcance y uso del manual
S|1.1 Objetivo
S|1.2 Alcance
S|1.3 Documento de referencia y vigencia
S|1.4 Convenciones de lectura
S|1.5 Perfiles, roles y permisos
S|1.6 Requisitos previos
I|2. Acceso y navegaciÃ³n
S|2.1 Ingreso al mÃ³dulo
S|2.2 Estructura de la pantalla
S|2.3 Barra superior y menÃº lateral
S|2.4 Indicadores KPI
S|2.5 CatÃ¡logos y valores maestros
S|2.6 Tema visual
I|3. Flujo general del mÃ³dulo
S|3.1 Las tres pestaÃ±as de trabajo
S|3.2 Inventario de equipos
S|3.3 Mantenimiento de Instrumentos
S|3.4 Pruebas / Ensayos
S|3.5 Historial de registros
S|3.6 BÃºsqueda y filtros
I|4. Inventario de equipos
S|4.1 Consulta del inventario
S|4.2 Alta de equipo
S|4.3 EdiciÃ³n de equipo
S|4.4 Reglas de identificaciÃ³n y cÃ³digos
S|4.5 Pruebas permitidas por equipo
S|4.6 ImportaciÃ³n del FO 07-01
S|4.7 VerificaciÃ³n posterior a la importaciÃ³n
I|5. Mantenimiento de Instrumentos
S|5.1 CuÃ¡ndo usar este formulario
S|5.2 Carga paso a paso
S|5.3 Campos y obligatoriedad
S|5.4 Mantenimiento correctivo
S|5.5 CalibraciÃ³n externa
S|5.6 Periodicidad y prÃ³ximo control
I|6. Pruebas y ensayos
S|6.1 Alcance de Peso y PresiÃ³n
S|6.2 Carga paso a paso
S|6.3 Campos y obligatoriedad
S|6.4 CÃ¡lculo de la desviaciÃ³n
S|6.5 Criterio Apto / No apto
S|6.6 AcciÃ³n tomada y evaluaciÃ³n de ensayos
S|6.7 No apto, NO USAR y vuelta a servicio
S|6.8 Ejemplos de cÃ¡lculo
I|7. Reglas por equipo y sector
S|7.1 Balanzas y bÃ¡sculas
S|7.2 Balanza UTEST
S|7.3 Prensas
S|7.4 Sector Balanza/Planta
S|7.5 Sector Laboratorio
S|7.6 Humedad, probetas y cocina
S|7.7 CalibraciÃ³n
I|8. DocumentaciÃ³n, auditorÃ­a y trazabilidad
S|8.1 Documentos de respaldo
S|8.2 Firma del usuario y responsable
S|8.3 AuditorÃ­a
S|8.4 Historial de registros
S|8.5 ConservaciÃ³n y retenciÃ³n
I|9. AdministraciÃ³n y puesta en marcha
S|9.1 Asignar rol y responsable
S|9.2 Carga inicial del FO 07-01
S|9.3 VerificaciÃ³n de datos
S|9.4 Checklist de puesta en marcha
I|10. SoluciÃ³n de problemas y mensajes
S|10.1 Validaciones frecuentes
S|10.2 Permisos
S|10.3 Problemas de guardado
S|10.4 Preguntas frecuentes
I|11. Buenas prÃ¡cticas y control periÃ³dico
S|11.1 Rutina recomendada
S|11.2 Buenas prÃ¡cticas operativas
S|11.3 Indicadores para supervisiÃ³n
I|12. Glosario
I|13. Control documental y registro de versiones
I|Anexo A. Matriz de campos del inventario
I|Anexo B. Ejemplo de importaciÃ³n JSON
I|Anexo C. Matriz de permisos
I|Anexo D. Checklist de verificaciÃ³n
I|Anexo E. Estructura de datos de referencia
I|Anexo F. Registro de cambios
[[ENDINDEX]]

> IMPORTANTE: Este manual es una guÃ­a operativa de apoyo para el uso del mÃ³dulo. El documento controlado del Sistema de GestiÃ³n es **IT 07-01 Rev. 0 â€” Equipos e instrumentos**. Ante cualquier diferencia, prevalece el instructivo aprobado y las decisiones del responsable de Calidad.

[[PAGEBREAK]]

# 1. PropÃ³sito, alcance y uso del manual

## 1.1 Objetivo

El mÃ³dulo **Equipos e Instrumentos** centraliza el inventario, los mantenimientos, las calibraciones y los ensayos de los equipos utilizados en las plantas de **GRUPO FALPAT SRL**. Su finalidad es asegurar que cada equipo estÃ© identificado, que su estado sea visible y que cada control quede firmado, documentado y auditado.

Este manual explica cÃ³mo usar el mÃ³dulo en la operaciÃ³n diaria: desde el alta de un equipo hasta la carga de un ensayo, la evaluaciÃ³n de su resultado y la consulta del historial.

## 1.2 Alcance

El mÃ³dulo cubre los siguientes procesos:

- **Inventario:** alta, ediciÃ³n, consulta e importaciÃ³n de equipos identificados con el cÃ³digo `MED-01` del FO 07-01.
- **Mantenimiento de Instrumentos:** calibraciones, mantenimientos preventivos, mantenimientos correctivos y chequeos de sensores.
- **Pruebas / Ensayos:** ensayos de **Peso** y **PresiÃ³n**, con cÃ¡lculo de desviaciÃ³n y evaluaciÃ³n **Apto / No apto** segÃºn la tolerancia del equipo.
- **Trazabilidad:** firma del usuario, firma del responsable, historial de registros y auditorÃ­a de cambios.

Quedan fuera de este mÃ³dulo:

- el registro de **humedad** de Ã¡ridos y mezclas;
- el registro de **probetas** de hormigÃ³n;
- la **cocina** o cualquier otro ensayo que no sea Peso o PresiÃ³n;
- el almacenamiento fÃ­sico de los certificados y documentos de respaldo.

> INFO: La humedad se registra en el laboratorio para corregir el agua de la mezcla y las probetas se registran en el laboratorio. Este mÃ³dulo no reemplaza esos registros.

## 1.3 Documento de referencia y vigencia

| Campo | Valor |
|-------|-------|
| Empresa | GRUPO FALPAT SRL |
| MÃ³dulo | Equipos e Instrumentos |
| VersiÃ³n del manual | 3.0 |
| Fecha de emisiÃ³n | 03/12/2026 |
| Documento de referencia | IT 07-01 Rev. 0 â€” Equipos e instrumentos |
| Formulario de inventario | FO 07-01 â€” Listado de equipos e instrumentos |
| ClasificaciÃ³n | Uso interno / CapacitaciÃ³n |
| Estado | Vigente para operaciÃ³n y capacitaciÃ³n |

> IMPORTANTE: Si el instructivo IT 07-01 Rev. 0 o el FO 07-01 cambian, este manual debe revisarse. No modificar cÃ³digos, tolerancias ni criterios sin la aprobaciÃ³n del responsable de Calidad.

## 1.4 Convenciones de lectura

| ConvenciÃ³n | Significado |
|------------|-------------|
| `MED-01` | CÃ³digo de equipo del FO 07-01. Es Ãºnico en el inventario. |
| `M-xxx` | CÃ³digo automÃ¡tico de un mantenimiento. |
| `P-xxx` | CÃ³digo automÃ¡tico de una prueba o ensayo. |
| **Obligatorio** | El sistema no permite guardar si el campo estÃ¡ vacÃ­o o es invÃ¡lido. |
| **Completar** | No bloquea el guardado, pero es necesario para identificar el equipo segÃºn el FO 07-01. |
| **Apto** | El resultado estÃ¡ dentro de la tolerancia admitida. |
| **No apto** | El resultado estÃ¡ fuera de tolerancia. El equipo queda fuera de servicio. |
| **NO USAR** | Etiqueta visible en el historial cuando un ensayo No apto deja el equipo fuera de servicio. |
| **Registro** | Mantenimiento o ensayo cargado en el mÃ³dulo. |
| **AuditorÃ­a** | Detalle de quiÃ©n cambiÃ³ un dato, quÃ© valor habÃ­a antes y quÃ© valor quedÃ³. |

## 1.5 Perfiles, roles y permisos

En el sistema conviven dos conceptos distintos:

- **Rol de usuario:** `Admin` o `Usuario`. Se administra desde **Usuarios** (`/admin`).
- **Responsable:** perfil funcional del usuario. Se asigna en **Usuarios** y se usa en la firma y en los permisos del catÃ¡logo de equipos.

| Perfil / responsable | Puede consultar | Alta / ediciÃ³n de equipos | Importar FO 07-01 | Cargar mantenimientos o ensayos |
|----------------------|-----------------|---------------------------|-------------------|---------------------------------|
| Admin | SÃ­ | SÃ­ | SÃ­ | SÃ­ |
| Laboratorio | SÃ­ | SÃ­ | No | SÃ­ |
| Jefe de planta | SÃ­ | SÃ­ | No | SÃ­ |
| Asesor tÃ©cnico | SÃ­ | SÃ­ | No | SÃ­ |
| Mantenimiento | SÃ­ | No | No | SÃ­ |
| Responsable del SGC | SÃ­ | No | No | SÃ­ |
| AdministraciÃ³n | SÃ­ | No | No | SÃ­ |
| Usuario sin responsable | SÃ­ | No | No | SÃ­, con firma incompleta |

> IMPORTANTE: La pantalla puede mostrar botones de ediciÃ³n o importaciÃ³n a usuarios sin permiso. El servidor valida el permiso y rechaza la operaciÃ³n con un error. Si aparece un error de permisos, solicitar la asignaciÃ³n del responsable a la AdministraciÃ³n.

> INFO: El campo **responsable** no es un rol de Firebase. Es un dato del perfil del usuario que se usa para firmar y para habilitar el alta y la ediciÃ³n de equipos.

## 1.6 Requisitos previos

Antes de operar el mÃ³dulo en producciÃ³n, verificar:

1. Que cada usuario tenga su cuenta personal y su **responsable** asignado en **Usuarios**.
2. Que exista al menos un usuario **Admin** para la administraciÃ³n del sistema.
3. Que se haya recibido el **FO 07-01 vigente** con los cÃ³digos `MED-01` aprobados.
4. Que las **tolerancias** de cada equipo estÃ©n definidas y aprobadas por Calidad.
5. Que se haya definido la carpeta o repositorio donde se archivan los certificados, informes y evidencias.
6. Que estÃ© confirmada la clasificaciÃ³n de los equipos que generan dudas, en particular **Balanza UTEST**.
7. Que los usuarios hayan recibido la capacitaciÃ³n de este manual y del flujo de **No apto**.

> INFO: Para capacitaciÃ³n o prueba funcional se puede usar el entorno local con `npm run dev:ei`. Ese entorno trabaja con una base falsa en memoria y usuarios de prueba; no debe usarse para carga real.

# 2. Acceso y navegaciÃ³n

## 2.1 Ingreso al mÃ³dulo

1. Abrir el sistema en el navegador.
2. Iniciar sesiÃ³n con la cuenta personal asignada por la AdministraciÃ³n.
3. En el menÃº lateral, entrar por **Utilidades â†’ Equipos e Instrumentos**.
4. Verificar que la barra superior muestre el contexto **Equipos e Instrumentos**.

La ruta directa es `/equipos-instrumentos`. Si la sesiÃ³n no estÃ¡ iniciada, el sistema redirige a `/login`.

> IMPORTANTE: Cada persona debe usar su propio usuario. La firma de los registros y la auditorÃ­a dependen de la sesiÃ³n activa. No compartir credenciales.

## 2.2 Estructura de la pantalla

La pantalla principal se organiza de arriba hacia abajo:

1. **Encabezado del mÃ³dulo:** tÃ­tulo, subtÃ­tulo y aviso de que los datos estÃ¡n en Firestore.
2. **Indicadores KPI:** cuatro tarjetas con el resumen del inventario y de los registros.
3. **PestaÃ±as de trabajo:** Inventario, Mantenimiento y Pruebas / Ensayos.
4. **Panel de la pestaÃ±a activa:** tabla de inventario o formulario de carga.
5. **Historial de registros:** tabla comÃºn de mantenimientos y ensayos, con bÃºsqueda, filtro y auditorÃ­a.

> INFO: Las pestaÃ±as no recargan la pÃ¡gina. Al cambiar de pestaÃ±a se muestra el panel correspondiente sin perder la sesiÃ³n.

## 2.3 Barra superior y menÃº lateral

| Elemento | FunciÃ³n |
|----------|---------|
| MenÃº mÃ³vil | Abre o cierra el menÃº lateral en pantallas pequeÃ±as. |
| Ruta de contexto | Indica la ubicaciÃ³n actual dentro del sistema. |
| Buscador rÃ¡pido | Abre la paleta de comandos con `Ctrl+K` o `âŒ˜K` para navegar a otras secciones. |
| Acciones rÃ¡pidas | Accesos a VehÃ­culo o Service, segÃºn el rol y la pÃ¡gina. |
| Reloj | Muestra la fecha y la hora actual. |
| MenÃº lateral | Agrupa Dashboard, VehÃ­culos, Service, Centros, Empleados, utilidades y administraciÃ³n. |
| BotÃ³n de colapso | Reduce el menÃº lateral para ganar espacio de trabajo. |
| Tarjeta de usuario | Muestra el nombre, el rol y la opciÃ³n de cerrar sesiÃ³n. |

La secciÃ³n **Equipos e Instrumentos** aparece dentro de **Utilidades** y queda resaltada cuando estÃ¡ activa.

## 2.4 Indicadores KPI

| Indicador | QuÃ© cuenta | CÃ³mo interpretarlo |
|-----------|------------|--------------------|
| Equipos | Total de documentos del inventario. | Debe coincidir con el listado FO 07-01 vigente. |
| Fuera de servicio | Equipos con estado `fuera de servicio`. | Requiere revisiÃ³n y liberaciÃ³n antes de volver a usar. |
| Registros | Total de mantenimientos y ensayos cargados. | Es el volumen histÃ³rico del mÃ³dulo. |
| No aptos vigentes | Ensayos con estado `No apto` y registro activo. | Mientras sea mayor que cero, hay equipos que no deben usarse. |

> IMPORTANTE: Un ensayo **Apto** nuevo no borra un **No apto** anterior. Mientras el No apto siga activo, el equipo permanece fuera de servicio y el KPI lo sigue contando. La vuelta a servicio se explica en la secciÃ³n 6.7.

## 2.5 CatÃ¡logos y valores maestros

Estos valores alimentan los selectores y las validaciones del mÃ³dulo:

| CatÃ¡logo | Valores actuales | DÃ³nde se usa |
|----------|------------------|--------------|
| Plantas | LujÃ¡n Â· Campana | Alta y ediciÃ³n de equipos. |
| Sectores | Laboratorio Â· Balanza | Alta y ediciÃ³n de equipos. |
| Tipos de control | CalibraciÃ³n Â· Mantenimiento Preventivo Â· Mantenimiento Correctivo Â· Chequeo de sensores | Formulario de mantenimiento. |
| Pruebas | Peso Â· PresiÃ³n | Formulario de ensayos y pruebas permitidas del equipo. |
| Periodicidad | 1 Â· 7 Â· 30 Â· 90 Â· 180 Â· 365 dÃ­as | Mantenimientos y ensayos. |
| Estados de equipo | en uso Â· fuera de servicio | Inventario y estado operativo. |
| Acciones tomadas | RecalibraciÃ³n Â· Ajuste Â· ReparaciÃ³n Â· ReposiciÃ³n Â· ObservaciÃ³n / seguimiento Â· Otro | Respuesta a un resultado No apto. |
| Responsables | Laboratorio Â· Jefe de planta Â· Mantenimiento Â· Responsable del SGC Â· Asesor tÃ©cnico Â· AdministraciÃ³n | Perfil del usuario; no es un selector del formulario. |
| Tolerancia | Definida por equipo | EvaluaciÃ³n Apto / No apto. |

> INFO: No existe un catÃ¡logo global de tolerancias. La tolerancia se configura en cada equipo y se copia al registro en el momento del ensayo. Cambiar la tolerancia despuÃ©s no recalcula los registros anteriores.

## 2.6 Tema visual

El botÃ³n flotante de tema permite elegir entre **Pro**, **Claro**, **Industrial** y **Auto**. La preferencia se guarda en el navegador y no afecta los datos del mÃ³dulo.

# 3. Flujo general del mÃ³dulo

## 3.1 Las tres pestaÃ±as de trabajo

| PestaÃ±a | Para quÃ© sirve | Resultado esperado |
|---------|----------------|--------------------|
| Inventario | Identificar los equipos y mantener sus datos maestros. | Equipo creado o actualizado, con cÃ³digo Ãºnico y pruebas permitidas. |
| Mantenimiento | Registrar calibraciones, preventivos, correctivos y chequeos. | Mantenimiento firmado, con documentos y prÃ³ximo control. |
| Pruebas / Ensayos | Registrar un ensayo de Peso o PresiÃ³n. | Resultado con desviaciÃ³n, estado Apto / No apto y acciÃ³n si corresponde. |

[[FIG:flujo]]

## 3.2 Inventario de equipos

El inventario es la base del mÃ³dulo. Si un equipo no existe en el inventario, no puede seleccionarse para un mantenimiento o un ensayo. Por eso la carga inicial del FO 07-01 es el primer paso de la puesta en marcha.

La tabla muestra:

- **CÃ³digo:** identificador `MED-01`.
- **Equipo:** nombre y pruebas permitidas.
- **Planta / Sector:** ubicaciÃ³n operativa.
- **Marca y modelo:** identificaciÃ³n comercial.
- **NÂ° serie:** identificador del fabricante.
- **Rango / ResoluciÃ³n:** capacidad y unidad mÃ­nima de medida.
- **Tolerancia:** porcentaje admitido para la evaluaciÃ³n.
- **Estado:** en uso o fuera de servicio.
- **Responsable:** Ãºltima firma de creaciÃ³n o ediciÃ³n.
- **Acciones:** AuditorÃ­a y Editar.

## 3.3 Mantenimiento de Instrumentos

El formulario de mantenimiento registra la tarea realizada sobre el equipo. No evalÃºa Apto / No apto; su funciÃ³n es dejar constancia del control, la evidencia y el prÃ³ximo vencimiento.

Los tipos disponibles son:

- **CalibraciÃ³n**
- **Mantenimiento Preventivo**
- **Mantenimiento Correctivo**
- **Chequeo de sensores**

`CalibraciÃ³n` aparece una sola vez en el selector. No se debe cargar un mantenimiento correctivo como si fuera una calibraciÃ³n.

## 3.4 Pruebas / Ensayos

El formulario de ensayos registra el valor medido y el valor de referencia o patrÃ³n. El sistema calcula la desviaciÃ³n y decide el estado:

- **Peso:** para balanzas y bÃ¡sculas, con pesa patrÃ³n.
- **PresiÃ³n:** para prensas.

El resultado puede ser **Apto** o **No apto**. Un No apto exige acciÃ³n tomada, evaluaciÃ³n de los ensayos afectados y, si corresponde, nÃºmero de no conformidad.

## 3.5 Historial de registros

El historial es comÃºn para mantenimientos y ensayos. Muestra:

| Columna | Contenido |
|---------|-----------|
| CÃ³digo | `M-xxx` o `P-xxx`, generado automÃ¡ticamente. |
| Fecha | Fecha del control o ensayo. |
| Equipo | Nombre del equipo asociado. |
| Tipo | Tipo de mantenimiento o prueba, con el origen. |
| Resultado | Valor medido, referencia y desviaciÃ³n en ensayos; guion en mantenimientos. |
| PrÃ³ximo control | Fecha calculada y dÃ­as restantes entre parÃ©ntesis. |
| Estado | Apto o No apto en ensayos; en mantenimientos no aplica. |
| Creado por | Usuario y responsable que firmaron el registro. |
| Acciones | AuditorÃ­a del registro. |

> INFO: El historial muestra los dÃ­as restantes del prÃ³ximo control. Un nÃºmero negativo indica que la fecha ya pasÃ³ y cero indica que vence hoy. No se usa un semÃ¡foro de color separado: el estado **Apto / No apto** se refiere al resultado tÃ©cnico, no a la fecha.

## 3.6 BÃºsqueda y filtros

| SecciÃ³n | BÃºsqueda | Filtros |
|---------|----------|---------|
| Inventario | CÃ³digo, nombre, marca o nÃºmero de serie. | Planta, sector y estado. |
| Historial | CÃ³digo, equipo, tipo, falla o resultado. | Estado Apto / No apto. |

La bÃºsqueda se aplica mientras se escribe. Para limpiar un filtro, seleccionar la opciÃ³n **Todas** o **Todos**.

# 4. Inventario de equipos

## 4.1 Consulta del inventario

1. Entrar a la pestaÃ±a **Inventario**.
2. Usar la bÃºsqueda o los filtros de planta, sector y estado.
3. Revisar que el cÃ³digo, la planta, el sector y las pruebas permitidas sean correctos.
4. Usar **AuditorÃ­a** para ver los cambios de un equipo.
5. Usar **Editar** solo si el usuario tiene permiso y existe una justificaciÃ³n.

> IMPORTANTE: La columna **Responsable** del inventario muestra la Ãºltima firma de creaciÃ³n o ediciÃ³n. No es el responsable funcional asignado en el perfil del usuario.

## 4.2 Alta de equipo

1. En **Inventario**, presionar **Nuevo equipo**.
2. Completar los datos del equipo.
3. Marcar las **Pruebas permitidas** que correspondan.
4. Presionar **Guardar**.
5. Verificar el mensaje de confirmaciÃ³n y que el equipo aparezca en la tabla.

| Campo | DescripciÃ³n | Obligatorio |
|-------|-------------|-------------|
| CÃ³digo FO 07-01 | CÃ³digo `MED-01`, Ãºnico en el inventario. | SÃ­ |
| Nombre | Nombre del equipo segÃºn el FO 07-01. | SÃ­ |
| Planta | LujÃ¡n o Campana. | SÃ­ |
| Sector | Laboratorio o Balanza. | SÃ­ |
| Marca / modelo | IdentificaciÃ³n comercial del equipo. | Completar |
| NÂ° de serie | Identificador del fabricante. | Completar |
| Rango | Capacidad o rango de mediciÃ³n. | Completar |
| ResoluciÃ³n | Unidad mÃ­nima medible. | Completar |
| Tolerancia | Diferencia mÃ¡xima aceptable, expresada en porcentaje. | SÃ­ |
| Estado | en uso o fuera de servicio. | SÃ­ |
| Pruebas permitidas | Peso, PresiÃ³n o ambas, segÃºn el equipo. | Configurar siempre |

> IMPORTANTE: El servidor bloquea el guardado si falta el cÃ³digo, el nombre, la planta, el sector, la tolerancia o el estado. La marca, el nÃºmero de serie, el rango y la resoluciÃ³n no bloquean el guardado, pero son obligatorios para identificar el equipo segÃºn el FO 07-01. Un inventario con esos campos vacÃ­os no se considera completo.

> INFO: Un cÃ³digo repetido se rechaza con un conflicto. No usar el mismo `MED-01` para dos equipos ni cambiar el cÃ³digo de un equipo existente para â€œliberarâ€ el anterior.

## 4.3 EdiciÃ³n de equipo

1. Localizar el equipo en el inventario.
2. Presionar **Editar**.
3. Corregir Ãºnicamente los datos necesarios.
4. Guardar y verificar la auditorÃ­a.

Al guardar, el sistema conserva el identificador del equipo, actualiza solo los campos modificados y registra una entrada de auditorÃ­a por cada cambio. La ediciÃ³n no elimina el historial anterior.

> IMPORTANTE: La ediciÃ³n del inventario estÃ¡ reservada a Admin y a los responsables Laboratorio, Jefe de planta y Asesor tÃ©cnico. Si el botÃ³n aparece pero el servidor rechaza la operaciÃ³n, solicitar el permiso correspondiente.

## 4.4 Reglas de identificaciÃ³n y cÃ³digos

- El cÃ³digo `MED-01` es la clave de identificaciÃ³n del equipo y debe coincidir con el FO 07-01.
- El cÃ³digo no se debe reutilizar ni reciclar para otro equipo.
- El nombre debe ser suficientemente claro para distinguir el equipo en el historial.
- La planta y el sector deben reflejar la ubicaciÃ³n operativa real.
- La marca, el modelo, el nÃºmero de serie, el rango y la resoluciÃ³n deben completarse con la informaciÃ³n del fabricante o del FO 07-01.
- La tolerancia debe estar aprobada por Calidad antes de cargar ensayos.

## 4.5 Pruebas permitidas por equipo

Las pruebas permitidas se configuran en el equipo y condicionan el selector del formulario de ensayos.

| Equipo | Prueba esperada | Regla |
|--------|-----------------|-------|
| Balanza / bÃ¡scula | Peso | Usar pesa patrÃ³n. |
| Balanza UTEST | Peso | Configurada como balanza. Confirmar si en realidad es una prensa antes de cargar ensayos. |
| Prensa / Cosacob | PresiÃ³n | El sistema fuerza PresiÃ³n cuando el nombre contiene â€œprensaâ€ o â€œcosacobâ€. |
| Dosificadora, termÃ³metro, cono, tamiz | No corresponde Peso ni PresiÃ³n | Usar el equipo para inventario y mantenimiento; no cargar ensayos de este mÃ³dulo. |

> IMPORTANTE: Si un equipo no tiene pruebas configuradas, la interfaz puede ofrecer Peso y PresiÃ³n, pero el servidor solo acepta Peso por defecto. Para evitar rechazos, configurar siempre las pruebas permitidas en el inventario.

> INFO: La clasificaciÃ³n de **Balanza UTEST** debe confirmarse con Calidad. Si se trata de una prensa, corregir el equipo y sus pruebas antes de continuar.

## 4.6 ImportaciÃ³n del FO 07-01

La importaciÃ³n permite cargar o actualizar varios equipos en una sola operaciÃ³n. EstÃ¡ reservada al rol **Admin**.

> IMPORTANTE: La importaciÃ³n actual no sube un archivo Excel. Se abre un cuadro de texto y se pega un arreglo JSON con las claves exactas que se indican en el Anexo B.

1. Presionar **Importar FO 07-01**.
2. Pegar el arreglo JSON.
3. Confirmar.
4. Leer el resultado: creados, actualizados y errores.
5. Revisar el inventario y la auditorÃ­a de los equipos importados.

Comportamiento de la importaciÃ³n:

- Si el cÃ³digo ya existe, el equipo se actualiza.
- Si el cÃ³digo no existe, se crea.
- Si una fila tiene un error, se informa en el resultado y las filas anteriores no se revierten.
- El resultado muestra la cantidad de errores, pero no el detalle en pantalla. Si hay errores, revisar el JSON y volver a intentar solo las filas corregidas.
- Evitar cÃ³digos repetidos dentro del mismo lote.

> INFO: El FO 07-01 suele recibirse en Excel. Antes de importar, convertir el listado a JSON con las claves exactas. No usar â€œserieâ€ o â€œmarca/modeloâ€ como nombres de clave: el sistema espera `numeroSerie` y `marcaModelo`.

## 4.7 VerificaciÃ³n posterior a la importaciÃ³n

DespuÃ©s de importar:

1. Verificar que la cantidad de equipos coincida con el FO 07-01.
2. Revisar que no haya cÃ³digos duplicados.
3. Confirmar planta, sector, marca, serie, rango, resoluciÃ³n y tolerancia.
4. Revisar las pruebas permitidas de cada equipo.
5. Consultar la auditorÃ­a de los primeros equipos creados o actualizados.
6. Corregir por ediciÃ³n los datos faltantes o mal cargados.

# 5. Mantenimiento de Instrumentos

## 5.1 CuÃ¡ndo usar este formulario

Usar **Mantenimiento** para registrar:

- una calibraciÃ³n interna o externa;
- un mantenimiento preventivo;
- un mantenimiento correctivo;
- un chequeo de sensores.

No usar este formulario para registrar un ensayo de Peso o PresiÃ³n. Los ensayos van en **Pruebas / Ensayos**.

## 5.2 Carga paso a paso

1. Entrar a la pestaÃ±a **Mantenimiento**.
2. Seleccionar el **Equipo**.
3. Seleccionar el **Tipo de control**.
4. Cargar la **Fecha** real del control.
5. Seleccionar la **Periodicidad**.
6. Escribir los nombres de los **Documentos** separados por coma.
7. Si es una calibraciÃ³n externa, marcar el casillero y cargar el laboratorio.
8. Si es un mantenimiento correctivo, completar falla, causa, quÃ© se hizo y fecha de vuelta a servicio.
9. Presionar **Guardar mantenimiento**.
10. Verificar el registro en el historial y revisar el prÃ³ximo control.

## 5.3 Campos y obligatoriedad

| Campo | DescripciÃ³n | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo al que se le realizÃ³ el control. | SÃ­ |
| Tipo de control | CalibraciÃ³n, preventivo, correctivo o chequeo de sensores. | SÃ­ |
| Fecha | Fecha real del control. | SÃ­ |
| Periodicidad | Frecuencia del control en dÃ­as. | SÃ­ |
| Documentos | Nombres de certificados, informes o evidencias, separados por coma. | SÃ­, al menos uno |
| CalibraciÃ³n externa | Indica que el control lo realizÃ³ un laboratorio externo. | SegÃºn el caso |
| Laboratorio calibrador | Nombre del laboratorio que emitiÃ³ la calibraciÃ³n. | SÃ­, si es externa |
| Falla detectada | DescripciÃ³n de la falla. | SÃ­, en correctivo |
| Causa | Causa raÃ­z o probable. | SÃ­, en correctivo |
| QuÃ© se hizo | AcciÃ³n correctiva realizada. | SÃ­, en correctivo |
| Fecha de vuelta a servicio | Fecha en que el equipo volviÃ³ a estar operativo. | SÃ­, en correctivo |

> IMPORTANTE: El sistema exige al menos un documento de respaldo. El campo guarda los nombres, no los archivos. La existencia fÃ­sica o digital del documento debe verificarse por fuera del mÃ³dulo.

## 5.4 Mantenimiento correctivo

El mantenimiento correctivo se usa cuando el equipo presentÃ³ una falla y fue intervenido.

AdemÃ¡s de los campos comunes, exige:

- **Falla detectada:** quÃ© ocurriÃ³.
- **Causa:** por quÃ© ocurriÃ³ o cuÃ¡l es la causa probable.
- **QuÃ© se hizo:** reparaciÃ³n, ajuste, reemplazo u otra acciÃ³n.
- **Fecha de vuelta a servicio:** fecha real de retorno.

> IMPORTANTE: Un mantenimiento correctivo no cambia automÃ¡ticamente el estado del equipo. Si existe un ensayo No apto activo, el equipo sigue fuera de servicio hasta que se cierre ese registro y se libere con evidencia.

## 5.5 CalibraciÃ³n externa

1. Seleccionar el tipo **CalibraciÃ³n**.
2. Marcar **CalibraciÃ³n externa**.
3. Cargar el nombre del **Laboratorio calibrador**.
4. Adjuntar el nombre del certificado en **Documentos**.
5. Guardar.

> INFO: Si el casillero de calibraciÃ³n externa estÃ¡ marcado y el laboratorio queda vacÃ­o, el sistema rechaza el guardado.

## 5.6 Periodicidad y prÃ³ximo control

La **periodicidad** es la cantidad de dÃ­as que deben transcurrir hasta el prÃ³ximo control. El sistema calcula:

`PrÃ³ximo control = Fecha del control + Periodicidad`

Ejemplo: un control del 03/12/2026 con periodicidad de 90 dÃ­as genera un prÃ³ximo control el 03/03/2027.

> IMPORTANTE: La periodicidad se elige de la lista permitida: 1, 7, 30, 90, 180 o 365 dÃ­as. No se ingresa un valor libre.

# 6. Pruebas y ensayos

## 6.1 Alcance de Peso y PresiÃ³n

| Prueba | Equipos | Referencia |
|--------|---------|------------|
| Peso | Balanzas y bÃ¡sculas. | Pesa patrÃ³n. |
| PresiÃ³n | Prensas. | ManÃ³metro o patrÃ³n de presiÃ³n. |

No se cargan ensayos de Humedad, Probetas, Cocina ni otros tipos en este mÃ³dulo.

## 6.2 Carga paso a paso

1. Entrar a la pestaÃ±a **Pruebas / Ensayos**.
2. Seleccionar el **Equipo**.
3. Verificar que la **Prueba** seleccionada sea la que corresponde al equipo.
4. Cargar la **Fecha** del ensayo.
5. Seleccionar la **Periodicidad**.
6. Escribir los nombres de los **Documentos** separados por coma.
7. Cargar el **Resultado** medido.
8. Cargar la **Referencia / patrÃ³n**.
9. Si el resultado es No apto, completar la acciÃ³n tomada y la evaluaciÃ³n de ensayos.
10. Si el equipo afectÃ³ el producto, marcar el casillero y cargar el nÃºmero de no conformidad.
11. Presionar **Guardar ensayo**.
12. Leer el mensaje: si fue No apto, el sistema informa que el equipo quedÃ³ marcado **NO USAR**.

## 6.3 Campos y obligatoriedad

| Campo | DescripciÃ³n | Obligatorio |
|-------|-------------|-------------|
| Equipo | Equipo utilizado en el ensayo. | SÃ­ |
| Prueba | Peso o PresiÃ³n, segÃºn las pruebas permitidas del equipo. | SÃ­ |
| Fecha | Fecha real del ensayo. | SÃ­ |
| Periodicidad | Frecuencia del ensayo en dÃ­as. | SÃ­ |
| Documentos | Nombres de certificados, planillas o evidencias, separados por coma. | SÃ­, al menos uno |
| Resultado | Valor medido en el ensayo. | SÃ­ |
| Referencia / patrÃ³n | Valor esperado de la pesa o patrÃ³n. | SÃ­ |
| DesviaciÃ³n | CÃ¡lculo automÃ¡tico del sistema. | AutomÃ¡tico |
| Estado | Apto o No apto segÃºn la tolerancia del equipo. | AutomÃ¡tico |
| AcciÃ³n tomada | AcciÃ³n realizada si el resultado es No apto. | SÃ­, si es No apto |
| EvaluaciÃ³n de ensayos | Ensayos realizados desde el Ãºltimo control vÃ¡lido. | SÃ­, si es No apto |
| AfectÃ³ el producto | Indica si el resultado pudo impactar en el producto. | SegÃºn el caso |
| NÂ° de no conformidad | NÃºmero de la NC PG 06. | SÃ­, si afectÃ³ el producto |

> IMPORTANTE: El campo **Documentos** es obligatorio. Si no se carga al menos un nombre, el sistema no permite guardar el ensayo. No se debe inventar un nombre: debe corresponder a una evidencia real.

## 6.4 CÃ¡lculo de la desviaciÃ³n

El sistema calcula la desviaciÃ³n con la siguiente fÃ³rmula:

`DesviaciÃ³n (%) = |Resultado âˆ’ Referencia| / |Referencia| Ã— 100`

La referencia debe ser distinta de cero. La desviaciÃ³n se redondea a dos decimales.

> INFO: La tolerancia se expresa en porcentaje y se toma del equipo seleccionado. No se carga en el formulario de ensayos.

## 6.5 Criterio Apto / No apto

[[FIG:apto]]

| CondiciÃ³n | Estado | Consecuencia |
|-----------|--------|--------------|
| DesviaciÃ³n menor o igual a la tolerancia | Apto | El equipo cumple el criterio del ensayo. |
| DesviaciÃ³n mayor a la tolerancia | No apto | El equipo no cumple. Exige acciÃ³n y evaluaciÃ³n. |
| Referencia igual a cero o vacÃ­a | Sin calcular | El sistema no permite guardar. |
| Resultado o referencia faltante | Sin calcular | El sistema no permite guardar. |

> IMPORTANTE: El estado Apto / No apto se calcula con la tolerancia vigente del equipo al momento del ensayo. Si la tolerancia del equipo cambia despuÃ©s, los registros anteriores conservan la tolerancia con la que fueron evaluados.

## 6.6 AcciÃ³n tomada y evaluaciÃ³n de ensayos

Cuando el resultado es **No apto**, el sistema exige:

- una **acciÃ³n tomada**;
- una **evaluaciÃ³n de los ensayos** realizados desde el Ãºltimo control vÃ¡lido;
- el **nÃºmero de no conformidad** si el producto fue afectado.

| AcciÃ³n tomada | CuÃ¡ndo usarla |
|---------------|---------------|
| RecalibraciÃ³n | El equipo requiere ajuste metrolÃ³gico por desvÃ­o. |
| Ajuste | Se realiza una correcciÃ³n operativa o mecÃ¡nica menor. |
| ReparaciÃ³n | Existe una falla o desgaste que requiere intervenciÃ³n tÃ©cnica. |
| ReposiciÃ³n | El equipo o componente no es recuperable o confiable. |
| ObservaciÃ³n / seguimiento | Se define monitoreo o verificaciÃ³n adicional. |
| Otro | La acciÃ³n no encaja en las anteriores; debe quedar detallada en la evidencia. |

> IMPORTANTE: La acciÃ³n tomada debe escribirse exactamente como figura en la lista. Si se escribe una frase libre, el sistema puede rechazar el guardado. Usar una de las opciones indicadas.

La **evaluaciÃ³n de ensayos** debe indicar quÃ© ensayos o registros se revisaron desde el Ãºltimo control vÃ¡lido y cuÃ¡l fue el impacto. Ejemplo: â€œSe revisaron las probetas del 20/11/2026 y la dosificaciÃ³n del turno maÃ±ana; no se detectÃ³ producto afectado.â€

## 6.7 No apto, NO USAR y vuelta a servicio

Un resultado **No apto**:

- marca el registro como No apto;
- marca el equipo como **fuera de servicio**;
- muestra la etiqueta **NO USAR** en el historial;
- incrementa el KPI de No aptos vigentes.

Procedimiento recomendado:

1. Identificar y separar fÃ­sicamente el equipo.
2. Colocar la etiqueta **NO USAR**.
3. Informar al responsable de Calidad y al responsable del sector.
4. Completar la acciÃ³n tomada y la evaluaciÃ³n de ensayos.
5. Si el producto fue afectado, registrar la no conformidad PG 06.
6. Corregir la causa y verificar el equipo.
7. Realizar un nuevo control o ensayo con evidencia.
8. El responsable de **Laboratorio** (o Admin) presiona **Liberar** en el registro No apto, cargando la evidencia (nuevo ensayo/calibraci?n aprobado o link).
9. Confirmar que el equipo volvi? a **en uso** antes de usarlo.

> IMPORTANTE: Cargar un ensayo nuevo con resultado Apto no rehabilita el equipo por s? solo. Mientras el registro No apto siga activo, el equipo contin?a fuera de servicio y el KPI lo sigue contando. Para volver a servicio, el responsable de Laboratorio o Admin debe usar **Liberar** y registrar la evidencia aprobada; la acci?n queda auditada.

> INFO: El historial no ofrece edici?n libre de registros. La liberaci?n se hace con **Liberar** (requiere evidencia) y queda auditada. No crear un registro duplicado para ocultar el anterior.

## 6.8 Ejemplos de cÃ¡lculo

| Resultado | Referencia | Tolerancia | DesviaciÃ³n | Estado |
|-----------|------------|------------|------------|--------|
| 20,0 | 20,5 | 0,10 % | 2,44 % | No apto |
| 20,5 | 20,5 | 0,10 % | 0,00 % | Apto |
| 1001,0 | 1000,0 | 1,00 % | 0,10 % | Apto |
| 1001,1 | 1000,0 | 1,00 % | 0,11 % | No apto |

> INFO: La comparaciÃ³n es â€œmenor o igualâ€. Una desviaciÃ³n exactamente igual a la tolerancia se considera Apto.

# 7. Reglas por equipo y sector

## 7.1 Balanzas y bÃ¡sculas

Las balanzas y bÃ¡sculas se controlan con ensayos de **Peso** usando una pesa patrÃ³n. La tolerancia debe estar definida por Calidad y cargada en el equipo antes del ensayo.

## 7.2 Balanza UTEST

La Balanza UTEST estÃ¡ configurada como **Balanza / Peso**. Antes de cargar ensayos, confirmar con Calidad que el equipo es realmente una balanza y no una prensa. Si se confirma que es una prensa, corregir el inventario y las pruebas permitidas.

## 7.3 Prensas

Las prensas se controlan con ensayos de **PresiÃ³n**. El sistema fuerza la prueba de PresiÃ³n cuando el nombre del equipo contiene â€œprensaâ€ o â€œcosacobâ€.

## 7.4 Sector Balanza/Planta

El sector **Balanza** puede cargar mantenimientos y ensayos de Peso con pesa patrÃ³n. Verificar que el equipo estÃ© identificado con el cÃ³digo correcto y que la pesa patrÃ³n utilizada estÃ© indicada en la evidencia.

## 7.5 Sector Laboratorio

El sector **Laboratorio** permite mantenimientos y ensayos segÃºn las pruebas permitidas del equipo. No cargar Peso o PresiÃ³n en equipos que no correspondan.

## 7.6 Humedad, probetas y cocina

Estos registros no forman parte del mÃ³dulo:

- **Humedad:** se registra en el laboratorio para corregir el agua de la mezcla.
- **Probetas:** se registran en el laboratorio.
- **Cocina:** no es una prueba de este mÃ³dulo.

> INFO: Si se necesita controlar estos procesos, debe definirse un mÃ³dulo o registro especÃ­fico. No forzar su carga como Peso o PresiÃ³n.

## 7.7 CalibraciÃ³n

**CalibraciÃ³n** es un tipo de mantenimiento, no una prueba. Aparece una sola vez en el selector de tipo de control. Para calibraciones externas, marcar el casillero y cargar el laboratorio.

# 8. DocumentaciÃ³n, auditorÃ­a y trazabilidad

## 8.1 Documentos de respaldo

Cada mantenimiento y cada ensayo exige al menos un documento de respaldo. El campo guarda **nombres**, separados por coma. Ejemplo:

`MED-001_calibracion_2026-12-03.pdf, certificado_laboratorio.pdf`

Recomendaciones:

- Usar nombres claros, con cÃ³digo de equipo, tipo de control y fecha.
- No usar comas dentro del nombre del archivo.
- Verificar que el documento exista en la carpeta o repositorio definido.
- Para calibraciÃ³n externa, nombrar el certificado del laboratorio.
- Para ensayos de Peso, nombrar la planilla o certificado de la pesa patrÃ³n.
- Para ensayos de PresiÃ³n, nombrar el certificado del manÃ³metro o patrÃ³n.

> IMPORTANTE: El mÃ³dulo no sube ni almacena los archivos. Solo guarda los nombres. La conservaciÃ³n, el respaldo y el control de acceso de los documentos se realizan en el repositorio definido por Calidad.

## 8.2 Firma del usuario y responsable

La firma se compone con:

`Nombre del usuario â€” Responsable del perfil`

Ejemplo: `Laboratorio Local â€” Laboratorio`.

Si el responsable no estÃ¡ asignado, la firma queda solo con el nombre del usuario. Por eso es obligatorio completar el campo **Responsable** en **Usuarios** antes de operar.

> IMPORTANTE: La firma se toma de la sesiÃ³n activa. No se puede elegir otro usuario ni otro responsable desde el formulario.

## 8.3 AuditorÃ­a

La auditorÃ­a registra:

| Dato | Contenido |
|------|-----------|
| Campo | Nombre del campo modificado o â€œcreacionâ€. |
| Antes | Valor anterior. |
| DespuÃ©s | Valor nuevo. |
| Por | Usuario y responsable que realizaron el cambio. |
| En | Fecha y hora del cambio. |

Se abre desde el botÃ³n **AuditorÃ­a** del inventario o del historial. La auditorÃ­a no se edita ni se elimina desde la interfaz.

> INFO: Un equipo o registro puede tener varias entradas de auditorÃ­a. La creaciÃ³n genera una entrada y cada ediciÃ³n genera una entrada por campo modificado.

## 8.4 Historial de registros

El historial permite:

- buscar por cÃ³digo, equipo, tipo, falla o resultado;
- filtrar por estado Apto / No apto;
- consultar el prÃ³ximo control y los dÃ­as restantes;
- abrir la auditorÃ­a de cada registro;
- identificar el usuario que firmÃ³.

El historial no elimina registros. Si un dato es incorrecto, debe corregirse con evidencia y auditorÃ­a, no ocultarse con un registro nuevo.

## 8.5 ConservaciÃ³n y retenciÃ³n

La conservaciÃ³n de los documentos y registros debe seguir el procedimiento de Calidad. Como mÃ­nimo:

- mantener los certificados y evidencias en el repositorio definido;
- conservar la trazabilidad entre el registro y el documento;
- no borrar registros ni auditorÃ­a;
- revisar periÃ³dicamente los prÃ³ximos controles;
- asegurar copias de respaldo de la base y de los documentos.

# 9. AdministraciÃ³n y puesta en marcha

## 9.1 Asignar rol y responsable

1. Ingresar a **Usuarios** (`/admin`) con un usuario Admin.
2. Abrir el usuario.
3. Asignar el **Rol**: Admin o Usuario.
4. Asignar el **Responsable**: Laboratorio, Jefe de planta, Mantenimiento, Responsable del SGC, Asesor tÃ©cnico o AdministraciÃ³n.
5. Guardar.
6. Verificar que el usuario vuelva a iniciar sesiÃ³n para tomar los cambios.

> IMPORTANTE: Un usuario sin responsable puede consultar y cargar registros, pero no puede dar de alta ni editar equipos y su firma queda incompleta. Completar el responsable antes de la carga real.

## 9.2 Carga inicial del FO 07-01

1. Obtener el FO 07-01 vigente y aprobado.
2. Revisar que cada equipo tenga cÃ³digo, nombre, planta, sector y tolerancia.
3. Completar marca, modelo, nÃºmero de serie, rango y resoluciÃ³n.
4. Definir las pruebas permitidas de cada equipo.
5. Convertir el listado a JSON con las claves del Anexo B.
6. Importar con un usuario Admin.
7. Revisar el resultado y corregir los errores.
8. Verificar el inventario contra el FO 07-01.

> INFO: No inventar cÃ³digos ni tolerancias para completar la carga. Si falta un dato, solicitar la definiciÃ³n a Calidad.

## 9.3 VerificaciÃ³n de datos

Antes de habilitar la operaciÃ³n diaria, verificar:

- cantidad de equipos;
- cÃ³digos Ãºnicos;
- plantas y sectores;
- pruebas permitidas;
- tolerancias aprobadas;
- responsables de usuario;
- documentos de respaldo;
- clasificaciÃ³n de Balanza UTEST;
- criterio de No apto y vuelta a servicio.

## 9.4 Checklist de puesta en marcha

| VerificaciÃ³n | Estado |
|--------------|--------|
| Usuarios creados y activos | Pendiente |
| Responsable asignado a cada usuario | Pendiente |
| FO 07-01 vigente recibido | Pendiente |
| Inventario importado y revisado | Pendiente |
| Pruebas permitidas configuradas | Pendiente |
| Tolerancias aprobadas por Calidad | Pendiente |
| Repositorio de documentos definido | Pendiente |
| ClasificaciÃ³n de Balanza UTEST confirmada | Pendiente |
| Flujo de No apto y vuelta a servicio capacitado | Pendiente |
| Prueba funcional en entorno local realizada | Pendiente |

# 10. SoluciÃ³n de problemas y mensajes

## 10.1 Validaciones frecuentes

| Mensaje o situaciÃ³n | Causa probable | SoluciÃ³n |
|---------------------|----------------|----------|
| â€œEl cÃ³digo del FO 07-01 es obligatorioâ€ | El campo cÃ³digo estÃ¡ vacÃ­o. | Completar el `MED-01`. |
| â€œYa existe un equipo con ese cÃ³digoâ€ | El cÃ³digo estÃ¡ repetido. | Usar el cÃ³digo Ãºnico del FO 07-01. |
| â€œLa planta debe ser LujÃ¡n o Campanaâ€ | Se seleccionÃ³ o escribiÃ³ un valor invÃ¡lido. | Elegir una planta de la lista. |
| â€œEl sector debe ser Laboratorio o Balanzaâ€ | Se seleccionÃ³ o escribiÃ³ un valor invÃ¡lido. | Elegir un sector de la lista. |
| â€œLa tolerancia debe ser un nÃºmero mayor o igual a ceroâ€ | La tolerancia estÃ¡ vacÃ­a, no es numÃ©rica o es negativa. | Cargar la tolerancia aprobada. |
| â€œAdjuntÃ¡ al menos un certificado o documento de respaldoâ€ | No se cargÃ³ ningÃºn nombre en Documentos. | Cargar al menos un nombre real. |
| â€œLa fecha de control debe estar en formato AAAA-MM-DDâ€ | La fecha estÃ¡ vacÃ­a o mal formada. | Usar el selector de fecha. |
| â€œLa periodicidad no es vÃ¡lidaâ€ | No se seleccionÃ³ una periodicidad permitida. | Elegir 1, 7, 30, 90, 180 o 365 dÃ­as. |
| â€œLa referencia del patrÃ³n debe ser distinto de ceroâ€ | La referencia es cero o estÃ¡ vacÃ­a. | Cargar el valor real del patrÃ³n. |
| â€œLa prueba no corresponde al equipo seleccionadoâ€ | Se eligiÃ³ una prueba no permitida. | Corregir las pruebas permitidas del equipo. |
| â€œLa acciÃ³n tomada es obligatoria cuando da No aptoâ€ | El ensayo es No apto y no se cargÃ³ acciÃ³n. | Seleccionar una acciÃ³n de la lista. |
| â€œEvaluÃ¡ si afectÃ³ los ensayos desde el Ãºltimo controlâ€ | Falta la evaluaciÃ³n de ensayos. | Describir quÃ© se revisÃ³ y el impacto. |
| â€œRegistrÃ¡ la no conformidad (PG 06)â€ | Se marcÃ³ afectaciÃ³n al producto sin NC. | Cargar el nÃºmero de NC. |
| â€œIndicÃ¡ el laboratorio que calibrÃ³â€ | CalibraciÃ³n externa sin laboratorio. | Cargar el laboratorio. |
| â€œLa falla es obligatoria en el mantenimiento correctivoâ€ | Correctivo sin falla. | Completar falla, causa, acciÃ³n y vuelta a servicio. |

## 10.2 Permisos

| SituaciÃ³n | ExplicaciÃ³n | SoluciÃ³n |
|-----------|-------------|----------|
| No puedo dar de alta un equipo | El usuario no es Admin ni tiene responsable Laboratorio, Jefe de planta o Asesor tÃ©cnico. | Solicitar el responsable o el rol adecuado. |
| No puedo importar el FO 07-01 | La importaciÃ³n es solo para Admin. | Pedir a un Admin que realice la importaciÃ³n. |
| El botÃ³n aparece pero la operaciÃ³n falla | La interfaz muestra el botÃ³n, pero el servidor valida el permiso. | Verificar el rol y el responsable. |
| La firma aparece solo con mi nombre | El perfil no tiene responsable asignado. | AdministraciÃ³n debe completar el responsable. |

## 10.3 Problemas de guardado

Si el sistema no guarda:

1. Leer el mensaje del toast rojo en la parte inferior derecha.
2. Revisar los campos obligatorios.
3. Verificar que la fecha y la periodicidad sean vÃ¡lidas.
4. Verificar que los documentos tengan al menos un nombre.
5. Verificar que el equipo exista y que la prueba corresponda.
6. Si el problema persiste, informar a AdministraciÃ³n con el mensaje exacto y el cÃ³digo de equipo.

## 10.4 Preguntas frecuentes

**Â¿Por quÃ© un equipo no aparece en el selector de Mantenimiento o Ensayos?**
Porque no existe en el inventario. Primero debe crearse o importarse.

**Â¿Por quÃ© el selector de prueba no me deja elegir la prueba que necesito?**
Porque el equipo no tiene esa prueba permitida o el sistema fuerza otra prueba por el nombre. Revisar las pruebas permitidas del equipo.

**Â¿DÃ³nde se guarda el PDF del certificado?**
El mÃ³dulo guarda solo el nombre del documento. El archivo debe estar en el repositorio definido por Calidad.

**Â¿Puedo borrar un registro equivocado?**
No desde la interfaz. Los registros se conservan con auditorÃ­a. Coordinar la correcciÃ³n con AdministraciÃ³n.

**Â¿Por quÃ© el equipo sigue NO USAR si ya carguÃ© un ensayo Apto?**
Porque el registro No apto anterior sigue activo. AdministraciÃ³n debe corregirlo o cerrarlo con evidencia para que el equipo vuelva a en uso.

**Â¿QuÃ© significa â€œNo aptos vigentesâ€?**
Es la cantidad de ensayos No aptos que siguen activos. Un equipo con un No apto vigente no debe usarse.

**Â¿Puedo cambiar la tolerancia de un equipo?**
SÃ­, con la aprobaciÃ³n de Calidad. El cambio impacta en los ensayos futuros; los registros anteriores conservan la tolerancia con la que fueron evaluados.

**Â¿CÃ³mo sÃ© si un mantenimiento estÃ¡ vencido?**
En el historial, el prÃ³ximo control muestra la fecha y los dÃ­as restantes. Un nÃºmero negativo indica vencimiento.

# 11. Buenas prÃ¡cticas y control periÃ³dico

## 11.1 Rutina recomendada

| Frecuencia | Tarea |
|------------|-------|
| Antes de cada ensayo | Verificar que el equipo estÃ© en uso, con tolerancia y prueba correctas. |
| En cada carga | Usar la fecha real, cargar documentos reales y revisar el prÃ³ximo control. |
| Diario | Revisar los equipos fuera de servicio y los No aptos vigentes. |
| Semanal | Revisar prÃ³ximos controles de los equipos de laboratorio y balanza. |
| Mensual | Revisar el inventario contra el FO 07-01 y las pruebas permitidas. |
| Ante un No apto | Separar el equipo, etiquetar NO USAR y avisar a Calidad. |
| Antes de liberar | Confirmar la correcciÃ³n, la evidencia y el cierre del No apto. |

## 11.2 Buenas prÃ¡cticas operativas

- Verificar la planta, el sector y el equipo antes de guardar.
- No usar fechas estimadas sin justificaciÃ³n.
- No modificar tolerancias sin aprobaciÃ³n.
- No cargar documentos inexistentes.
- No duplicar registros para ocultar errores.
- No compartir usuarios ni credenciales.
- Revisar la auditorÃ­a cuando un dato no coincide.
- Mantener el inventario actualizado cuando se incorpora o da de baja un equipo.
- Confirmar la clasificaciÃ³n de equipos dudosos antes de cargar ensayos.
- Documentar la evaluaciÃ³n de ensayos cuando el resultado es No apto.

## 11.3 Indicadores para supervisiÃ³n

| Indicador | QuÃ© revisar |
|-----------|-------------|
| Equipos | Que el total coincida con el FO 07-01. |
| Fuera de servicio | Que cada equipo tenga una causa, acciÃ³n y responsable. |
| No aptos vigentes | Que no queden equipos sin liberaciÃ³n. |
| Registros | Que no haya faltantes de documentaciÃ³n. |
| PrÃ³ximos controles | Que no haya fechas vencidas sin reprogramaciÃ³n. |
| AuditorÃ­a | Que los cambios tengan justificaciÃ³n y evidencia. |

# 12. Glosario

| TÃ©rmino | DefiniciÃ³n |
|---------|------------|
| Apto | Resultado dentro de la tolerancia admitida. |
| AuditorÃ­a | Registro de cambios con valor anterior, valor nuevo, usuario y fecha. |
| CalibraciÃ³n | Control metrolÃ³gico que ajusta o verifica un equipo contra un patrÃ³n. |
| Documento de respaldo | Certificado, informe, planilla o evidencia que respalda un control o ensayo. |
| DesviaciÃ³n | Diferencia porcentual entre el resultado y la referencia. |
| Equipo fuera de servicio | Equipo que no debe usarse hasta su liberaciÃ³n. |
| Firma | IdentificaciÃ³n del usuario y su responsable en un registro. |
| FO 07-01 | Formulario de listado de equipos e instrumentos. |
| IT 07-01 | Instructivo de equipos e instrumentos del Sistema de GestiÃ³n. |
| No apto | Resultado fuera de tolerancia; exige acciÃ³n y evaluaciÃ³n. |
| NO USAR | Etiqueta de un equipo con un No apto vigente. |
| PatrÃ³n | Elemento de referencia utilizado para comparar la mediciÃ³n. |
| Periodicidad | DÃ­as entre un control y el siguiente. |
| PrÃ³ximo control | Fecha calculada a partir de la fecha y la periodicidad. |
| Tolerancia | Porcentaje mÃ¡ximo de desviaciÃ³n aceptado para un equipo. |

# 13. Control documental y registro de versiones

| VersiÃ³n | Fecha | Cambios principales |
|---------|-------|---------------------|
| 1.0 | 28/11/2026 | VersiÃ³n inicial de demostraciÃ³n, con Humedad, Probetas y Cocina, sin persistencia real. |
| 2.0 | 30/11/2026 | MÃ³dulo integrado con Firestore, inventario, FO 07-01, auditorÃ­a y pruebas de Peso y PresiÃ³n. |
| 3.0 | 03/12/2026 | RevisiÃ³n integral: permisos, obligatoriedad, importaciÃ³n JSON, No apto y vuelta a servicio, documentaciÃ³n, anexos y criterios operativos. |

| Rol | Nombre | Firma | Fecha |
|-----|--------|-------|-------|
| ElaboraciÃ³n | AdministraciÃ³n del sistema |  |  |
| RevisiÃ³n | Responsable de Calidad / Gerencia |  |  |
| AprobaciÃ³n | Gerencia |  |  |

> IMPORTANTE: Este manual es una guÃ­a de apoyo. El documento controlado del Sistema de GestiÃ³n es IT 07-01 Rev. 0. Cualquier cambio de alcance, campo, catÃ¡logo o criterio debe reflejarse en una nueva versiÃ³n.

# Anexo A. Matriz de campos del inventario

| Campo tÃ©cnico | Etiqueta en pantalla | Tipo | Obligatorio | ObservaciÃ³n |
|---------------|----------------------|------|-------------|-------------|
| `codigo` | CÃ³digo FO 07-01 | Texto | SÃ­ | Ãšnico. Formato `MED-01`. |
| `nombre` | Nombre | Texto | SÃ­ | Nombre del equipo. |
| `planta` | Planta | Lista | SÃ­ | LujÃ¡n o Campana. |
| `sector` | Sector | Lista | SÃ­ | Laboratorio o Balanza. |
| `marcaModelo` | Marca / modelo | Texto | Completar | IdentificaciÃ³n comercial. |
| `numeroSerie` | NÂ° de serie | Texto | Completar | Identificador del fabricante. |
| `rango` | Rango | Texto | Completar | Rango de mediciÃ³n. |
| `resolucion` | ResoluciÃ³n | Texto | Completar | Unidad mÃ­nima. |
| `tolerancia` | Tolerancia | NÃºmero | SÃ­ | Porcentaje mayor o igual a cero. |
| `estado` | Estado | Lista | SÃ­ | en uso o fuera de servicio. |
| `pruebas` | Pruebas permitidas | Lista mÃºltiple | Configurar | Peso y/o PresiÃ³n. |

# Anexo B. Ejemplo de importaciÃ³n JSON

El siguiente ejemplo es un arreglo con dos equipos. Las claves deben escribirse exactamente como se muestran.

```json
[
  {
    "codigo": "MED-001",
    "nombre": "Balanza Moretti",
    "planta": "LujÃ¡n",
    "sector": "Laboratorio",
    "marcaModelo": "Moretti M-30",
    "numeroSerie": "SER-001",
    "rango": "0 a 30 kg",
    "resolucion": "1 g",
    "tolerancia": 0.1,
    "estado": "en uso",
    "pruebas": ["Peso"]
  },
  {
    "codigo": "MED-002",
    "nombre": "Prensa Cosacob",
    "planta": "Campana",
    "sector": "Laboratorio",
    "marcaModelo": "Cosacob PC-200",
    "numeroSerie": "SER-002",
    "rango": "0 a 200 kN",
    "resolucion": "0,1 kN",
    "tolerancia": 1.0,
    "estado": "en uso",
    "pruebas": ["PresiÃ³n"]
  }
]
```

> IMPORTANTE: La importaciÃ³n no lee Excel. Si el FO 07-01 estÃ¡ en una planilla, convertir cada fila a un objeto JSON con estas claves. No cambiar los nombres `numeroSerie`, `marcaModelo`, `resolucion` ni `tolerancia`.

# Anexo C. Matriz de permisos

| AcciÃ³n | Admin | Responsable Laboratorio / Jefe de planta / Asesor tÃ©cnico | Otros usuarios |
|--------|-------|------------------------------------------------------------|----------------|
| Ingresar al mÃ³dulo | SÃ­ | SÃ­ | SÃ­ |
| Consultar catÃ¡logos, equipos y registros | SÃ­ | SÃ­ | SÃ­ |
| Crear equipo | SÃ­ | SÃ­ | No |
| Editar equipo | SÃ­ | SÃ­ | No |
| Importar FO 07-01 | SÃ­ | No | No |
| Cargar mantenimiento | SÃ­ | SÃ­ | SÃ­ |
| Cargar ensayo | SÃ­ | SÃ­ | SÃ­ |
| Consultar auditorÃ­a | SÃ­ | SÃ­ | SÃ­ |
| Editar registros desde la interfaz | No disponible | No disponible | No disponible |

> INFO: La carga de registros no estÃ¡ restringida por responsable en el servidor. La recomendaciÃ³n operativa es que cada usuario cargue Ãºnicamente los controles que realizÃ³ o supervisÃ³.

# Anexo D. Checklist de verificaciÃ³n

| VerificaciÃ³n | CÃ³mo comprobarla |
|--------------|------------------|
| El usuario ingresÃ³ con su cuenta personal | Revisar la tarjeta de usuario del menÃº lateral. |
| El usuario tiene responsable asignado | Revisar `/admin` o la firma de un registro. |
| El equipo existe en el inventario | Buscar el cÃ³digo `MED-01`. |
| El equipo estÃ¡ en uso | Revisar la columna Estado. |
| Las pruebas permitidas son correctas | Abrir el equipo y revisar el bloque Pruebas permitidas. |
| La tolerancia estÃ¡ aprobada | Comparar con el FO 07-01 o el criterio de Calidad. |
| Los documentos estÃ¡n cargados | Revisar el campo Documentos del registro. |
| El prÃ³ximo control es vÃ¡lido | Revisar la fecha y los dÃ­as restantes en el historial. |
| Un No apto estÃ¡ identificado | Revisar el KPI y la etiqueta NO USAR. |
| La vuelta a servicio estÃ¡ autorizada | Confirmar el cierre del No apto y la evidencia. |

# Anexo E. Estructura de datos de referencia

| ColecciÃ³n o ruta | Contenido |
|------------------|-----------|
| `equiposInstrumentos` | Datos maestros de cada equipo. |
| `equiposInstrumentos/{id}/auditoria` | Cambios de los equipos. |
| `eqRegistros` | Mantenimientos y ensayos. |
| `eqRegistros/{id}/auditoria` | Cambios de los registros. |
| `users` | Rol y responsable de cada usuario. |

Campos relevantes del registro:

| Campo | Uso |
|-------|-----|
| `parte` | `mant` para mantenimiento o `prueba` para ensayo. |
| `codigo` | CÃ³digo `M-xxx` o `P-xxx`. |
| `equipoId` | Identificador del equipo. |
| `equipoNombre` | Nombre del equipo al momento del registro. |
| `tipoMant` | Tipo de mantenimiento. |
| `prueba` | Peso o PresiÃ³n. |
| `resultado` | Valor medido. |
| `referencia` | Valor patrÃ³n. |
| `tolerancia` | Tolerancia del equipo al momento del ensayo. |
| `desviacion` | DesviaciÃ³n calculada. |
| `estado` | Apto o No apto. |
| `fueraDeServicio` | Indica si el ensayo dejÃ³ el equipo fuera de servicio. |
| `accionTomada` | AcciÃ³n seleccionada para un No apto. |
| `impactoEnsayos` | EvaluaciÃ³n de ensayos afectados. |
| `afectaProducto` | Indica impacto en producto. |
| `noConformidad` | NÃºmero de NC PG 06. |
| `fecha` | Fecha del control o ensayo. |
| `periodicidad` | DÃ­as hasta el prÃ³ximo control. |
| `proximo` | Fecha calculada del prÃ³ximo control. |
| `docs` | Nombres de documentos de respaldo. |
| `activo` | Indica si el registro sigue vigente. |
| `creadoPor` | Firma de creaciÃ³n. |
| `creadoEn` | Fecha y hora de creaciÃ³n. |
| `actualizadoPor` | Firma de la Ãºltima ediciÃ³n. |
| `actualizadoEn` | Fecha y hora de la Ãºltima ediciÃ³n. |

# Anexo F. Registro de cambios

| Fecha | Cambio | Motivo |
|-------|--------|--------|
| 28/11/2026 | VersiÃ³n 1.0 del manual. | Documentar la demostraciÃ³n inicial. |
| 30/11/2026 | VersiÃ³n 2.0 del manual. | Documentar el mÃ³dulo real con Firestore e inventario. |
| 03/12/2026 | VersiÃ³n 3.0 del manual. | RevisiÃ³n integral, precisiÃ³n operativa y anexos de control. |

> INFO: Para registrar un cambio futuro, agregar una fila con fecha, versiÃ³n, secciÃ³n modificada y responsable de la revisiÃ³n.
