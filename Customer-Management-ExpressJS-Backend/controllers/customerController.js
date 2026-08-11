const customerService = require('../services/customerService');
const { parseCustomerFilters } = require('../utils/parseCustomerFilters');
const { resolveExportFilenameDate } = require('../utils/csvExport');

function handleError(res, error) {
  const status = error.statusCode || 500;
  res.status(status).json({ message: error.message });
}

async function list(req, res) {
  try {
    const filters = parseCustomerFilters(req.query);
    const customers = await customerService.listCustomers(filters);
    res.json(customers);
  } catch (error) {
    handleError(res, error);
  }
}

async function exportCustomers(req, res) {
  try {
    const filters = parseCustomerFilters(req.query);
    const date = resolveExportFilenameDate(req.query.exportDate);
    const csv = await customerService.exportCustomersCsv(filters);
    res
      .type('text/csv; charset=utf-8')
      .set('Content-Disposition', `attachment; filename="customers-${date}.csv"`)
      .send(csv);
  } catch (error) {
    handleError(res, error);
  }
}

async function getById(req, res) {
  try {
    const customer = await customerService.getCustomer(Number(req.params.id));
    res.json(customer);
  } catch (error) {
    handleError(res, error);
  }
}

async function create(req, res) {
  try {
    const customer = await customerService.createCustomer({
      name: req.body.name,
      address: req.body.address,
      salary: Number(req.body.salary),
    });
    res.status(201).json(customer);
  } catch (error) {
    handleError(res, error);
  }
}

async function update(req, res) {
  try {
    const customer = await customerService.updateCustomer(Number(req.params.id), {
      name: req.body.name,
      address: req.body.address,
      salary: Number(req.body.salary),
    });
    res.json(customer);
  } catch (error) {
    handleError(res, error);
  }
}

async function remove(req, res) {
  try {
    await customerService.deleteCustomer(Number(req.params.id));
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    handleError(res, error);
  }
}

module.exports = {
  list,
  exportCustomers,
  getById,
  create,
  update,
  remove,
};
