---
id: TASK-2
title: 'Frontend: filtros en lista de customers'
status: Done
assignee: []
created_date: '2026-08-11 09:12'
updated_date: '2026-08-11 09:40'
labels:
  - frontend
  - csv-export
dependencies:
  - TASK-1
documentation:
  - docs/architecture/adr/ADR-002-endpoint-export-customers.md
  - docs/architecture/adr/exportacion-customers-csv.md
  - docs/understanding/exportacion-customers-csv-entendimiento.md
  - .cursor/rules/frontend-best-practices.mdc
modified_files:
  - Customer-Management-Native-Frontend/index.html
  - Customer-Management-Native-Frontend/app.js
  - e2e/pages/CustomerFormPage.ts
  - e2e/helpers/api-client.ts
  - e2e/customers/filter-customers.spec.ts
  - e2e/global-setup.ts
priority: high
type: feature
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
## Descripción

Permitir al operador filtrar la lista de customers desde el backoffice con los mismos criterios que la API: nombre (coincidencia parcial), salario mínimo y salario máximo (rango solo cuando ambos valores están presentes).

## Alcance

**Incluye:**
- Inputs de filtro en la vista de customers (nombre, salario mín., salario máx.)
- Recarga de la lista vía `GET /customers` con query params
- Regla de paridad: rango salarial solo si ambos valores presentes
- Tests E2E Playwright para escenarios de filtrado

**Excluye:**
- Botón «Exportar CSV» y flujo de descarga (TASK-3)
- Cambios en backend (TASK-1)
- Nuevos endpoints o lógica de serialización CSV

## Dependencias

- **TASK-1** — Backend: exportación CSV de customers (consolida contrato de filtros compartido entre listado y exportación)

## Archivos o componentes probables

- `Customer-Management-Native-Frontend/index.html` (inputs de filtro en UI)
- `Customer-Management-Native-Frontend/app.js` (`loadCustomers`, construcción de query params)
- `Customer-Management-Native-Frontend/config.js` (base URL API)
- `e2e/customers/filter-customers.spec.ts` (nuevo spec E2E)
- `e2e/pages/` (page object si aplica)
- `e2e/helpers/api-client.ts` (setup de datos de prueba)

## Testing

Tests E2E con **Playwright** (nuevo spec en `e2e/customers/`):
- Filtro por nombre → tabla muestra solo customers coincidentes
- Rango salarial (min + max) → tabla muestra solo customers del rango
- Filtros sin coincidencias → tabla vacía, sin error en UI
- Verificar que `npm run e2e` sigue en verde (specs existentes + nuevos)
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Inputs visibles para: nombre, salario mínimo, salario máximo
- [x] #2 Al aplicar filtros, la lista se recarga con query params (name, minSalary, maxSalary)
- [x] #3 Rango salarial solo se envía cuando ambos valores están presentes
- [x] #4 Sin filtros activos → lista completa
- [x] #5 Filtros sin coincidencias → tabla vacía, sin error
- [x] #6 Test E2E: filtro por nombre → tabla muestra solo coincidentes
- [x] #7 Test E2E: rango salarial → tabla muestra solo customers del rango
- [x] #8 Test E2E: filtros sin coincidencias → tabla vacía
- [x] #9 Tests E2E existentes siguen en verde
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
## Plan ejecutado

1. ✅ Formulario de filtros en index.html
2. ✅ buildCustomerFilterParams + getCustomers con query params en app.js
3. ✅ Extender CustomerFormPage
4. ✅ createCustomer en api-client para seed E2E
5. ✅ Spec filter-customers.spec.ts (F1-F5)
6. ✅ npm run e2e — 26 passed
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
**Inicio:** 2026-08-11
**Finalización:** 2026-08-11

**Enfoque:** Inputs de filtro en index.html, buildCustomerFilterParams con paridad backend, tests E2E Playwright.

**Archivos modificados:**
- Customer-Management-Native-Frontend/index.html
- Customer-Management-Native-Frontend/app.js
- e2e/pages/CustomerFormPage.ts
- e2e/helpers/api-client.ts
- e2e/customers/filter-customers.spec.ts (nuevo)
- e2e/global-setup.ts (try/catch EBUSY en Windows)

**Pruebas:** npm run e2e — 26 passed (21 existentes + 5 nuevos)

**Evidencia por criterio:**
- #1: inputs nombre, salario mín/máx con labels y testids
- #2: getCustomers construye URL con query params
- #3: buildCustomerFilterParams + test F5 (sin minSalary en URL)
- #4: test F4 (limpiar → 3 filas)
- #5: test F3 (tabla vacía, sin error)
- #6-#8: tests F1, F2, F3
- #9: suite E2E completa en verde
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Filtros de customers en frontend con paridad backend. Formulario Bootstrap, query params en getCustomers, 5 tests E2E nuevos. Suite completa: 26 passed.
<!-- SECTION:FINAL_SUMMARY:END -->
