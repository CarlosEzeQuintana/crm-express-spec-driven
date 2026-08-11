const customerRepository = require('../repositories/customerRepository');
const { customersToCsv } = require('../utils/csvExport');

async function listCustomers(filters) {
  return customerRepository.findAll(filters);
}

async function exportCustomersCsv(filters) {
  const rows = await customerRepository.findAll(filters);
  return customersToCsv(rows);
}

async function getCustomer(id) {
  const customer = await customerRepository.findById(id);
  if (!customer) {
    const error = new Error('Customer not found');
    error.statusCode = 404;
    throw error;
  }
  return customer;
}

async function createCustomer(payload) {
  if (!payload.name || !payload.address || payload.salary == null) {
    const error = new Error('name, address and salary are required');
    error.statusCode = 400;
    throw error;
  }
  return customerRepository.create(payload);
}

async function updateCustomer(id, payload) {
  await getCustomer(id);
  if (!payload.name || !payload.address || payload.salary == null) {
    const error = new Error('name, address and salary are required');
    error.statusCode = 400;
    throw error;
  }
  return customerRepository.update(id, payload);
}

async function deleteCustomer(id) {
  await getCustomer(id);
  await customerRepository.remove(id);
}

module.exports = {
  listCustomers,
  exportCustomersCsv,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
