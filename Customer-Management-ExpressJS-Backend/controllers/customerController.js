const customerService = require('../services/customerService');

function handleError(res, error) {
  const status = error.statusCode || 500;
  res.status(status).json({ message: error.message });
}

async function list(req, res) {
  try {
    const filters = {};
    if (req.query.name) filters.name = req.query.name;
    if (req.query.minSalary != null && req.query.maxSalary != null) {
      filters.minSalary = Number(req.query.minSalary);
      filters.maxSalary = Number(req.query.maxSalary);
    }
    const customers = await customerService.listCustomers(filters);
    res.json(customers);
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
  getById,
  create,
  update,
  remove,
};
