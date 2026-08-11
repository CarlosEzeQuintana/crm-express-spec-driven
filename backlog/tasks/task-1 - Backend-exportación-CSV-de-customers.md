---
id: TASK-1
title: 'Backend: exportación CSV de customers'
status: Done
assignee: []
created_date: '2026-08-11 09:12'
updated_date: '2026-08-11 09:26'
labels:
  - backend
  - csv-export
dependencies: []
documentation:
  - docs/architecture/adr/ADR-001-generacion-csv-backend.md
  - docs/architecture/adr/ADR-002-endpoint-export-customers.md
  - docs/architecture/adr/exportacion-customers-csv.md
  - docs/understanding/exportacion-customers-csv-entendimiento.md
  - .cursor/rules/csv-export.mdc
modified_files:
  - Customer-Management-ExpressJS-Backend/utils/parseCustomerFilters.js
  - Customer-Management-ExpressJS-Backend/utils/csvExport.js
  - Customer-Management-ExpressJS-Backend/controllers/customerController.js
  - Customer-Management-ExpressJS-Backend/services/customerService.js
  - Customer-Management-ExpressJS-Backend/routes/customerRoutes.js
  - Customer-Management-ExpressJS-Backend/tests/customers.test.js
  - Customer-Management-ExpressJS-Backend/package.json
  - Customer-Management-ExpressJS-Backend/package-lock.json
priority: high
type: feature
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Descripción

Entregar toda la funcionalidad backend para que un operador pueda descargar customers en CSV respetando los mismos filtros del listado. Flujo síncrono: la API recupera customers, genera el archivo CSV y responde con headers de descarga.

## Alcance

**Incluye:**
- Helper compartido `parseCustomerFilters` para listado y exportación
- Utilitario de serialización CSV con `csv-stringify` (RFC 4180, UTF-8 sin BOM)
- Servicio `exportCustomersCsv(filters)` de solo lectura
- Endpoint `GET /customers/export` con validación de `exportDate`
- Tests de integración Jest + Supertest

**Excluye:**
- UI frontend (TASK-2, TASK-3)
- Exportaciones programadas, procesamiento en background, XLSX, email
- Exportación de interactions
- Cambios en semántica de filtros existente (paridad estricta con listado)

## Dependencias

Ninguna. Esta tarea desbloquea TASK-2 y TASK-3.

## Archivos o componentes probables

- `Customer-Management-ExpressJS-Backend/utils/parseCustomerFilters.js` (nuevo)
- `Customer-Management-ExpressJS-Backend/utils/csvExport.js` (nuevo)
- `Customer-Management-ExpressJS-Backend/controllers/customerController.js`
- `Customer-Management-ExpressJS-Backend/services/customerService.js`
- `Customer-Management-ExpressJS-Backend/routes/customerRoutes.js`
- `Customer-Management-ExpressJS-Backend/repositories/customerRepository.js`
- `Customer-Management-ExpressJS-Backend/tests/customers.test.js`
- `Customer-Management-ExpressJS-Backend/package.json` (dependencia `csv-stringify`)

## Testing

Tests de integración con **Jest + Supertest** en `customers.test.js`:
- Filtros del listado: sin filtros, name parcial, rango salarial (ambos params), salary parcial ignorado, AND implícito, sin coincidencias
- Exportación: sin filtros, filtro name, rango salarial, resultado vacío (solo cabecera), escape de comas/comillas/saltos de línea
- Headers HTTP: `Content-Type`, `Content-Disposition` con filename correcto
- `exportDate` válido, inválido y ausente (fallback UTC)
- Verificar que `npm test` en backend sigue en verde (tests existentes + nuevos)
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Existe helper compartido parseCustomerFilters usado por listado y exportación
- [x] #2 GET /customers mantiene el mismo comportamiento de filtros (name parcial, rango salarial solo con ambos params, AND implícito)
- [x] #3 CSV con columnas fijas en orden: id, name, address, salary; primera fila = header
- [x] #4 UTF-8 sin BOM; escape RFC 4180 (comas, comillas, saltos de línea)
- [x] #5 Sin resultados → HTTP 200 con CSV que contiene solo la cabecera
- [x] #6 Headers: Content-Type text/csv; charset=utf-8 y Content-Disposition attachment con filename customers-YYYY-MM-DD.csv
- [x] #7 Test: sin filtros → todos los customers
- [x] #8 Test: filtro por name → solo coincidentes
- [x] #9 Test: rango salarial → solo customers del rango
- [x] #10 Test: filtros sin coincidencias → solo cabecera
- [x] #11 Test: caracteres especiales en address → correctamente escapados
- [x] #12 Test: exportDate válido/inválido/ausente → filename correcto o fallback UTC
- [x] #13 Test: solo minSalary o solo maxSalary → filtro salarial ignorado
- [x] #14 Exportación de solo lectura; no altera datos existentes
- [x] #15 Tests existentes del backend siguen en verde
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
## Plan ejecutado

1. ✅ Instalar csv-stringify
2. ✅ Crear utils/parseCustomerFilters.js y refactorizar list
3. ✅ Crear utils/csvExport.js (customersToCsv + resolveExportFilenameDate)
4. ✅ Agregar exportCustomersCsv en customerService
5. ✅ Agregar exportCustomers handler y GET /export antes de /:id
6. ✅ Tests de filtros + export + headers + exportDate (17 nuevos)
7. ✅ npm test completo — 27 passed
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
**Inicio:** 2026-08-11
**Finalización:** 2026-08-11

**Enfoque:** Backend síncrono según ADR-001 y ADR-002. Helper compartido de filtros, csv-stringify para RFC 4180, endpoint GET /customers/export read-only.

**Decisiones:**
- Sin cambios en customerRepository (reutilizar findAll)
- resolveExportFilenameDate con fallback UTC
- Handler exportCustomers en controller

**Archivos modificados:**
- utils/parseCustomerFilters.js (nuevo)
- utils/csvExport.js (nuevo)
- controllers/customerController.js
- services/customerService.js
- routes/customerRoutes.js
- tests/customers.test.js
- package.json / package-lock.json

**Pruebas:** npm test — 27 passed, 1 skipped (interactions placeholder)

**Evidencia por criterio:**
- #1: parseCustomerFilters usado en list y exportCustomers
- #2,#13: tests GET /customers filters (7 casos)
- #3-#5: tests export contenido y vacío
- #4,#11: test escape RFC 4180 en address
- #6,#12: tests headers y exportDate (4 casos)
- #7-#10: tests export filtros
- #14: test read-only (datos inalterados)
- #15: suite completa en verde
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Backend CSV export implementado según ADR-001/ADR-002. Endpoint GET /customers/export con filtros compartidos, csv-stringify para RFC 4180, y 17 tests nuevos (27 total pasando).
<!-- SECTION:FINAL_SUMMARY:END -->
