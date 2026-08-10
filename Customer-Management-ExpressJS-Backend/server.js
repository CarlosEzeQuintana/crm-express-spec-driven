require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const customerRoutes = require('./routes/customerRoutes');
const { seedDatabase } = require('./database/seed');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Simple CRM API</title></head>
<body style="font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; line-height: 1.5;">
  <h1>Simple CRM — API</h1>
  <p>El backend está corriendo. Esta URL es la <strong>API REST</strong>, no el backoffice visual.</p>
  <h2>Probar la API</h2>
  <ul>
    <li><a href="/customers">GET /customers</a> — listar customers (JSON)</li>
  </ul>
  <h2>Frontend (UI)</h2>
  <p>Abrí en el navegador el archivo:</p>
  <p><code>Customer-Management-Native-Frontend/index.html</code></p>
  <p>Desde la carpeta raíz del repo (hermana del backend).</p>
</body>
</html>`);
});

app.use('/customers', customerRoutes);

const PORT = process.env.PORT || 3000;

async function startServer() {
  if (process.env.RUN_SEED !== 'false') {
    await seedDatabase();
  }

  if (require.main === module) {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API:  http://localhost:${PORT}/customers`);
      console.log(`UI:   abrir ../Customer-Management-Native-Frontend/index.html en el navegador`);
    });
  }
}

startServer().catch((error) => {
  console.error('Failed to start server:', error.message || error);
  console.error('Ensure the SQLite database can be created at data/crm.db. See README.md');

  process.exit(1);
});

module.exports = app;
