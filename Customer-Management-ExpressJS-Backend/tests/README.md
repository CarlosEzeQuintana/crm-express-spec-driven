# Tests — workshop paso 06

Los tests con **Jest + Supertest** se implementan **después del paso 04** (migración MySQL → SQLite).

## Por qué

- El fork inicial usa **MySQL**; los participantes migran a **SQLite** en el ejercicio 04.
- Los tests de integración deben correr contra SQLite en memoria o archivo temporal, sin servicio MySQL.
- Patrón de referencia: [Serkanbyx/crud-user-api](https://github.com/Serkanbyx/crud-user-api)

## Qué implementar en el paso 06

1. Actualizar `package.json`: `"test": "jest --runInBand"`
2. Completar `tests/setup.js` — base de datos SQLite para tests
3. Completar `tests/customers.test.js` — CRUD vía Supertest
4. Completar `tests/interactions.test.js` — listar y crear interactions
5. Incluir al menos un test que **dependa del seed** (ejercicio: quitar seed en paso 05 → test falla → arreglar)

## Archivos en esta carpeta

| Archivo | Estado |
|---------|--------|
| `setup.js` | Plantilla — completar post-paso 04 |
| `customers.test.js` | Plantilla — completar post-paso 04 |
| `interactions.test.js` | Plantilla — completar post-paso 04 |

## Ejecutar (solo post-migración)

```bash
npm test
```
