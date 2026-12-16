# Update 2026-12-11 — Manuales de Equipos e Instrumentos: estilo corporativo y Manual Técnico v1.0

**Fecha:** 2026-12-11  
**Rama:** `main`  
**Estado:** manuales generados y verificados; **sin commit/push** (pendiente de confirmación). Sin escrituras en Firestore.  
**Alcance:** `Equipos e Instrumentos/MANUAL-USUARIO-*` (v3.2) y `Equipos e Instrumentos/MANUAL-TECNICO-*` (v1.0).

## 1. Objetivo

Regenerar el **Manual de Usuario v3.2** con el estilo visual del `Manual del Usuario.pdf` original y crear el **Manual Técnico v1.0** para IT/Admin, sin páginas vacías ni páginas residuales de índice. La fuente de contenido sigue siendo el Markdown de cada manual.

## 2. Entregables

| Documento | Versión | Páginas PDF | Entradas de índice | Figuras | DOCX |
|-----------|---------|-------------|--------------------|---------|------|
| `MANUAL-USUARIO-Equipos-e-Instrumentos` | 3.2 | **35** | **80** (53 + 27) | 2 (flujo y criterio Apto/No apto) | 533 párrafos, 74 tablas, 3 imágenes |
| `MANUAL-TECNICO-Equipos-e-Instrumentos` | 1.0 | **17** | **49** (todas en la pág. 2) | — | 252 párrafos, 16 tablas, 1 imagen |

- PDF y DOCX se generan desde el mismo `.md`; el PDF agrega portada, encabezado/pie, índice con números de página reales y figuras.
- El DOCX conserva portada, encabezado con logo, pie con campos `PAGE`/`NUMPAGES`, tablas y las 2 figuras del usuario.

## 3. Estilo aplicado

Réplica del PDF original de 11 páginas:

- **Portada** A4 azul (`#1E3A8A`), banda superior `#16306B` y banda inferior `#2B5FD9`; logo `fp3d.png`; tabla de datos (versión, emisión, responsable, alcance) y caja de propósito.
- **Tipografía** Arial (registrada como `Falpat`), Arial Bold, Arial Italic y Courier New para código.
- **Encabezado/pie** con reglas `#D7DFEA`, `GRUPO FALPAT SRL`, subtítulo, emisión y numeración.
- **Cuerpo**: H1 18 pt azul (nueva página), H2 13 pt, cuerpo 9.5/13.2, tablas con cabecera azul y filas alternas, notas IMPORTANTE/INFO/NOTA con colores del original.
- **Índice** con números de página reales (dos pasadas) y jerarquía H1/H2.

## 4. Correcciones de esta sesión

### 4.1 Índice del Manual Técnico en una sola página

La última entrada (`Anexo E`) caía en una página 3 casi vacía. La causa era el estilo del número de página (`toc_num`), con `leading=12.5`, mayor que el de las entradas; la altura de cada fila quedaba fijada por ese número y las 49 entradas no entraban. Se ajustó `toc_num.leading=11.0` y el espaciado de las entradas. Resultado: **49/49 en la página 2**, el PDF pasó de **18 a 17 páginas** y desapareció la página residual.

### 4.2 Anexo E del Manual de Usuario

Era una página con solo dos líneas (una referencia al Manual Técnico). Se agregó una tabla de referencias cruzadas (arquitectura, API/permisos, colecciones, importación, despliegue). La página 34 ahora es útil y no queda una hoja casi vacía.

### 4.3 Caracteres `?` residuales

El Markdown tenía palabras con `?` en lugar de vocal acentuada: `calibraci?n`, `volvi?`, `s? solo`, `contin?a`, `edici?n`, `liberaci?n`, `acci?n`. Se corrigieron a `calibración`, `volvió`, `sí solo`, `continúa`, `edición`, `liberación`, `acción` y se regeneraron PDF/DOCX. Verificación: **0** coincidencias de `?` dentro de palabras en el texto extraído.

### 4.4 Registro de cambios del Manual de Usuario

Se retiró la fila de **v3.3** del Anexo F: la versión aprobada es **v3.2** y el manual técnico es un documento nuevo en **v1.0**. El registro queda consistente con la portada y el pie.

## 5. Verificación

Se ejecutó un verificador sobre los 4 archivos:

- **0 páginas vacías** y **0 páginas con “omitida”** en ambos PDF.
- Usuario: 35 páginas; `Versión 3.2` x3; `Versión 1.0` x1 (fila histórica); `MANUAL DE USUARIO` x1; índice 80 entradas con números; figuras en las páginas 9 y 17.
- Técnico: 17 páginas; `Versión 1.0` x2; `MANUAL TÉCNICO` x1; índice 49 entradas con números.
- Bordes: ningún bloque de texto fuera del área segura; el último renglón del índice técnico termina en y≈748 y el pie empieza en y≈804.
- DOCX: 80/49 headings, 3/1 imágenes, header/footer presentes y campos `PAGE`/`NUMPAGES` en el pie.
- Texto del DOCX (incluyendo tablas): `Versión 3.2` x3 en el de usuario; `Versión 1.0` x2 en el técnico; **0** filas de v3.3.

## 6. Generador y figuras

- Generador: `C:\Users\EfectivoSi\AppData\Local\Temp\opencode\generar_manuales_brand.py` (ReportLab + python-docx; no está en el repo).
- Verificador: `C:\Users\EfectivoSi\AppData\Local\Temp\opencode\verificar_manuales.py`.
- Figuras: `C:\Users\EfectivoSi\AppData\Local\Temp\opencode\manual_ei_brand\fig_flujo.png` y `fig_apto.png`.
- Logo: `Equipos e Instrumentos/fp3d.png`.
- Igual que en v3.0/v3.1, el generador quedó en el directorio temporal. Si se quiere reproducir en la otra PC, hay que copiarlo o volver a generarlo.

## 7. Pendientes

1. **Revisión visual del usuario** de ambos PDF y DOCX (portada, índice, tablas, figuras, cortes de página). El entorno de generación no permite evaluar imágenes, solo geometría y texto.
2. **Commit/push** de los manuales y de este documento, con confirmación explícita del usuario. El push dispara el deploy de Vercel, pero los manuales no afectan la app.
3. Decidir si el generador se versiona en el repo para futuras regeneraciones.

## 8. Precauciones

- No aplicar `stash@{0}`.
- No incluir los cambios ajenos de `PATENTE/AG388HP/` en el commit.
- No ejecutar `npm run cargar:vencimientos` sin `--archivo`.
