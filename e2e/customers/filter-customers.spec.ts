import { test, expect } from '../fixtures/test-base';
import { CustomerFormPage } from '../pages/CustomerFormPage';
import { createCustomer } from '../helpers/api-client';

const FILTER_DATASET = [
  { name: 'Ana Filter E2E', address: 'Calle Ana 1', salary: 75000 },
  { name: 'Luis Filter E2E', address: 'Calle Luis 2', salary: 82000 },
  { name: 'Ana García E2E', address: 'Calle García 3', salary: 60000 },
];

async function seedFilterDataset() {
  for (const customer of FILTER_DATASET) {
    await createCustomer(customer);
  }
}

test.describe('Filtros de customers', () => {
  test.beforeEach(async ({ cleanDb, page }) => {
    await seedFilterDataset();
    const form = new CustomerFormPage(page);
    await form.goto();
    await form.expectRowCount(3);
  });

  test('F1 — filtro por nombre muestra solo customers coincidentes', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.applyFilters({ name: 'Ana' });

    await form.expectRowCount(2);
    await form.expectCustomerInTable(FILTER_DATASET[0]);
    await form.expectCustomerInTable(FILTER_DATASET[2]);
    await form.expectCustomerNotInTable(FILTER_DATASET[1].name);
  });

  test('F2 — rango salarial muestra solo customers del rango', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.applyFilters({ minSalary: 70000, maxSalary: 80000 });

    await form.expectRowCount(1);
    await form.expectCustomerInTable(FILTER_DATASET[0]);
    await form.expectCustomerNotInTable(FILTER_DATASET[1].name);
    await form.expectCustomerNotInTable(FILTER_DATASET[2].name);
  });

  test('F3 — filtros sin coincidencias muestran tabla vacía sin error', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.applyFilters({ name: 'NoExisteXYZ' });

    await form.expectEmptyTable();
    await form.expectAlertHidden();
  });

  test('F4 — limpiar filtros restaura la lista completa', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.applyFilters({ name: 'Ana' });
    await form.expectRowCount(2);

    await form.clearFilters();

    await form.expectRowCount(3);
    await form.expectCustomerInTable(FILTER_DATASET[0]);
    await form.expectCustomerInTable(FILTER_DATASET[1]);
    await form.expectCustomerInTable(FILTER_DATASET[2]);
  });

  test('F5 — solo minSalary no envía filtro salarial (lista completa)', async ({ page }) => {
    const form = new CustomerFormPage(page);

    const requestPromise = page.waitForRequest(
      (req) => req.url().includes('/customers') && req.method() === 'GET'
    );

    await form.filterMinSalaryInput.fill('70000');
    await form.filterApplyButton.click();
    await form.waitForTableLoaded();

    const request = await requestPromise;
    const url = new URL(request.url());

    expect(url.searchParams.has('minSalary')).toBe(false);
    expect(url.searchParams.has('maxSalary')).toBe(false);
    await form.expectRowCount(3);
  });
});
