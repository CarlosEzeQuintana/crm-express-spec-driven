function parseCustomerFilters(query) {
  const filters = {};
  if (query.name) filters.name = query.name;
  if (query.minSalary != null && query.maxSalary != null) {
    filters.minSalary = Number(query.minSalary);
    filters.maxSalary = Number(query.maxSalary);
  }
  return filters;
}

module.exports = { parseCustomerFilters };
