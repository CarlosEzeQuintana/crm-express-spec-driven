---
id: TASK-3
title: 'Frontend: descarga CSV de customers'
status: Done
assignee: []
created_date: '2026-08-11 09:13'
updated_date: '2026-08-11 09:44'
labels:
  - frontend
  - csv-export
dependencies:
  - TASK-1
  - TASK-2
documentation:
  - docs/architecture/adr/ADR-001-generacion-csv-backend.md
  - docs/architecture/adr/ADR-002-endpoint-export-customers.md
  - docs/architecture/adr/exportacion-customers-csv.md
  - docs/understanding/exportacion-customers-csv-entendimiento.md
  - .cursor/rules/csv-export.mdc
  - .cursor/rules/frontend-best-practices.mdc
modified_files:
  - Customer-Management-Native-Frontend/index.html
  - Customer-Management-Native-Frontend/app.js
  - e2e/pages/CustomerFormPage.ts
  - e2e/customers/export-customers.spec.ts
priority: high
type: feature
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Descripción

Completar el flujo operador → descarga de archivo CSV desde el backoffice. Al pulsar «Exportar CSV», el frontend invoca `GET /customers/export` con filtros activos y fecha local, y el navegador descarga el archivo generado por el backend.

## Alcance

**Incluye:**
- Botón «Exportar CSV» en la vista de customers
- Construcción de URL con filtros activos + `exportDate` local (`YYYY-MM-DD`)
- Descarga con `fetch` + `response.blob()` + `<a download>` (no `apiFetch`)
- Tests E2E Playwright para escenarios de exportación

**Excluye:**
- Implementación backend del endpoint (TASK-1)
- UI de filtros (TASK-2), aunque los reutiliza
- Formatos distintos a CSV, exportaciones programadas, email

## Dependencias

- **TASK-1** — Backend: exportación CSV de customers (endpoint `GET /customers/export`)
- **TASK-2** — Frontend: filtros en lista de customers (filtros activos en UI para exportación filtrada E2E)

## Archivos o componentes probables

- `Customer-Management-Native-Frontend/index.html` (botón «Exportar CSV»)
- `Customer-Management-Native-Frontend/app.js` (función de exportación con fetch + blob + download)
- `Customer-Management-Native-Frontend/config.js` (base URL API)
- `e2e/customers/export-customers.spec.ts` (nuevo spec E2E)
- `e2e/helpers/api-client.ts` (setup de datos de prueba)

## Testing

Tests E2E con **Playwright** (nuevo spec en `e2e/customers/`):
- Exportar sin filtros → descarga `.csv` con todos los customers
- Exportar con filtros activos → archivo contiene solo customers filtrados
- Exportar con filtros sin coincidencias → archivo con solo la cabecera
- Verificar nombre de archivo `customers-YYYY-MM-DD.csv`
- Verificar que `npm run e2e` sigue en verde (specs existentes + nuevos)
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Botón «Exportar CSV» visible en la vista de customers
- [x] #2 URL construida a GET /customers/export con filtros activos de la UI
- [x] #3 Param exportDate con fecha local del navegador (YYYY-MM-DD)
- [x] #4 Descarga con fetch + response.blob() + <a download> (no apiFetch)
- [x] #5 Atributo download refuerza nombre customers-YYYY-MM-DD.csv
- [x] #6 Test E2E: exportar sin filtros → archivo .csv con todos los customers
- [x] #7 Test E2E: exportar con filtros → archivo contiene solo customers filtrados
- [x] #8 Test E2E: exportar sin coincidencias → archivo con solo la cabecera
- [x] #9 Tests E2E existentes siguen en verde
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
## Plan ejecutado

1. ✅ Botón Exportar CSV en index.html
2. ✅ localDateISO, buildExportUrl, exportCustomersCsv en app.js
3. ✅ Extender CustomerFormPage con exportCsv
4. ✅ Spec export-customers.spec.ts (E1-E4)
5. ✅ npm run e2e — 30 passed
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
**Inicio:** 2026-08-11
**Finalización:** 2026-08-11

**Enfoque:** Botón Exportar CSV, fetch+blob+download con filtros activos y exportDate local. Tests E2E Playwright.

**Archivos modificados:**
- Customer-Management-Native-Frontend/index.html
- Customer-Management-Native-Frontend/app.js
- e2e/pages/CustomerFormPage.ts
- e2e/customers/export-customers.spec.ts (nuevo)

**Pruebas:** npm run e2e — 30 passed (26 existentes + 4 nuevos)

**Evidencia por criterio:**
- #1: botón data-testid="export-csv" visible
- #2: buildExportUrl reutiliza buildCustomerFilterParams; test E2/E4
- #3: localDateISO() + exportDate en URL; test E4
- #4: exportCustomersCsv con fetch+blob+anchor (no apiFetch)
- #5: link.download = buildExportFilename(); tests E1/E4
- #6-#8: tests E1, E2, E3
- #9: suite E2E completa en verde
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Botón Exportar CSV con fetch+blob+download, filtros activos y exportDate local. 4 tests E2E nuevos. Suite completa: 30 passed.
<!-- SECTION:FINAL_SUMMARY:END -->
