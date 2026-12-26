import { test as base, expect } from '@playwright/test';
import { GTM_GLOB } from './constants.mjs';

export * from './constants.mjs';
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

export async function fakeClipboard(page, mode = 'granted') {
  await page.addInitScript(mode => {
    window.copies = [];
    window.pendingCopies = [];
    if (mode === 'unavailable') {
      Object.defineProperty(navigator, 'clipboard', { value: undefined });
      return;
    }
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async text => {
          if (mode === 'denied') throw new DOMException('Denied', 'NotAllowedError');
          if (mode === 'pending') {
            const request = Promise.withResolvers();
            window.pendingCopies.push(request);
            await request.promise;
          }
          window.copies.push(text);
        },
      },
    });
  }, mode);
}

export async function stubGtm(page) {
  await page.route(GTM_GLOB, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
}

export async function dataLayerCommands(page) {
  return page.evaluate(() => (window.dataLayer ?? []).map(args => [...args]));
}

export async function dataLayerEvents(page) {
  return page.evaluate(() => (window.dataLayer ?? [])
    .filter(args => args[0] === 'event').map(args => [...args]));
}

export { expect };
