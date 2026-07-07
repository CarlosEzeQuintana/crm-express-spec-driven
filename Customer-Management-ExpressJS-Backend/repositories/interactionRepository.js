const { query } = require('../database/connection');

async function findByCustomerId(customerId) {
  return query(
    'SELECT * FROM interactions WHERE customer_id = ? ORDER BY interaction_date DESC',
    [customerId]
  );
}

async function create(customerId, { description, interactionDate }) {
  const result = await query(
    'INSERT INTO interactions (customer_id, description, interaction_date) VALUES (?, ?, ?)',
    [customerId, description, interactionDate]
  );
  const rows = await query('SELECT * FROM interactions WHERE id = ?', [result.insertId]);
  return rows[0];
}

module.exports = {
  findByCustomerId,
  create,
};
