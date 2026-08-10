const { db } = require('../database/connection');

function findAll(filters = {}) {
  let sql = 'SELECT * FROM customers WHERE 1=1';
  const params = [];

  if (filters.name) {
    sql += ' AND name LIKE ?';
    params.push(`%${filters.name}%`);
  }

  if (filters.minSalary != null && filters.maxSalary != null) {
    sql += ' AND salary BETWEEN ? AND ?';
    params.push(filters.minSalary, filters.maxSalary);
  }

  sql += ' ORDER BY id ASC';
  return db.prepare(sql).all(...params);
}

function findById(id) {
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id) || null;
}

function create({ name, address, salary }) {
  const result = db
    .prepare('INSERT INTO customers (name, address, salary) VALUES (?, ?, ?)')
    .run(name, address, salary);
  return findById(result.lastInsertRowid);
}

function update(id, { name, address, salary }) {
  db.prepare(
    'UPDATE customers SET name = ?, address = ?, salary = ? WHERE id = ?'
  ).run(name, address, salary, id);
  return findById(id);
}

function remove(id) {
  db.prepare('DELETE FROM interactions WHERE customer_id = ?').run(id);
  const result = db.prepare('DELETE FROM customers WHERE id = ?').run(id);
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
