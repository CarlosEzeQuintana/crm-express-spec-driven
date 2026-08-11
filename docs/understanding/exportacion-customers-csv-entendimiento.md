# Exportación de customers a CSV — Documento de entendimiento

**Fuente:** `docs/functional/exportacion-customers-csv.md` (contenido analizado; ver nota de trazabilidad al final).

## Descripción

El backoffice del CRM debe permitir que un operador descargue la lista de customers en formato CSV. La exportación replica los mismos filtros disponibles al consultar la lista: nombre, salario mínimo y salario máximo. El objetivo es que el operador obtenga una copia de los datos para trabajarlos fuera del sistema —por ejemplo, en una hoja de cálculo u otra herramienta— sin modificar los registros existentes.

El flujo es síncrono: el operador aplica filtros opcionales, solicita la exportación desde la interfaz, el frontend invoca la API, la API recupera los customers correspondientes, genera el archivo y el navegador lo descarga. El archivo incluye cabecera descriptiva, codificación UTF-8 y un nombre con formato `customers-YYYY-MM-DD.csv`.

Quedan explícitamente fuera de alcance las exportaciones programadas, el procesamiento en segundo plano, el formato Excel XLSX, el envío por correo y la exportación de interactions. El alcance inclye pruebas automatizadas y la garantía de que los tests existentes sigan en verde.

## Diagrama Mermaid

```mermaid
flowchart TD
    A([Inicio: operador en lista de customers]) --> B{¿Aplica filtros?}
    B -->|Sí| C[Aplica filtros: nombre, salario mín., salario máx.]
    B -->|No| D[Sin filtros activos]
    C --> E[Operador presiona «Exportar CSV»]
    D --> E
    E --> F[Frontend solicita exportación a la API]
    F --> G[API recupera customers según filtros recibidos]
    G --> H{¿Existen resultados?}
    H -->|Sí| I[API genera CSV con cabecera y filas de datos]
    H -->|No| J[API genera CSV con cabecera y sin filas]
    I --> K[Respuesta HTTP: Content-Type CSV + attachment]
    J --> K
    K --> L[Navegador descarga el archivo]
    L --> M([Fin: archivo customers-YYYY-MM-DD.csv descargado])
```

## Actores

| Actor | Rol |
|-------|-----|
| Operador del backoffice | Consulta la lista de customers, aplica filtros opcionales y solicita la descarga del CSV. |

## Alcance

### Incluido

- Exportación de customers a CSV desde el backoffice.
- Aplicación de filtros: nombre, salario mínimo, salario máximo.
- Cabecera de columnas y nombre de archivo descriptivo.
- Pruebas automatizadas.

### Excluido

- Exportaciones programadas.
- Procesamiento en segundo plano.
- Formato Excel XLSX.
- Envío del archivo por correo.
- Exportación de interactions.

## Estados relevantes

La especificación no define un modelo de estados formal. A partir del flujo descrito, estos son los estados operativos implícitos:

| Estado | Descripción | Transiciones posibles |
|--------|-------------|----------------------|
| Lista consultada | El operador visualiza la lista de customers, con o sin filtros aplicados. | → Solicitud de exportación (al presionar «Exportar CSV»). |
| Exportación solicitada | El frontend envía la petición a la API con los filtros vigentes. | → Generación del CSV (éxito en API). |
| Descarga completada | El navegador recibe la respuesta y descarga el archivo. | Estado terminal del flujo principal. |

No se documentan en la fuente estados ni transiciones para errores de red, fallos de API o cancelación por parte del operador.

## Pasos del flujo principal

1. El operador aplica opcionalmente filtros sobre la lista (nombre, salario mínimo, salario máximo).
2. El operador presiona «Exportar CSV».
3. El frontend solicita la exportación a la API, transmitiendo los filtros activos.
4. La API recupera los customers que correspondan a esos filtros.
5. La API genera el archivo CSV.
6. El navegador descarga el archivo al operador.

## Contenido del archivo CSV

Las columnas deben aparecer en este orden:

1. `id`
2. `name`
3. `address`
4. `salary`

La primera fila debe contener los nombres de las columnas.

## Consideraciones importantes

### Reglas de negocio

- El archivo debe respetar los filtros recibidos en la solicitud.
- Si no existen resultados, debe descargarse un CSV con la cabecera y sin filas de datos.
- La funcionalidad no debe alterar los datos existentes en el sistema.
- La exportación no debe depender del seed de datos.

### Formato y codificación

- Codificación: UTF-8.
- Valores que contengan comas, comillas o saltos de línea deben escaparse correctamente según las convenciones CSV.
- Nombre del archivo: `customers-YYYY-MM-DD.csv`.

### Respuesta HTTP

- `Content-Type` correspondiente a CSV.
- La respuesta debe indicar que el archivo se descarga como attachment.

### Criterios de aceptación

1. Sin filtros, el archivo contiene todos los customers existentes.
2. Con filtro por nombre, solo contiene customers coincidentes.
3. Con rango salarial (salario mínimo y/o máximo), solo contiene customers dentro del rango.
4. La respuesta utiliza un `Content-Type` correspondiente a CSV.
5. La respuesta indica que el archivo debe descargarse como attachment.
6. Los valores con comas o comillas se exportan correctamente escapados.
7. Una lista vacía (ningún customer coincide con los filtros) genera un archivo con únicamente la cabecera.
8. Los tests existentes continúan en verde.

### Escenarios de prueba documentados

| Escenario | Condición | Resultado esperado |
|-----------|-----------|-------------------|
| Exportación completa | Existen customers; solicitud sin filtros | CSV con todos los customers |
| Exportación filtrada | Existen customers con distintos salarios; se indica un rango | CSV solo con customers del rango |
| Resultado vacío | Ningún customer coincide con los filtros | Archivo con únicamente la cabecera |
| Caracteres especiales | Customer con dirección que contiene comas o comillas | Valor correctamente escapado en el CSV |

## Ambigüedades e información faltante

1. **Ruta de la especificación fuente:** El archivo referenciado `docs/functional/exportacion-customers-csv.md` no está presente en el repositorio. El análisis se realizó sobre el documento con el mismo contenido funcional disponible en `docs/architecture/adr/exportacion-customers-csv.md`.

2. **Semántica exacta de los filtros:** La especificación indica que la exportación debe respetar «los mismos filtros utilizados para consultar la lista», pero no detalla criterios como coincidencia parcial vs. exacta del nombre, sensibilidad a mayúsculas o combinación lógica entre filtros (p. ej. AND implícito).

3. **Fecha en el nombre del archivo:** El formato `customers-YYYY-MM-DD.csv` no aclara si la fecha corresponde al momento de la exportación, a la zona horaria del servidor o del cliente.

4. **Manejo de errores:** No se definen comportamientos ante fallos de la API, timeouts o interrupciones de red durante la descarga.

5. **Autorización:** Se identifica al actor «operador del backoffice» pero no se especifican requisitos de autenticación o permisos.

6. **Volumen de datos:** No hay límites ni consideraciones de rendimiento para listas muy grandes.

7. **Alcance de pruebas automatizadas:** Se incluyen en el alcance pero no se detalla el tipo (unitarias, integración, e2e) ni la cobertura mínima más allá de los cuatro escenarios descritos.

8. **Saltos de línea en valores:** Las reglas mencionan el escape de saltos de línea, pero los criterios de aceptación y escenarios de prueba solo verifican explícitamente comas y comillas en la dirección.
