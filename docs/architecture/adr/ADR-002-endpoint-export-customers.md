# ADR-002 — Endpoint de exportación y reutilización de filtros

**Estado:** Aceptado  
**Fecha:** 2026-08-11

## Contexto

La exportación CSV debe respetar los mismos filtros que el listado de customers. El backend ya implementa filtrado en `GET /customers` con los query params `name`, `minSalary` y `maxSalary`, procesados en el controller y aplicados en `customerRepository.findAll`.

Semántica actual de los filtros:

| Param | Comportamiento |
|-------|----------------|
| `name` | Coincidencia parcial (`LIKE %name%`). |
| `minSalary` + `maxSalary` | Rango salarial (`BETWEEN`) **solo si ambos params están presentes**. |
| Combinación | AND implícito entre filtros activos. |

La ruta `GET /customers/:id` captura cualquier segmento estático si no se registra antes una ruta dedicada (p. ej. `/export` sería interpretado como `:id`).

El nombre del archivo debe seguir el formato `customers-YYYY-MM-DD.csv`. Se acordó que la lógica del servidor use horario universal (UTC) como fallback, pero el operador vea la fecha en su zona horaria local.

## Decisión

1. **Nuevo endpoint dedicado:** `GET /customers/export`.

2. **Query params idénticos al listado:**
   - `name` (opcional)
   - `minSalary` (opcional; solo efectivo junto con `maxSalary`)
   - `maxSalary` (opcional; solo efectivo junto con `minSalary`)

3. **Reutilización de filtros:**
   - Extraer el parsing de query params a un helper compartido (p. ej. `parseCustomerFilters(query)`) usado por `list` y `export`.
   - Reutilizar `customerRepository.findAll(filters)` sin duplicar SQL ni lógica de filtrado.
   - Mantener **paridad estricta** con `GET /customers`, incluida la regla de que el filtro salarial requiere ambos params.

4. **Registro de ruta:** declarar `GET /customers/export` **antes** de `GET /customers/:id` en `customerRoutes.js`.

5. **Fecha en el filename:**
   - El frontend calcula `exportDate=YYYY-MM-DD` con la fecha local del navegador (`new Date()`) y la envía como query param al solicitar la exportación.
   - El backend valida el formato (`^\d{4}-\d{2}-\d{2}$`) y lo usa en `Content-Disposition`.
   - Si el param es inválido o ausente, el backend usa la fecha UTC actual como fallback.
   - El frontend puede reforzar el nombre local mediante el atributo `download` del enlace de descarga.

6. **Flujo frontend:** nueva función de exportación con `fetch` + `response.blob()` + elemento `<a download>`. No reutilizar `apiFetch` (que parsea JSON).

## Alternativas consideradas

| Alternativa | Motivo de descarte |
|-------------|-------------------|
| `GET /customers?format=csv` | Mezcla contratos JSON y CSV en un mismo endpoint; menos explícito para tests y frontend vanilla. |
| Negociación por header `Accept: text/csv` | Menos visible y más difícil de testear en el contexto del workshop. |
| Fecha solo del servidor (UTC o local) | No cumple el requisito acordado de mostrar fecha local al operador. |
| Duplicar parsing de filtros en el controller de export | Riesgo de divergencia; se prefiere helper compartido. |
| Corregir filtro salarial parcial (solo min o solo max) | Fuera de alcance; rompería paridad con el listado existente sin spec explícita. |

## Consecuencias positivas

- Contrato API claro y fácil de documentar en Postman/curl.
- Filtros centralizados: un cambio en `parseCustomerFilters` afecta listado y exportación por igual.
- Sin ambigüedad de enrutamiento gracias a la ruta dedicada registrada antes de `/:id`.
- El operador recibe un filename con fecha de su contexto local.

## Consecuencias negativas

- Query param adicional (`exportDate`) no presente en el listado JSON.
- Responsabilidad de la fecha repartida entre cliente (propone) y servidor (valida/fallback).
- El frontend debe implementar UI de filtros y botón de exportación (actualmente inexistentes), aunque eso es implementación y no forma parte de este ADR.

## Notas de implementación

### Backend

- Nuevo método `export` en `customerController` que:
  1. Parsea filtros con el helper compartido.
  2. Resuelve la fecha del filename (param validado o fallback UTC).
  3. Invoca `customerService.exportCustomersCsv(filters)`.
  4. Responde con headers CSV y body string.

- Ejemplo de contrato:

```
GET /customers/export
GET /customers/export?name=Ana
GET /customers/export?minSalary=50000&maxSalary=100000
GET /customers/export?name=Ana&minSalary=50000&maxSalary=100000&exportDate=2026-08-11
```

### Frontend

- Al pulsar «Exportar CSV», construir URL con filtros activos + `exportDate` local.
- Descargar via blob; no usar `apiFetch`.

### Tests

- Jest/Supertest: verificar status 200, headers, contenido filtrado, resultado vacío, paridad con filtros del listado.
- Escenarios E2E con Playwright según backlog del proyecto.

### Diagrama de flujo

```mermaid
flowchart LR
    Client[Frontend] -->|"GET /customers/export?name=..."| Route[customerRoutes]
    Route --> ExportCtrl[customerController.export]
    ExportCtrl --> ParseFilters[parseCustomerFilters]
    ParseFilters --> Service[customerService.exportCustomersCsv]
    Service --> Repo[customerRepository.findAll]
    Service --> CsvLib[csv-stringify]
    ExportCtrl -->|"text/csv + attachment"| Client
```

## Relación con otros ADRs

- Depende de [ADR-001](./ADR-001-generacion-csv-backend.md) para la estrategia de serialización CSV y headers HTTP de respuesta.
