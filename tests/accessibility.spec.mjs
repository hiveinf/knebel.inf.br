import { globSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from './site.mjs';

const require = createRequire(import.meta.url);
const paths = [...globSync('*/**/index.html', { cwd: 'dist' }).map(file => '/' + file.replace(/index\.html$/, '')), '/404.html'];

for (const [width, directory] of [[320, 'dist'], [768, '.astro/test-ga4'], [1366, 'dist']]) {
  test.describe(`${width} px`, () => {
    test.use({ directory, viewport: { width, height: 800 }, reducedMotion: 'reduce' });

    test('as páginas não exigem rolagem horizontal e passam nas verificações do axe', async ({ page }) => {
      test.setTimeout(60000);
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
