# Simple CRM Express — Workshop

Proyecto base para el taller **Augmented Developer con Cursor** (Node.js + Express).

## Origen y motivo

Este repositorio es un **clone adaptado** del proyecto open source [Nugi29/test-express-simple-customer-management-sys](https://github.com/Nugi29/test-express-simple-customer-management-sys): un CRUD sencillo de clientes con Express, MySQL y un frontend vanilla.

**¿Por qué partimos de ahí?**

- **Tamaño acotado** — un dominio pequeño (clientes) que se entiende en minutos, sin perderse en un framework grande.
- **Stack familiar** — Node, Express, SQL y HTML/JS: encaja con perfiles backend y fullstack.
- **Espacio para mejorar** — el original concentra SQL en las rutas, usa endpoints poco RESTful y no tiene tests; el taller explora cómo refactorizar y extender eso con ayuda de Cursor.
- **Progresión clara** — capas, segunda entidad, migración de BD, tests, reglas de Cursor y E2E: cada paso construye sobre el anterior.

**Modificaciones respecto al original** (detalle en la tabla más abajo):

- Arquitectura en capas (Route → Controller → Service → Repository)
- API REST en `/customers` + entidad `interactions` (1:N)
- Seed automático, Docker Compose, variables de entorno y guías del taller en `docs/workshop/`
- Punto de partida para migrar MySQL → SQLite, agregar tests y ampliar el frontend

Crédito al autor original: [Nugi29](https://github.com/Nugi29).

## Cómo se publica el repo (estrategia del taller)

El material se distribuye como **repositorio público en GitHub, de solo lectura**:

- Los participantes **clonan** con `git clone` sin crear cuenta ni generar PAT.
- Solo los instructores tienen permisos de escritura; la rama `main` queda protegida.
- Objetivo: cero fricción en el paso 01 (clonar y correr) cuando son ~10 personas en paralelo.

Si en el futuro hace falta contribuir código al repo del taller, eso se coordina con los instructores; el trabajo del workshop se hace en local (o en forks personales).

## Features

- CRUD de **customers** vía API REST
- Entidad **interactions** (relación 1:N con customers)
- Capas: Route → Controller → Service → Repository
- Seed de datos al arranque (ejercicio paso 05: desactivar)
- Frontend vanilla JS (Bootstrap 5)

## Technologies

- **Backend:** Node.js + Express.js + **MySQL** (migración a SQLite en paso 04 del taller)
- **Frontend:** HTML, Bootstrap 5, Vanilla JavaScript

## Project Structure

```
Customer-Management-ExpressJS-Backend/   # API REST
Customer-Management-Native-Frontend/     # Backoffice vanilla JS
docs/workshop/                           # Guías del taller
docker-compose.yml                       # MySQL opcional (pasos 01–03)
```

## Prerequisites

- Node.js LTS + npm
- **MySQL** instalado y corriendo **o** Docker Compose (solo pasos 01–03; tras el paso 04 ya no hace falta MySQL)
- Cursor Pro+, git

## Installation and Setup

### Option A — Docker Compose (recommended)

From the repo root:

```bash
docker compose up -d
# Wait until MySQL is healthy (~30s)
cd Customer-Management-ExpressJS-Backend
npm install
npm start
```

Default credentials (match `database/connection.js`):

| Variable | Default |
|----------|---------|
| `DB_HOST` | `localhost` |
| `DB_USER` | `root` |
| `DB_PASSWORD` | `1234` |
| `DB_NAME` | `customer_manage` |

### Option B — Local MySQL

1. Create database and schema:

```bash
mysql -u root -p < Customer-Management-ExpressJS-Backend/database/schema.sql
```

2. Start backend:

```bash
cd Customer-Management-ExpressJS-Backend
npm install
npm start
```

The server runs at `http://localhost:3000`. On first start, **seed data** is loaded if the `customers` table is empty.

### Frontend

Open `Customer-Management-Native-Frontend/index.html` in a browser (with the backend running).

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/customers` | List all customers |
| POST | `/customers` | Create customer |
| GET | `/customers/:id` | Get customer by id |
| PUT | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Delete customer |
| GET | `/customers/:id/interactions` | List interactions |
| POST | `/customers/:id/interactions` | Create interaction |

Optional query params on `GET /customers`:

- `?name=Kamal` — filter by name (partial match)
- `?minSalary=50000&maxSalary=100000` — filter by salary range

### Create interaction (JSON body)

```json
{
  "description": "Follow-up call",
  "interactionDate": "2025-04-01"
}
```

## Workshop exercises

| Paso | Tema | Notas |
|------|------|-------|
| 01 | Clonar repo | — |
| 02 | Entender proyecto | Capas Express |
| 03 | README | — |
| 04 | MySQL → SQLite | Ver [docs/workshop/04-mysql-to-sqlite.md](docs/workshop/04-mysql-to-sqlite.md) |
| 05 | Quitar seed | `RUN_SEED=false npm start` o eliminar llamada en `server.js` |
| 06 | Tests | Ver `Customer-Management-ExpressJS-Backend/tests/README.md` |
| 07 | Cursor Rules | — |
| 08 | Frontend interactions | Extender backoffice vanilla (pendiente en taller) |
| 09 | E2E Playwright | — |
| 10 | SDD + BacklogMD | — |

## Differences from the original (Nugi29)

| Aspect | Nugi29 original | This fork |
|--------|-----------------|-----------|
| Table name | `customer` | `customers` |
| Routes | `/customer/get-all`, etc. | REST `/customers` |
| Architecture | SQL in routes | Route → Controller → Service → Repository |
| Domain | Customers only | Customers + interactions |
| Seed | Manual SQL in README | Automatic on startup |
| Tests | None | Added post-paso 04 (see tests/) |

Legacy schema reference: `Customer-Management-ExpressJS-Backend/sql.txt`

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | MySQL host |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | `1234` | MySQL password |
| `DB_NAME` | `customer_manage` | Database name |
| `PORT` | `3000` | HTTP port |
| `RUN_SEED` | `true` | Set to `false` to skip seed (exercise 05) |

## Tests

Before step 04, `npm test` prints a reminder. After migrating to SQLite and implementing tests (step 06), run:

```bash
npm test
```

## Troubleshooting

### `ER_NOT_SUPPORTED_AUTH_MODE` al hacer `npm start`

MySQL 8 usa por defecto el plugin `caching_sha2_password`. Este fork usa **`mysql2`** (no el paquete `mysql` legacy) para conectarse correctamente.

Si el error persiste:

1. Reinstalar dependencias: `npm install` (debe quedar `mysql2` en `package.json`, no `mysql`).
2. Si usás **Docker Compose** y el contenedor ya existía antes del fix, recrearlo:
   ```bash
   docker compose down -v
   docker compose up -d
   ```
3. Si usás **MySQL local** con otro usuario/contraseña, exportá las variables antes de `npm start`:
   ```bash
   export DB_USER=root DB_PASSWORD=tu_password
   npm start
   ```
4. Aplicar el schema si la base está vacía:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

### `ECONNREFUSED` o "Failed to start server"

MySQL no está corriendo. Usá `docker compose up -d` o iniciá tu servicio MySQL local.

## License

Educational use. Clone and adaptations based on the open-source project by [Nugi29](https://github.com/Nugi29).
