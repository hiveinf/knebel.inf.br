import { globSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect, GA4_DIR } from './site.mjs';

const require = createRequire(import.meta.url);
const paths = [...globSync('*/**/index.html', { cwd: 'dist' }).map(file => '/' + file.replace(/index\.html$/, '')), '/404.html'];

for (const [width, directory] of [[320, 'dist'], [768, GA4_DIR], [1366, 'dist']]) {
  test.describe(`${width} px`, () => {
    test.use({ directory, viewport: { width, height: 800 }, reducedMotion: 'reduce' });

    test('as páginas não exigem rolagem horizontal e passam nas verificações do axe', async ({ page }) => {
      test.setTimeout(60000);
      expect(paths.length).toBeGreaterThan(1);
      for (const path of paths) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect.soft(overflow, path).toBeLessThanOrEqual(1);
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const violations = await page.evaluate(async () => {
          const { violations } = await window.axe.run(document);
          return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target) }));
        });
        expect.soft(violations, path).toEqual([]);
      }
    });
  });
}

test('a primeira tabulação pula a navegação e o foco segue no conteúdo nos dois idiomas', async ({ page }) => {
  for (const path of ['/pt/', '/en/it-consulting/', '/pt/calculadora-de-automacao/']) {
    await page.goto(path);
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(path + '#conteudo');
    await page.keyboard.press('Tab');
    await expect(page.locator('main :focus')).toHaveCount(1);
  }
});

test.describe('texto ampliado no celular', () => {
  test.use({ directory: GA4_DIR, viewport: { width: 320, height: 700 }, reducedMotion: 'reduce' });

  test('mantém navegação, contato e decisões de privacidade dentro da tela a 200%', async ({ page }) => {
    expect(paths.length).toBeGreaterThan(1);
    for (const path of paths) {
      await page.goto(path);
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => {
        const elements = [document.documentElement, ...document.querySelectorAll('nav, #contato, #analytics, #analytics button')];
        return Math.max(...elements.map(element => element.scrollWidth - element.clientWidth));
      });
      expect.soft(overflow, path).toBeLessThanOrEqual(1);
      if (path === '/404.html') continue;

      const decline = page.locator('[data-decline]');
      const accept = page.locator('[data-accept]');
      await expect(decline).toBeVisible();
      await expect(accept).toBeVisible();
      const [first, second] = await Promise.all([decline.boundingBox(), accept.boundingBox()]);
      expect.soft(second.y, path).toBeGreaterThanOrEqual(first.y + first.height);
      await decline.click();
      const email = page.locator('#contato a.general');
      await email.scrollIntoViewIfNeeded();
      await expect(email).toBeInViewport({ ratio: 0.99 });
      const lines = await page.locator('nav a[hreflang]').evaluate(link => {
        const range = document.createRange();
        range.selectNodeContents(link);
        return range.getClientRects().length;
      });
      expect.soft(lines, path).toBe(1);
      await page.evaluate(() => localStorage.clear());
    }
  });
});
