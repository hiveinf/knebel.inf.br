import { globSync, readFileSync } from 'node:fs';
import { test, expect, origin, GA4_DIR, GA4_ID } from './site.mjs';

test.describe('endereço inexistente', () => {
  test.use({ directory: GA4_DIR, javaScriptEnabled: false });

  test('oferece os caminhos de volta nos dois idiomas sem tag, redirecionamento ou dados da URL', async ({ page, directory }) => {
    const missing = '/pt/antigo/arquivo/?id=privado';
    await page.route(origin + missing, route => route.fulfill({ status: 404, path: directory + '/404.html' }));
    await page.goto(missing);
    await expect(page).toHaveURL(missing);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('script, meta[http-equiv=refresh], [data-analytics]')).toHaveCount(0);
    expect(await page.content()).not.toMatch(new RegExp(`privado|${GA4_ID}|googletagmanager|google-analytics`));
    expect(readFileSync(directory + '/sitemap.xml', 'utf8')).not.toContain('/404');
    await page.locator('nav[lang="en"] a[href="/en/remote-it-support/"]').click();
    await expect(page).toHaveURL('/en/remote-it-support/');
  });
});

test('todos os links internos, recursos e destinos de acessibilidade existem no build', async ({ page }) => {
  for (const directory of ['dist', GA4_DIR]) {
    const files = new Set(
      globSync('**/*', { cwd: directory, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => (entry.parentPath ? entry.parentPath + '/' : '') + entry.name)
        .map(file => file.replace(/\\/g, '/').replace(new RegExp(`^${directory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?`), ''))
    );
    const html = [...files].filter(file => file.endsWith('.html')).map(file => ({
      file, text: readFileSync(directory + '/' + file, 'utf8'),
    }));
    expect(html.length, directory).toBeGreaterThan(0);
    const documents = await page.evaluate(entries => entries.map(({ file, text }) => {
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const ids = [...doc.querySelectorAll('[id]')].map(el => el.id);
      const urls = [...doc.querySelectorAll('[href], [src]')].map(el => el.getAttribute('href') ?? el.getAttribute('src'));
      for (const img of doc.querySelectorAll('img[srcset]')) {
        urls.push(...img.srcset.split(',').map(candidate => candidate.trim().split(/\s/)[0]));
      }
      const targets = ['aria-controls', 'aria-labelledby', 'aria-describedby', 'for'].flatMap(attribute =>
        [...doc.querySelectorAll(`[${attribute}]`)].flatMap(el => el.getAttribute(attribute).split(/\s+/))
      );
      return { file, ids, urls, targets };
    }), html);

    const errors = [];
    for (const { file, ids, urls, targets } of documents) {
      if (new Set(ids).size !== ids.length) errors.push(file + ' tem IDs repetidos');
      for (const id of targets) {
        if (!ids.includes(id)) errors.push(file + ' faz referência a um ID ausente, ' + id);
      }
      for (const href of urls) {
        const url = new URL(href, origin + '/' + file);
        if (url.origin !== origin) continue;
        const target = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
        if (!files.has(target)) errors.push(file + ' aponta para ' + href);
        if (url.hash && !documents.find(doc => doc.file === target)?.ids.includes(decodeURIComponent(url.hash.slice(1)))) {
          errors.push(file + ' aponta para uma âncora inexistente, ' + href);
        }
      }
    }
    expect(errors, directory).toEqual([]);
  }
});

test('o seletor de idioma mantém espaçamento e alinhamento consistentes entre PT e EN', async ({ page }) => {
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    const measurements = [];
    for (const path of ['/pt/', '/en/', '/pt/software-sob-medida/', '/en/custom-software/']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.locator('nav .languages').evaluate(box => {
        const icon = box.querySelector('svg').getBoundingClientRect();
        const items = [...box.querySelectorAll('span, a')];
        const [pt, en] = items.map(el => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return { box: el.getBoundingClientRect(), text: range.getBoundingClientRect() };
        });
        const link = box.querySelector('a').getBoundingClientRect();
        return {
          iconToPt: pt.text.left - icon.right,
          ptToEn: en.text.left - pt.text.right,
          ptWidth: pt.box.width,
          enWidth: en.box.width,
          linkWidth: link.width,
          linkHeight: link.height,
        };
      });
      expect(metrics.linkWidth, `${path} (${width}px)`).toBeGreaterThanOrEqual(24);
      expect(metrics.linkHeight, `${path} (${width}px)`).toBeGreaterThanOrEqual(44);
      measurements.push({ path, ...metrics });
    }
    const [baseline, ...rest] = measurements;
    for (const current of rest) {
      expect(Math.abs(current.iconToPt - baseline.iconToPt), `${current.path} (${width}px)`).toBeLessThanOrEqual(1);
      expect(Math.abs(current.ptToEn - baseline.ptToEn), `${current.path} (${width}px)`).toBeLessThanOrEqual(1);
      expect(Math.abs(current.ptWidth - baseline.ptWidth), `${current.path} (${width}px)`).toBeLessThanOrEqual(1);
      expect(Math.abs(current.enWidth - baseline.enWidth), `${current.path} (${width}px)`).toBeLessThanOrEqual(1);
    }
  }
});
