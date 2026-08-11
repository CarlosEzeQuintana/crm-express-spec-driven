import { test, expect } from '../fixtures/test-base';
import { CustomerFormPage } from '../pages/CustomerFormPage';
import { buildCustomer, type CustomerData } from '../helpers/customer-factory';
import { getCustomers } from '../helpers/api-client';

const VALIDATION_MESSAGE = 'Completá nombre, dirección y salario.';

test.describe('Nuevo Customer — estado inicial', () => {
  test.beforeEach(async ({ cleanDb, page }) => {
    const form = new CustomerFormPage(page);
    await form.goto();
  });

  test('A1 — muestra modo alta por defecto', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.expectCreateMode();
    await expect(form.nameInput).toHaveValue('');
    await expect(form.addressInput).toHaveValue('');
    await expect(form.salaryInput).toHaveValue('');
  });

  test('A2 — muestra tabla vacía cuando no hay customers', async ({ page }) => {
    const form = new CustomerFormPage(page);
    await form.expectEmptyTable();
  });
});

test.describe('Nuevo Customer — creación exitosa', () => {
  test.beforeEach(async ({ cleanDb, page }) => {
    const form = new CustomerFormPage(page);
    await form.goto();
    await form.expectCreateMode();
  });

  test('B1 — crea un customer exitosamente', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer();

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess(customer);
  });

  test('B2 — acepta salario entero', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer({ salary: 82000 });

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess(customer);
  });

  test('B3 — acepta salario con decimales', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer({ salary: 75000.5 });

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess(customer);
  });

  test('B4 — acepta salario cero', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer({ salary: 0 });

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess(customer);
  });

  test('B5 — recorta espacios en nombre y dirección', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer({
      name: '  Ana E2E  ',
      address: '  Av. Siempre Viva 742  ',
    });

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess({
      name: 'Ana E2E',
      address: 'Av. Siempre Viva 742',
      salary: customer.salary,
    });
  });

  test('B6 — muestra caracteres especiales escapados en la tabla', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer({
      name: "O'Brien & Co.",
      address: 'Calle Ñandú 123',
    });

    await form.fillForm(customer);
    await form.submit();

    await form.expectCustomerInTable(customer);
    await expect(form.customersTable).not.toContainText('<script>');
  });
});

test.describe('Nuevo Customer — validaciones frontend', () => {
  const invalidCases: Array<{ id: string; data: Partial<CustomerData> }> = [
    { id: 'C1', data: { name: '', address: '', salary: '' } },
    { id: 'C2', data: { name: '', address: 'Calle 1', salary: 1000 } },
    { id: 'C3', data: { name: 'Ana', address: '', salary: 1000 } },
    { id: 'C4', data: { name: 'Ana', address: 'Calle 1', salary: '' } },
    { id: 'C5', data: { name: 'Ana', address: 'Calle 1', salary: 'abc' } },
    { id: 'C6', data: { name: '   ', address: 'Calle 1', salary: 1000 } },
    { id: 'C7', data: { name: 'Ana', address: '   ', salary: 1000 } },
  ];

  test.beforeEach(async ({ cleanDb, page }) => {
    const form = new CustomerFormPage(page);
    await form.goto();
  });

  for (const { id, data } of invalidCases) {
    test(`${id} — bloquea envío con datos inválidos`, async ({ page }) => {
      const form = new CustomerFormPage(page);

      await form.fillForm(data);
      await form.submit();

      await form.expectAlert('warning', VALIDATION_MESSAGE);
      await form.expectEmptyTable();
    });
  }
});

test.describe('Nuevo Customer — comportamiento UI', () => {
  test.beforeEach(async ({ cleanDb, page }) => {
    const form = new CustomerFormPage(page);
    await form.goto();
  });

  test('D1 — limpia el formulario', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer();

    await form.fillForm(customer);
    await form.clear();

    await expect(form.nameInput).toHaveValue('');
    await expect(form.addressInput).toHaveValue('');
    await expect(form.salaryInput).toHaveValue('');
    await form.expectAlertHidden();
    await form.expectCreateMode();
  });

  test('D2 — oculta warning al corregir y crear', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer();

    await form.submit();
    await form.expectAlert('warning', VALIDATION_MESSAGE);

    await form.fillForm(customer);
    await form.submit();

    await form.expectCreateSuccess(customer);
  });

  test('D3 — permite altas consecutivas', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const first = buildCustomer({ name: 'Primer E2E' });
    const second = buildCustomer({ name: 'Segundo E2E' });

    await form.fillForm(first);
    await form.submit();
    await form.expectCreateSuccess(first);

    await form.clear();
    await form.fillForm(second);
    await form.submit();
    await form.expectCreateSuccess(second);

    await form.expectRowCount(2);
    await form.expectCustomerInTable(first);
    await form.expectCustomerInTable(second);
  });
});

test.describe('Nuevo Customer — errores de API', () => {
  test('E1 — muestra error cuando la API rechaza la creación', async ({
    cleanDb,
    page,
  }) => {
    const form = new CustomerFormPage(page);
    await form.goto();

    await page.route('**/customers', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Error interno del servidor' }),
        });
        return;
      }
      await route.continue();
    });

    const customer = buildCustomer();
    await form.fillForm(customer);
    await form.submit();

    await form.expectAlert('danger', 'Error interno del servidor');
    await form.expectEmptyTable();
  });

  test('E2 — muestra error si la API no responde al cargar', async ({ page }) => {
    await page.route('**/customers', (route) => route.abort('failed'));

    const form = new CustomerFormPage(page);
    await form.goto();

    await form.expectAlert('danger', /Failed|fetch|HTTP/i);
  });
});

test.describe('Nuevo Customer — verificación API', () => {
  test('persiste el customer en la API tras creación exitosa', async ({
    cleanDb,
    page,
  }) => {
    const form = new CustomerFormPage(page);
    const customer = buildCustomer();

    await form.goto();
    await form.fillForm(customer);
    await form.submit();
    await form.expectCreateSuccess(customer);

    const customers = await getCustomers();
    expect(customers).toHaveLength(1);
    expect(customers[0].name).toBe(customer.name);
  });
});
