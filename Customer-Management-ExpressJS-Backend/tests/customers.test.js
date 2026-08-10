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
