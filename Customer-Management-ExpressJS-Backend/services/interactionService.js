const customerService = require('./customerService');
const interactionRepository = require('../repositories/interactionRepository');

async function listInteractions(customerId) {
  await customerService.getCustomer(customerId);
  return interactionRepository.findByCustomerId(customerId);
}

async function createInteraction(customerId, payload) {
  await customerService.getCustomer(customerId);
  if (!payload.description || !payload.interactionDate) {
    const error = new Error('description and interactionDate are required');
    error.statusCode = 400;
    throw error;
  }
  return interactionRepository.create(customerId, payload);
}

module.exports = {
  listInteractions,
  createInteraction,
};
