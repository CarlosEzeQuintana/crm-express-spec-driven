import { test, expect } from '../fixtures/test-base';
import { CustomerFormPage } from '../pages/CustomerFormPage';
import { createCustomer } from '../helpers/api-client';

const EXPORT_DATASET = [
  { name: 'Ana Export E2E', address: 'Calle Ana 1', salary: 75000 },
  { name: 'Luis Export E2E', address: 'Calle Luis 2', salary: 82000 },
  { name: 'Ana García Export E2E', address: 'Calle García 3', salary: 60000 },
];

const CSV_HEADER = 'id,name,address,salary';

function getCsvLines(text: string) {
  return text.trim().split('\n');
}

function localDateISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function seedExportDataset() {
  for (const customer of EXPORT_DATASET) {
    await createCustomer(customer);
  }
}

test.describe('Exportación CSV de customers', () => {
  test.beforeEach(async ({ cleanDb, page }) => {
    await seedExportDataset();
    const form = new CustomerFormPage(page);
    await form.goto();
    await form.expectRowCount(3);
  });

  test('E1 — exportar sin filtros descarga CSV con todos los customers', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const expectedFilename = `customers-${localDateISO()}.csv`;

    const download = await form.exportCsv();
    const content = await form.readDownloadContent(download);

    expect(download.suggestedFilename()).toBe(expectedFilename);
    const lines = getCsvLines(content);
    expect(lines[0]).toBe(CSV_HEADER);
    expect(lines).toHaveLength(4);
    expect(content).toContain('Ana Export E2E');
    expect(content).toContain('Luis Export E2E');
    expect(content).toContain('Ana García Export E2E');
  });

  test('E2 — exportar con filtro name contiene solo customers coincidentes', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.filterNameInput.fill('Ana');
    const download = await form.exportCsv();
    const content = await form.readDownloadContent(download);

    const lines = getCsvLines(content);
    expect(lines).toHaveLength(3);
    expect(content).toContain('Ana Export E2E');
    expect(content).toContain('Ana García Export E2E');
    expect(content).not.toContain('Luis Export E2E');
  });

  test('E3 — exportar sin coincidencias descarga CSV con solo la cabecera', async ({ page }) => {
    const form = new CustomerFormPage(page);

    await form.filterNameInput.fill('NoExisteXYZ');
    const download = await form.exportCsv();
    const content = await form.readDownloadContent(download);

    expect(getCsvLines(content)).toEqual([CSV_HEADER]);
    await form.expectAlertHidden();
  });

  test('E4 — URL incluye exportDate y filtros; filename correcto', async ({ page }) => {
    const form = new CustomerFormPage(page);
    const expectedDate = localDateISO();

    await form.filterNameInput.fill('Ana');
    await form.filterMinSalaryInput.fill('50000');
    await form.filterMaxSalaryInput.fill('80000');

    const requestPromise = page.waitForRequest(
      (req) => req.url().includes('/customers/export') && req.method() === 'GET'
    );
    const downloadPromise = form.exportCsv();

    const request = await requestPromise;
    const download = await downloadPromise;
    const url = new URL(request.url());

    expect(url.pathname).toMatch(/\/customers\/export$/);
    expect(url.searchParams.get('name')).toBe('Ana');
    expect(url.searchParams.get('minSalary')).toBe('50000');
    expect(url.searchParams.get('maxSalary')).toBe('80000');
    expect(url.searchParams.get('exportDate')).toBe(expectedDate);
    expect(download.suggestedFilename()).toBe(`customers-${expectedDate}.csv`);
  });
});
