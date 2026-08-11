# ADR-001 — Generación de CSV en backend

**Estado:** Aceptado  
**Fecha:** 2026-08-11

## Contexto

El backoffice del CRM debe permitir descargar la lista de customers en formato CSV. La especificación funcional ([exportacion-customers-csv.md](./exportacion-customers-csv.md)) y el documento de entendimiento ([exportacion-customers-csv-entendimiento.md](../../understanding/exportacion-customers-csv-entendimiento.md)) definen un flujo síncrono en el que la API recupera los customers, genera el archivo y el navegador lo descarga.

Requisitos relevantes del formato:

- Columnas en orden fijo: `id`, `name`, `address`, `salary`.
- Primera fila con nombres de columnas.
- Codificación UTF-8.
- Escape correcto de comas, comillas y saltos de línea (RFC 4180).
- Si no hay resultados, el archivo contiene únicamente la cabecera.
- Respuesta HTTP con `Content-Type` CSV y descarga como attachment.

El backend ya concentra el acceso a datos (`customerRepository.findAll`) y no existen dependencias CSV en el proyecto.

## Decisión

1. **Generar el CSV en el backend**, de forma síncrona, en la capa de servicio (p. ej. `exportCustomersCsv(filters)`), invocada desde un nuevo método del controller de customers.

2. **Usar la librería `csv-stringify`** (API síncrona) para serializar filas y aplicar escape RFC 4180. No se implementará serialización manual.

3. **Columnas fijas** en el orden especificado; la primera fila es el header con los nombres exactos de columna.

4. **Codificación UTF-8** sin BOM.

5. **Resultado vacío:** respuesta HTTP 200 con CSV que contiene solo la fila de cabecera (sin filas de datos).

6. **Headers HTTP de la respuesta:**
   - `Content-Type: text/csv; charset=utf-8`
   - `Content-Disposition: attachment; filename="customers-YYYY-MM-DD.csv"`
   - Body: string CSV (no JSON).

7. Encapsular la lógica de serialización en un módulo utilitario dedicado (p. ej. `utils/csvExport.js`) que use `csv-stringify` internamente.

## Alternativas consideradas

| Alternativa | Motivo de descarte |
|-------------|-------------------|
| Serialización manual (concatenación/escape propio) | Mayor riesgo de errores en edge cases; el equipo prefiere librería especializada. |
| Generación en frontend | Duplica lógica de escape; contradice el flujo definido en la spec (pasos 4–5 en API); requeriría transferir todos los datos como JSON antes de formatear. |
| `fast-csv` u otras librerías con streaming | Over-engineering para el volumen de datos del workshop; no se requiere procesamiento en segundo plano. |
| UTF-8 con BOM | No exigido por la spec; se mantiene UTF-8 plain. |

## Consecuencias positivas

- Escape robusto y mantenible mediante librería probada.
- Una sola fuente de verdad del formato CSV en el backend.
- Tests de integración verificables con Jest y Supertest (content-type, attachment, contenido, caracteres especiales).
- Coherencia con la arquitectura existente: routes → controllers → services → repositories.

## Consecuencias negativas

- Se agrega una dependencia (`csv-stringify`) al backend.
- La respuesta CSV no es compatible con el helper `apiFetch` del frontend (que asume JSON); la descarga requerirá un flujo separado con `fetch` + blob.

## Notas de implementación

- Instalar `csv-stringify` en `Customer-Management-ExpressJS-Backend`.
- El servicio obtiene datos vía `customerRepository.findAll(filters)` y los pasa al utilitario de exportación.
- Tests API sugeridos:
  - Content-Type y Content-Disposition correctos.
  - Cabecera presente en todos los casos.
  - Filas filtradas coinciden con criterios de aceptación.
  - Resultado vacío → solo cabecera.
  - Customer con comas o comillas en `address` → valor correctamente escapado.
- No alterar datos existentes; la exportación es de solo lectura.
