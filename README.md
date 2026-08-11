# Simple CRM — Express Workshop

CRM mínimo para gestionar **customers** e **interactions**. Backend REST con Node.js + Express + MySQL y frontend HTML/JS nativo. Pensado como material del workshop **Augmented Developer**.

## Stack

| Capa | Tecnología |
|------|------------|
| API | Node.js, Express 5 |
| Base de datos | MySQL 8 (`mysql2`) |
| Frontend | HTML, Bootstrap 5, JavaScript (sin build) |
| Infra local | Docker Compose (MySQL) |

## Requisitos

- [Node.js](https://nodejs.org/) 18+
- [Docker](https://docs.docker.com/get-docker/) y Docker Compose (para MySQL)
- Un navegador moderno

## Arranque rápido

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repo>
cd simple-crm-express-workshop/Customer-Management-ExpressJS-Backend
npm install
cp .env.example .env
```

### 2. Levantar MySQL

Desde la **raíz del repositorio**:

```bash
docker compose up -d
```

El contenedor aplica `database/schema.sql` al iniciar (tablas `customers` e `interactions`).

### 3. Iniciar el backend

```bash
cd Customer-Management-ExpressJS-Backend
npm start
```

La API queda en [http://localhost:3000](http://localhost:3000). En el primer arranque se ejecuta un seed con datos de ejemplo (`RUN_SEED=true` por defecto).

### 4. Abrir el frontend

Abrí en el navegador:

```text
Customer-Management-Native-Frontend/index.html
```

El frontend apunta a `http://localhost:3000` (`config.js`). No hace falta un servidor de estáticos: podés abrir el HTML directamente.

## Estructura del repositorio

```text
├── Customer-Management-ExpressJS-Backend/   # API REST
│   ├── controllers/                         # Handlers HTTP
│   ├── services/                            # Lógica de negocio
│   ├── repositories/                        # Acceso a datos (SQL)
│   ├── routes/                              # Rutas Express
│   ├── database/                            # Conexión, schema, seed
│   ├── tests/                               # Plantillas Jest (post-migración)
│   └── server.js
├── Customer-Management-Native-Frontend/     # UI CRUD
├── docs/workshop/                           # Guías de ejercicios
└── docker-compose.yml                       # MySQL local
```

Arquitectura en capas: `routes → controllers → services → repositories`.

## API

Base: `http://localhost:3000`

### Customers

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/customers` | Listar (filtros opcionales: `name`, `minSalary` + `maxSalary`) |
| `GET` | `/customers/:id` | Obtener uno |
| `POST` | `/customers` | Crear |
| `PUT` | `/customers/:id` | Actualizar |
| `DELETE` | `/customers/:id` | Eliminar |

**Body de creación/actualización:**

```json
{
  "name": "Ana Pérez",
  "address": "Calle Falsa 123",
  "salary": 75000
}
```

### Interactions

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/customers/:id/interactions` | Listar interacciones del customer |
| `POST` | `/customers/:id/interactions` | Crear interacción |

**Body de creación:**

```json
{
  "description": "Llamada de seguimiento",
  "interactionDate": "2025-03-10"
}
```

### Ejemplo rápido

```bash
curl http://localhost:3000/customers
curl -X POST http://localhost:3000/customers \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Ana\",\"address\":\"Bs As\",\"salary\":50000}"
```

## Variables de entorno

Definidas en `Customer-Management-ExpressJS-Backend/.env` (plantilla: `.env.example`):

| Variable | Default | Descripción |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | Host de MySQL |
| `DB_USER` | `root` | Usuario |
| `DB_PASSWORD` | `1234` | Contraseña (coincide con `docker-compose.yml`) |
| `DB_NAME` | `customer_manage` | Nombre de la base |
| `PORT` | `3000` | Puerto del servidor |
| `RUN_SEED` | `true` | Si no es `false`, siembra datos al arrancar (solo si la tabla está vacía) |

## Frontend

Backoffice unificado en `Customer-Management-Native-Frontend/index.html`:

- Tabla de customers con CRUD
- Panel de interactions del customer seleccionado
- Formulario de alta de interactions

## Workshop

Este repo es el punto de partida del workshop. El ejercicio principal está documentado en:

- [docs/workshop/04-mysql-to-sqlite.md](docs/workshop/04-mysql-to-sqlite.md) — migrar MySQL → SQLite con `better-sqlite3`
- [tests/README.md](Customer-Management-ExpressJS-Backend/tests/README.md) — implementar tests con Jest + Supertest (después de la migración)

## Troubleshooting

| Problema | Qué revisar |
|----------|-------------|
| El servidor no arranca | `docker compose ps` — MySQL debe estar healthy; credenciales en `.env` |
| Frontend vacío o errores de red | Backend en `:3000`; CORS ya está habilitado |
| Seed no inserta nada | Normal si `customers` ya tiene filas; o `RUN_SEED=false` |
| Puerto 3306 ocupado | Otro MySQL local; detenerlo o cambiar el mapeo en `docker-compose.yml` |

## Licencia

ISC
