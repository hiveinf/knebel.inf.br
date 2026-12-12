import { globSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { test, expect, origin } from './site.mjs';

for (const [locale, lang] of [['pt-BR', 'pt'], ['en-US', 'en']]) {
  test.describe(locale, () => {
    test.use({ locale });

    test('preserva a campanha e o destino ao escolher o idioma', async ({ page }) => {
      const suffix = '?utm_source=linkedin&utm_medium=social&utm_campaign=software#contato';
      await page.goto('/' + suffix);
      await expect(page).toHaveURL('/' + lang + '/' + suffix);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + '/' + lang + '/');
    });
  });
}

test('as duas versões identificam a mesma empresa e mostram um contato no idioma da página', async ({ page }) => {
  for (const lang of ['pt', 'en']) {
    await page.goto('/' + lang + '/');
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const organization = data['@graph'].find(node => node['@type'] === 'Organization');
    expect(organization['@id']).toBe(origin + '/#organization');
    expect(organization.url).toBe(origin + '/');
    await expect(page.locator('#contato a.general')).toHaveText(organization.email);
  }
});

test('a raiz identifica o site e oferece links rastreáveis para os dois idiomas', async ({ page }) => {
  const html = readFileSync('dist/index.html', 'utf8');
  const root = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return {
      links: [...doc.links].map(a => a.getAttribute('href')),
      schema: JSON.parse(doc.querySelector('script[type="application/ld+json"]')?.textContent ?? 'null'),
    };
  }, html);
  expect(root.links).toEqual(['/pt/', '/en/']);
  expect(root.schema).toMatchObject({ '@type': 'WebSite', url: origin + '/', name: 'Knebel & Knebel' });
});

test('a marca tem ícones quadrados e liga as páginas nos dois idiomas à mesma organização', async ({ page }) => {
  for (const file of globSync('**/index.html', { cwd: 'dist' })) {
    const { icon, touch, data } = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const link = rel => doc.querySelector(`link[rel="${rel}"][type="image/png"]`)?.getAttribute('href');
      return {
        icon: link('icon'), touch: link('apple-touch-icon'),
        data: JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent),
      };
    }, readFileSync('dist/' + file, 'utf8'));
    expect(icon, file).toBe('/marca/96.png');
    expect(touch, file).toBe('/marca/180.png');
    const root = file === 'index.html';
    const org = root ? data.publisher : data['@graph'].find(node => node['@type'] === 'Organization');
    expect(org).toMatchObject({
      '@id': origin + '/#organization', '@type': 'Organization',
      name: 'Knebel & Knebel', url: origin + '/', logo: origin + '/marca/512.png',
    });
    const webPage = !root && data['@graph'].find(node => node['@type'] === 'WebPage');
    expect(root ? data['@id'] : webPage.isPartOf['@id']).toBe(origin + '/#website');
  }
  for (const size of [96, 180, 512]) {
    const bytes = readFileSync('dist/marca/' + size + '.png');
    const { width, height, format } = await sharp(bytes).metadata();
    expect([width, height, format]).toEqual([size, size, 'png']);
    expect((await sharp(bytes).stats()).channels[0].stdev).toBeGreaterThan(20);
  }
});

test('sitemap, canonical, alternates e seletor de idioma concordam em todas as páginas', async ({ page }) => {
  const files = globSync('*/**/index.html', { cwd: 'dist' });
  const urls = files.map(file => new URL(file.replace(/index\.html$/, ''), origin).href).sort();
  expect(readFileSync('dist/robots.txt', 'utf8')).toContain('Sitemap: ' + origin + '/sitemap.xml');

  const entries = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return [...doc.querySelectorAll('url')].map(entry => ({
      url: entry.querySelector('loc').textContent,
      alternates: Object.fromEntries([...entry.querySelectorAll('[rel=alternate]')].map(link =>
        [link.getAttribute('hreflang'), link.getAttribute('href')]
      )),
    }));
  }, readFileSync('dist/sitemap.xml', 'utf8'));
  expect(entries.map(entry => entry.url).sort()).toEqual(urls);

  const titles = new Set();
  const descriptions = new Set();
  for (const { url, alternates } of entries) {
    await page.goto(url);
    const lang = await page.locator('html').getAttribute('lang');
    expect(alternates[lang]).toBe(url);
    expect(alternates['x-default']).toBe(alternates['pt-BR']);
    const other = lang === 'pt-BR' ? 'en' : 'pt-BR';
    expect(entries.find(entry => entry.url === alternates[other])?.alternates).toEqual(alternates);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', url);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url);
    await expect(page.locator('link[hreflang]')).toHaveCount(3);
    for (const [code, href] of Object.entries(alternates)) {
      await expect(page.locator(`link[rel=alternate][hreflang="${code}"]`)).toHaveAttribute('href', href);
    }
    await expect(page.locator('nav a[hreflang]')).toHaveAttribute('hreflang', other);
    await expect(page.locator('nav a[hreflang]')).toHaveAttribute('href', new URL(alternates[other]).pathname);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots][content*=noindex]')).toHaveCount(0);
    titles.add(await page.title());
    descriptions.add(await page.locator('meta[name=description]').getAttribute('content'));
  }
  expect(titles.size).toBe(files.length);
  expect(descriptions.size).toBe(files.length);
});
