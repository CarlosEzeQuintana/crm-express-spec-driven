import { type Locator, type Page, expect } from '@playwright/test';
import {
  type CustomerData,
  formatSalaryForTable,
} from '../helpers/customer-factory';

export type AlertType = 'success' | 'warning' | 'danger';

export class CustomerFormPage {
  readonly page: Page;
  readonly title: Locator;
  readonly modeBadge: Locator;
  readonly nameInput: Locator;
  readonly addressInput: Locator;
  readonly salaryInput: Locator;
  readonly saveButton: Locator;
  readonly clearButton: Locator;
  readonly deleteButton: Locator;
  readonly alert: Locator;
  readonly customersTable: Locator;
  readonly customersEmpty: Locator;
  readonly customersLoading: Locator;
  readonly selectedCustomerLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('#customerFormTitle');
    this.modeBadge = page.locator('#customerFormMode');
    this.nameInput = page.getByTestId('customer-name');
    this.addressInput = page.getByTestId('customer-address');
    this.salaryInput = page.getByTestId('customer-salary');
    this.saveButton = page.getByTestId('customer-save');
    this.clearButton = page.getByTestId('customer-clear');
    this.deleteButton = page.locator('#btnDeleteCustomer');
    this.alert = page.getByTestId('customer-alert');
    this.customersTable = page.getByTestId('customers-table-body');
    this.customersEmpty = page.locator('#customersEmpty');
    this.customersLoading = page.locator('#customersLoading');
    this.selectedCustomerLabel = page.locator('#selectedCustomerLabel');
  }

  async goto() {
    await this.page.goto('/');
    await this.waitForTableLoaded();
  }

  async waitForTableLoaded() {
    await expect(this.customersLoading).toBeHidden({ timeout: 10_000 });
  }

  async fillForm(data: Partial<CustomerData>) {
    if (data.name !== undefined) {
      await this.nameInput.fill(String(data.name));
    }
    if (data.address !== undefined) {
      await this.addressInput.fill(String(data.address));
    }
    if (data.salary !== undefined) {
      const salary = String(data.salary);
      if (salary === '' || Number.isNaN(Number(salary))) {
        await this.salaryInput.evaluate((el, value) => {
          (el as HTMLInputElement).value = value;
        }, salary);
      } else {
        await this.salaryInput.fill(salary);
      }
    }
  }

  async submit() {
    await this.saveButton.click();
  }

  async clear() {
    await this.clearButton.click();
  }

  async expectCreateMode() {
    await expect(this.title).toHaveText('Nuevo customer');
    await expect(this.modeBadge).toHaveText('Alta');
    await expect(this.modeBadge).toHaveClass(/text-bg-success/);
    await expect(this.deleteButton).toBeHidden();
  }

  async expectAlert(type: AlertType, message: string | RegExp) {
    await expect(this.alert).toBeVisible();
    await expect(this.alert).toHaveClass(new RegExp(`alert-${type}`));
    await expect(this.alert).toHaveText(message);
  }

  async expectAlertHidden() {
    await expect(this.alert).toBeHidden();
  }

  async expectEmptyTable() {
    await expect(this.customersEmpty).toBeVisible();
    await expect(this.customersTable.locator('tr')).toHaveCount(0);
  }

  async expectCustomerInTable(customer: CustomerData) {
    const salary = Number(customer.salary);
    const row = this.customersTable.locator('tr', { hasText: customer.name });
    await expect(row).toBeVisible();
    await expect(row).toContainText(customer.address);
    await expect(row).toContainText(formatSalaryForTable(salary));
  }

  async expectSelectedCustomer(name: string) {
    const trimmed = name.trim();
    const row = this.customersTable.locator('tr.selected', { hasText: trimmed });
    await expect(row).toBeVisible();
    await expect(this.selectedCustomerLabel).toContainText(`Customer: ${trimmed}`);
  }

  async expectCreateSuccess(customer: CustomerData) {
    await this.waitForTableLoaded();
    const normalized = {
      ...customer,
      name: String(customer.name).trim(),
      address: String(customer.address).trim(),
    };
    await this.expectCustomerInTable(normalized);
    await this.expectSelectedCustomer(normalized.name);
  }

  async expectRowCount(count: number) {
    await expect(this.customersTable.locator('tr')).toHaveCount(count);
  }
}
