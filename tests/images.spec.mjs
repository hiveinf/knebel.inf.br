import { globSync, statSync } from 'node:fs';
import { test, expect } from './site.mjs';

test('o build gera apenas os dois arquivos WOFF2 latinos usados na tipografia', () => {
  const fonts = globSync('_astro/*.{woff,woff2}', { cwd: 'dist' }).sort();
  expect(fonts).toHaveLength(2);
  expect(fonts.every(file => file.endsWith('.woff2'))).toBe(true);
  expect(fonts.some(file => file.includes('dm-sans-latin-wght-normal'))).toBe(true);
  expect(fonts.some(file => file.includes('newsreader-latin-400-italic'))).toBe(true);
});

test('a abertura antecipa as duas fontes locais, sem duplicar downloads nem ultrapassar 64 KiB', async ({ page }) => {
  const requests = [];
  page.on('request', request => {
    if (request.resourceType() === 'font') requests.push(new URL(request.url()).pathname);
  });
  for (const path of ['/pt/', '/en/remote-it-support/', '/pt/calculadora-de-automacao/']) {
    requests.length = 0;
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const bytes = requests.reduce((sum, file) => sum + statSync('dist' + file).size, 0);
    expect(bytes, path).toBeLessThanOrEqual(64 * 1024);
    const hints = await page.locator('link[rel=preload][as=font][crossorigin]').evaluateAll(links =>
      links.map(link => new URL(link.href).pathname)
    );
    expect(hints).toHaveLength(2);
    expect(requests.sort()).toEqual(hints.sort());
    expect(hints.some(path => path.includes('newsreader-latin-400-italic'))).toBe(true);
    expect(hints.some(path => path.includes('dm-sans-latin-wght-normal'))).toBe(true);
  }
});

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

test('as páginas principais mantêm CLS <= 0,05 e LCP dentro do orçamento em laboratório', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PerformanceObserver de CLS e LCP é específico do Chromium');
  await page.addInitScript(() => {
    window.__vitals = { cls: 0, lcp: 0 };
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__vitals.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(list => {
      const last = list.getEntries().at(-1);
      if (last) window.__vitals.lcp = last.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  });

  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/pt/', '/en/', '/pt/software-sob-medida/', '/pt/suporte-tecnico-remoto/', '/pt/calculadora-de-automacao/', '/pt/comparador-de-ferramentas/']) {
      await page.goto(path, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter(img => img.loading !== 'lazy' || img.complete)
            .map(img => img.decode())
        );
      });
      await expect.poll(() => page.evaluate(() => window.__vitals.lcp), { message: `${path} (${width}px) LCP` }).toBeGreaterThan(0);
      const vitals = await page.evaluate(() => window.__vitals);
      expect.soft(vitals.cls, `${path} (${width}px) CLS`).toBeLessThanOrEqual(0.05);
      expect.soft(vitals.lcp, `${path} (${width}px) LCP`).toBeLessThanOrEqual(2500);
    }
  }
});
