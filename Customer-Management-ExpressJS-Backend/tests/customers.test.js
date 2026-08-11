const request = require('supertest');
const {
  db,
  resetDatabase,
  insertCustomer,
  seedTestCustomers,
} = require('./setup');
const app = require('../server');

const validCustomer = {
  name: 'Ana Pérez',
  address: 'Calle Falsa 123',
  salary: 75000,
};

const filterDataset = [
  { name: 'Ana Pérez', address: 'Calle 1', salary: 75000 },
  { name: 'Luis Gómez', address: 'Av. Siempre Viva 742', salary: 82000 },
  { name: 'Ana García', address: 'Calle 2', salary: 60000 },
  { name: 'Carlos Ruiz', address: 'Calle 3', salary: 95000 },
];

const CSV_HEADER = 'id,name,address,salary';

const getCsvLines = (text) => text.trim().split('\n');

const createCustomer = (overrides = {}) =>
  request(app)
    .post('/customers')
    .send({ ...validCustomer, ...overrides });

beforeEach(() => {
  resetDatabase();
});

afterAll(() => {
  db.close();
});

describe('GET /customers', () => {
  test('returns an empty list when there are no customers', async () => {
    const res = await request(app).get('/customers');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns all customers', async () => {
    seedTestCustomers([
      validCustomer,
      { name: 'Luis Gómez', address: 'Av. Siempre Viva 742', salary: 82000 },
    ]);

    const res = await request(app).get('/customers');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject(validCustomer);
    expect(res.body[1].name).toBe('Luis Gómez');
  });
});

describe('GET /customers filters', () => {
  beforeEach(() => {
    seedTestCustomers(filterDataset);
  });

  test('returns all customers without filters', async () => {
    const res = await request(app).get('/customers');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  test('filters by partial name match', async () => {
    const res = await request(app).get('/customers').query({ name: 'Ana' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((c) => c.name)).toEqual(['Ana Pérez', 'Ana García']);
  });

  test('filters by salary range when both params are present', async () => {
    const res = await request(app)
      .get('/customers')
      .query({ minSalary: 50000, maxSalary: 80000 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((c) => c.name)).toEqual(['Ana Pérez', 'Ana García']);
  });

  test('ignores salary filter when only minSalary is provided', async () => {
    const res = await request(app).get('/customers').query({ minSalary: 50000 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  test('ignores salary filter when only maxSalary is provided', async () => {
    const res = await request(app).get('/customers').query({ maxSalary: 80000 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);
  });

  test('combines name and salary filters with implicit AND', async () => {
    const res = await request(app)
      .get('/customers')
      .query({ name: 'Ana', minSalary: 70000, maxSalary: 80000 });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('Ana Pérez');
  });

  test('returns empty list when no customers match filters', async () => {
    const res = await request(app).get('/customers').query({ name: 'NoExiste' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('GET /customers/export', () => {
  test('exports all customers without filters', async () => {
    seedTestCustomers(filterDataset);

    const res = await request(app).get('/customers/export');

    expect(res.status).toBe(200);
    const lines = getCsvLines(res.text);
    expect(lines[0]).toBe(CSV_HEADER);
    expect(lines).toHaveLength(5);
    expect(res.text).toContain('Ana Pérez');
    expect(res.text).toContain('Carlos Ruiz');
  });

  test('exports only customers matching name filter', async () => {
    seedTestCustomers(filterDataset);

    const res = await request(app).get('/customers/export').query({ name: 'Ana' });

    expect(res.status).toBe(200);
    const lines = getCsvLines(res.text);
    expect(lines).toHaveLength(3);
    expect(res.text).toContain('Ana Pérez');
    expect(res.text).toContain('Ana García');
    expect(res.text).not.toContain('Luis Gómez');
  });

  test('exports only customers within salary range', async () => {
    seedTestCustomers(filterDataset);

    const res = await request(app)
      .get('/customers/export')
      .query({ minSalary: 50000, maxSalary: 80000 });

    expect(res.status).toBe(200);
    const lines = getCsvLines(res.text);
    expect(lines).toHaveLength(3);
    expect(res.text).toContain('Ana Pérez');
    expect(res.text).toContain('Ana García');
    expect(res.text).not.toContain('Carlos Ruiz');
  });

  test('returns CSV with header only when no customers match filters', async () => {
    seedTestCustomers(filterDataset);

    const res = await request(app).get('/customers/export').query({ name: 'NoExiste' });

    expect(res.status).toBe(200);
    expect(getCsvLines(res.text)).toEqual([CSV_HEADER]);
  });

  test('escapes special characters in address according to RFC 4180', async () => {
    insertCustomer({
      name: 'Test User',
      address: 'Calle 1, piso "2"\nBarrio',
      salary: 50000,
    });

    const res = await request(app).get('/customers/export');

    expect(res.status).toBe(200);
    expect(res.text).toContain('"Calle 1, piso ""2""\nBarrio"');
  });

  test('does not alter existing customer data', async () => {
    seedTestCustomers(filterDataset);

    const before = await request(app).get('/customers');
    await request(app).get('/customers/export');
    const after = await request(app).get('/customers');

    expect(after.status).toBe(200);
    expect(after.body).toEqual(before.body);
  });
});

describe('GET /customers/export headers and exportDate', () => {
  test('sets CSV content type and attachment disposition', async () => {
    jest.useFakeTimers({ now: new Date('2026-08-11T12:00:00.000Z') });
    insertCustomer(validCustomer);

    const res = await request(app).get('/customers/export');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toBe(
      'attachment; filename="customers-2026-08-11.csv"'
    );

    jest.useRealTimers();
  });

  test('uses valid exportDate in filename', async () => {
    insertCustomer(validCustomer);

    const res = await request(app)
      .get('/customers/export')
      .query({ exportDate: '2026-03-15' });

    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toBe(
      'attachment; filename="customers-2026-03-15.csv"'
    );
  });

  test('falls back to UTC date when exportDate is invalid', async () => {
    jest.useFakeTimers({ now: new Date('2026-08-11T12:00:00.000Z') });
    insertCustomer(validCustomer);

    const res = await request(app)
      .get('/customers/export')
      .query({ exportDate: '15-03-2026' });

    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toBe(
      'attachment; filename="customers-2026-08-11.csv"'
    );

    jest.useRealTimers();
  });

  test('falls back to UTC date when exportDate is absent', async () => {
    jest.useFakeTimers({ now: new Date('2026-08-11T12:00:00.000Z') });
    insertCustomer(validCustomer);

    const res = await request(app).get('/customers/export');

    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toBe(
      'attachment; filename="customers-2026-08-11.csv"'
    );

    jest.useRealTimers();
  });
});

describe('POST /customers', () => {
  test('creates a customer and returns 201', async () => {
    const res = await createCustomer();

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(validCustomer);
    expect(res.body.id).toBeDefined();
  });

  test('rejects missing fields with 400', async () => {
    const res = await request(app).post('/customers').send({ name: 'Solo nombre' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/required/i);
  });
});

describe('GET /customers/:id', () => {
  test('returns a customer when it exists', async () => {
    const created = insertCustomer(validCustomer);

    const res = await request(app).get(`/customers/${created.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.id, ...validCustomer });
  });

  test('returns 404 when customer does not exist', async () => {
    const res = await request(app).get('/customers/9999');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Customer not found');
  });
});

describe('PUT /customers/:id', () => {
  test('updates an existing customer', async () => {
    const created = insertCustomer(validCustomer);
    const updated = {
      name: 'Ana Actualizada',
      address: 'Nueva Dirección 1',
      salary: 90000,
    };

    const res = await request(app).put(`/customers/${created.id}`).send(updated);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: created.id, ...updated });
  });

  test('returns 404 when updating a non-existent customer', async () => {
    const res = await request(app).put('/customers/9999').send(validCustomer);

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Customer not found');
  });
});

describe('DELETE /customers/:id', () => {
  test('deletes an existing customer', async () => {
    const created = insertCustomer(validCustomer);

    const res = await request(app).delete(`/customers/${created.id}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Customer deleted successfully');

    const check = await request(app).get(`/customers/${created.id}`);
    expect(check.status).toBe(404);
  });

  test('returns 404 when deleting a non-existent customer', async () => {
    const res = await request(app).delete('/customers/9999');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Customer not found');
  });
});
