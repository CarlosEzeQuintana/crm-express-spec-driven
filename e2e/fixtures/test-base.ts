import { test as base } from '@playwright/test';
import { resetCustomers } from '../helpers/api-client';

export const test = base.extend({
  cleanDb: async ({}, use) => {
    await resetCustomers();
    await use(undefined);
    await resetCustomers();
  },
});

export { expect } from '@playwright/test';
