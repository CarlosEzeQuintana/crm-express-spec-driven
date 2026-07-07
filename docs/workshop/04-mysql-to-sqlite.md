# Paso 04 — Migración MySQL → SQLite

Ejercicio en vivo del workshop **Augmented Developer (Node.js + Express)**. Equivalente al paso 04 del track Java: migrar de Postgres a H2 embebida.

## Objetivo

Reemplazar la dependencia de **MySQL** por **SQLite en archivo** usando `better-sqlite3`, de modo que el proyecto arranque con `npm start` sin instalar ni levantar un servidor de base de datos externo.

## Prerrequisitos

- Pasos 01–03 completados: proyecto clonado, entendido y corriendo con MySQL
- Backend levantado al menos una vez con datos visibles en el frontend

## Prompt sugerido para Cursor

Copiar y pegar en el chat del Agent (ajustar si hace falta):

```
Este proyecto usa MySQL con el paquete `mysql2`. Quiero migrarlo a SQLite con `better-sqlite3` para no depender de un servidor MySQL local.

Tareas:
1. Reemplazar `mysql2` por `better-sqlite3` en package.json
2. Reescribir database/connection.js para usar un archivo SQLite en data/crm.db
3. Adaptar database/schema.sql al dialecto SQLite (AUTOINCREMENT, tipos TEXT/REAL)
4. Adaptar repositories/* de callbacks/promesas MySQL a la API síncrona de better-sqlite3
5. Adaptar database/seed.js para SQLite
6. Verificar que npm start funcione sin MySQL
7. Agregar data/ y *.db al .gitignore si no están

Usa como referencia estructural https://github.com/Serkanbyx/crud-user-api pero mantén el dominio customers + interactions y las rutas REST actuales.

No cambies las rutas HTTP ni el contrato JSON de la API.
```

## Checklist de archivos a tocar

| Archivo | Cambio esperado |
|---------|-----------------|
| `package.json` | Quitar `mysql2`; agregar `better-sqlite3` |
| `database/connection.js` | Conexión SQLite + init schema |
| `database/schema.sql` | DDL compatible SQLite |
| `database/seed.js` | Inserts con API SQLite |
| `repositories/customerRepository.js` | Queries sync better-sqlite3 |
| `repositories/interactionRepository.js` | Idem |
| `.gitignore` | `data/`, `*.db` |
| `README.md` | Actualizar prerrequisitos (sin MySQL) |
| `docker-compose.yml` | Opcional: marcar como solo pasos 01–03 |

## Validación post-ejercicio

```bash
cd Customer-Management-ExpressJS-Backend
npm install
npm start
# Debe arrancar sin MySQL corriendo
curl http://localhost:3000/customers
```

Abrir `Customer-Management-Native-Frontend/index.html` y verificar que la tabla de customers carga.

## Referencia estructural

- [Serkanbyx/crud-user-api](https://github.com/Serkanbyx/crud-user-api) — SQLite, capas, Jest/Supertest

## Siguiente paso

- **Paso 05:** Quitar o desactivar el seed en el arranque (`RUN_SEED=false` o eliminar la llamada en `server.js`)
- **Paso 06:** Implementar tests en `tests/` — ver [tests/README.md](../../Customer-Management-ExpressJS-Backend/tests/README.md)
