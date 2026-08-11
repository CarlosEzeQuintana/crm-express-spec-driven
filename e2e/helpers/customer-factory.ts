export type CustomerData = {
  name: string;
  address: string;
  salary: number | string;
};

let counter = 0;

export function buildCustomer(overrides: Partial<CustomerData> = {}): CustomerData {
  counter += 1;
  const suffix = `${Date.now()}-${counter}`;

  return {
    name: `E2E Customer ${suffix}`,
    address: `Calle Test ${suffix}`,
    salary: 75000,
    ...overrides,
  };
}

export function formatSalaryForTable(value: number): string {
  return Number(value).toLocaleString('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}
