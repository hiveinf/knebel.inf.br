import { test as base, expect } from '@playwright/test';

export const origin = 'https://knebel.inf.br';

// Test the exact Pages artifact, including redirects and secure storage, without external requests.
export const test = base.extend({
  baseURL: origin,
  directory: 'dist',
  page: async ({ page, directory }, use) => {
    await page.context().route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      await route.fulfill({ path: directory + path });
    });
    await use(page);
  },
});

export { expect };
