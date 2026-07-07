const { query } = require('../database/connection');

async function findAll(filters = {}) {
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
  return query(sql, params);
}

async function findById(id) {
  const rows = await query('SELECT * FROM customers WHERE id = ?', [id]);
  return rows[0] || null;
}

async function create({ name, address, salary }) {
  const result = await query(
    'INSERT INTO customers (name, address, salary) VALUES (?, ?, ?)',
    [name, address, salary]
  );
  return findById(result.insertId);
}

async function update(id, { name, address, salary }) {
  await query(
    'UPDATE customers SET name = ?, address = ?, salary = ? WHERE id = ?',
    [name, address, salary, id]
  );
  return findById(id);
}

async function remove(id) {
  await query('DELETE FROM interactions WHERE customer_id = ?', [id]);
  const result = await query('DELETE FROM customers WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
