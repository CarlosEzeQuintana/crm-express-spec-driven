# Exportación de customers a CSV

## 1. Resumen

El backoffice debe permitir descargar la lista de customers en formato CSV.

La exportación debe respetar los mismos filtros utilizados para consultar la lista de customers.

## 2. Objetivo

Permitir que un operador obtenga una copia de la lista de customers para trabajarla fuera del sistema mediante una hoja de cálculo u otra herramienta.

## 3. Actor

- Operador del backoffice.

## 4. Alcance

Incluye:

- Exportación de customers a CSV.
- Aplicación de los filtros:
  - nombre;
  - salario mínimo;
  - salario máximo.
- Descarga desde el backoffice.
- Cabecera y nombre de archivo descriptivos.
- Pruebas automatizadas.

Excluye:

- Exportaciones programadas.
- Procesamiento en segundo plano.
- Formato Excel XLSX.
- Envío del archivo por correo.
- Exportación de interactions.

## 5. Flujo principal

1. El operador aplica opcionalmente filtros sobre la lista.
2. Presiona «Exportar CSV».
3. El frontend solicita la exportación a la API.
4. La API recupera los customers correspondientes.
5. La API genera el archivo CSV.
6. El navegador descarga el archivo.

## 6. Contenido del archivo

Las columnas deben aparecer en este orden:

1. id
2. name
3. address
4. salary

La primera fila debe contener los nombres de las columnas.

## 7. Reglas

- El archivo debe respetar los filtros recibidos.
- Si no existen resultados, debe descargarse un CSV con la cabecera y sin filas.
- Los valores que contengan comas, comillas o saltos de línea deben escaparse.
- La codificación debe ser UTF-8.
- El nombre debe seguir el formato `customers-YYYY-MM-DD.csv`.
- La funcionalidad no debe alterar los datos existentes.
- La exportación no debe depender del seed.

## 8. Criterios de aceptación

1. Sin filtros, el archivo contiene todos los customers existentes.
2. Con filtro por nombre, solo contiene customers coincidentes.
3. Con rango salarial, solo contiene customers dentro del rango.
4. La respuesta utiliza un `Content-Type` correspondiente a CSV.
5. La respuesta indica que el archivo debe descargarse como attachment.
6. Los valores con comas o comillas se exportan correctamente.
7. Una lista vacía genera un archivo con la cabecera.
8. Los tests existentes continúan en verde.

## 9. Escenarios de prueba

### Escenario 1 — Exportación completa

Dado que existen customers, cuando el operador solicita la exportación sin filtros, entonces recibe un CSV con todos ellos.

### Escenario 2 — Exportación filtrada

Dado que existen customers con diferentes salarios, cuando el operador indica un rango, entonces el CSV contiene solamente los customers del rango.

### Escenario 3 — Resultado vacío

Dado que ningún customer coincide con los filtros, cuando se solicita la exportación, entonces el archivo contiene únicamente la cabecera.

### Escenario 4 — Caracteres especiales

Dado un customer cuya dirección contiene comas o comillas, cuando se genera el CSV, entonces el valor se encuentra correctamente escapado.