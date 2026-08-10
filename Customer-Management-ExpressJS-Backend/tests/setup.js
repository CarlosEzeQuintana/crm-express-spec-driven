/**
 * Test DB setup — SQLite in-memory, schema via connection.js, helpers for reset/seed.
 * Env must be set before requiring database/connection (or server).
 */

process.env.NODE_ENV = 'test';
process.env.RUN_SEED = 'false';
process.env.DB_PATH = ':memory:';

const { db } = require('../database/connection');

function resetDatabase() {
  db.exec('DELETE FROM interactions');
  db.exec('DELETE FROM customers');

  const hasSequence = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='sqlite_sequence'")
    .get();
  if (hasSequence) {
    db.exec(
      "DELETE FROM sqlite_sequence WHERE name IN ('customers', 'interactions')"
    );
  }
}

function insertCustomer({ name, address, salary }) {
  const result = db
    .prepare('INSERT INTO customers (name, address, salary) VALUES (?, ?, ?)')
    .run(name, address, salary);
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
}

/** Optional fixture data for tests (does not use production seed). */
function seedTestCustomers(customers = []) {
  const insert = db.prepare(
    'INSERT INTO customers (name, address, salary) VALUES (?, ?, ?)'
  );
  const run = db.transaction((rows) => {
    for (const c of rows) {
      insert.run(c.name, c.address, c.salary);
    }
  });
  run(customers);
  return db.prepare('SELECT * FROM customers ORDER BY id ASC').all();
}

module.exports = {
  db,
  resetDatabase,
  insertCustomer,
  seedTestCustomers,
};
