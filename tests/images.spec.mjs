import { statSync } from 'node:fs';
import { test, expect } from './site.mjs';

for (const [density, maxBytes] of [[1, 65000], [2, 185000], [3, 310000]]) {
  test.describe(`celular a ${density}x`, () => {
    test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: density });

    test('baixa uma única paisagem adequada à tela e preserva o enquadramento', async ({ page }) => {
      const requests = [];
      page.on('request', request => {
        if (request.url().includes('observatorio')) requests.push(request.url());
      });
      await page.goto('/pt/');
      const hero = page.locator('.hero img');
      const url = await hero.evaluate(async img => {
        await img.decode();
        return img.currentSrc;
      });
      expect(requests).toEqual([url]);
      expect(statSync('dist' + new URL(url).pathname).size).toBeLessThan(maxBytes);
      const frame = await hero.boundingBox();
      expect(frame.width).toBeCloseTo(390 * 1.7, 0);
      expect(frame.x + frame.width).toBeCloseTo(390, 0);
      expect(frame.y).toBeGreaterThanOrEqual(await page.locator('.hero .copy').evaluate(el => el.getBoundingClientRect().bottom));
    });
  });
}

test('as gravuras usam miniaturas na capa e no detalhe para telas pequenas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/en/', '/en/custom-software/']) {
    await page.goto(path);
    const artworks = page.locator('article img');
    await expect(artworks).toHaveCount(path === '/en/' ? 3 : 1);
    for (const img of await artworks.all()) {
      await img.scrollIntoViewIfNeeded();
      const url = await img.evaluate(async el => {
        await el.decode();
        return el.currentSrc;
      });
      expect(statSync('dist' + new URL(url).pathname).size).toBeLessThan(8000);
    }
  }
});
