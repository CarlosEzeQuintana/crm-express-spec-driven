const { db } = require('../database/connection');

function findByCustomerId(customerId) {
  return db
    .prepare(
      'SELECT * FROM interactions WHERE customer_id = ? ORDER BY interaction_date DESC'
    )
    .all(customerId);
}

function create(customerId, { description, interactionDate }) {
  const result = db
    .prepare(
      'INSERT INTO interactions (customer_id, description, interaction_date) VALUES (?, ?, ?)'
    )
    .run(customerId, description, interactionDate);
  return db
    .prepare('SELECT * FROM interactions WHERE id = ?')
    .get(result.lastInsertRowid);
}

module.exports = {
  findByCustomerId,
  create,
};
