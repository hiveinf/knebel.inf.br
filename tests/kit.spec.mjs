import { readFileSync } from 'node:fs';
import { unzipSync, strFromU8 } from 'fflate';
import jsQR from 'jsqr';
import sharp from 'sharp';
import { test, expect, origin, fakeClipboard, GA4_ID } from './site.mjs';
import { createKit } from '../scripts/divulgacao.mjs';
import { pagePath, pages, locales } from '../src/i18n/routes.ts';
import { campaignFields, campaigns } from '../src/lib/campaigns.ts';

test('o pacote completo contém textos, cartões e QR legíveis para todas as páginas', async () => {
  const { archive, included, skipped } = await createKit();
  const files = unzipSync(archive);
  expect(skipped).toEqual([]);
  expect(included).toHaveLength(pages.length * Object.keys(locales).length);
  for (const lang of Object.keys(locales)) {
    for (const page of pages) {
      const folder = lang + '/' + page + '/';
      const canonical = origin + pagePath(page, lang);
      const text = strFromU8(files[folder + 'divulgacao.txt']);
      const links = text.match(/https:\/\/\S+/g);
      expect(new Set(links).size).toBe(5);
      for (const link of links) {
        const url = new URL(link);
        expect(url.origin + url.pathname).toBe(canonical);
        expect(campaignFields(url.searchParams)).toEqual({
          campaign_source: expect.any(String), campaign_medium: expect.any(String),
          campaign_name: campaigns[page][lang],
        });
      }
      expect(await sharp(files[folder + 'capa.jpg']).metadata()).toMatchObject({ width: 1200, height: 630 });
      const { data, info } = await sharp(files[folder + 'qr.png']).resize(300).ensureAlpha().raw()
        .toBuffer({ resolveWithObject: true });
      const target = jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
      expect(target, folder).toBe(links.find(link => link.includes('utm_source=print&utm_medium=qr')));
    }
  }
  const indexHtml = strFromU8(files['index.html']);
  expect(indexHtml).not.toMatch(new RegExp(`googletagmanager|${GA4_ID}|dataLayer|>undefined<`));
  expect(indexHtml).toContain('>Comparador<');
});

test('o pacote de destinos publicados exige resposta 200, idioma e canônica e não segue redirecionamentos', async () => {
  const seen = [];
  const redirects = [];
  const result = await createKit({ request: async (url, options) => {
    redirects.push(options.redirect);
    const { origin: host, pathname, search } = new URL(url);
    seen.push([host, search]);
    if (pathname === '/pt/' || pathname === '/en/') return new Response(readFileSync('dist' + pathname + 'index.html'));
    if (pathname === '/pt/software-sob-medida/') return Response.redirect('https://fora.example.org/', 301);
    if (pathname === '/en/custom-software/') return new Response(readFileSync('dist/en/index.html'));
    if (pathname === '/en/it-consulting/') throw new Error('offline');
    if (pathname === '/pt/consultoria-em-ti/') {
      return new Response(readFileSync('dist' + pathname + 'index.html', 'utf8').replace('lang="pt-BR"', 'lang="en"'));
    }
    return new Response('indisponível', { status: 404 });
  } });
  const totalRoutes = pages.length * Object.keys(locales).length;
  expect(redirects).toEqual(Array(totalRoutes).fill('manual'));
  expect(seen).toEqual(Array(totalRoutes).fill([origin, '']));
  expect(result.included.sort()).toEqual(['/en/', '/pt/']);
  expect(result.skipped).toHaveLength(totalRoutes - 2);
  expect(Object.fromEntries(result.skipped.map(({ path, reason }) => [path, reason]))).toMatchObject({
    '/pt/software-sob-medida/': 'HTTP 301',
    '/en/custom-software/': 'URL canônica diferente',
    '/en/it-consulting/': 'não foi possível confirmar o destino',
    '/pt/consultoria-em-ti/': 'idioma diferente',
    '/pt/suporte-tecnico-remoto/': 'HTTP 404',
  });
  const files = unzipSync(result.archive);
  expect(Object.keys(files).every(file => file === 'index.html' || file.includes('/home/'))).toBe(true);
  expect(strFromU8(files['index.html'])).not.toContain('software-sob-medida');
});

test('o kit mantém todos os destinos quando só o JSON-LD remoto de /pt/ é inválido', async () => {
  const { included, skipped } = await createKit({ request: async url => {
    const { pathname } = new URL(url);
    const html = readFileSync('dist' + pathname + 'index.html', 'utf8');
    return new Response(pathname === '/pt/' ? html.replace('<script type="application/ld+json">', '$&{') : html);
  } });
  expect(included).toContain('/pt/');
  expect(included).toHaveLength(pages.length * Object.keys(locales).length);
  expect(skipped).toEqual([]);
});

test('o índice troca o link, funciona em tela estreita e permite copiar sem permissão', async ({ page }) => {
  const { archive } = await createKit();
  const files = unzipSync(archive);
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.route(origin + '/kit/**', route => {
    const path = route.request().url().slice((origin + '/kit/').length);
    return route.fulfill({
      contentType: path === 'index.html' ? 'text/html' : path.endsWith('png') ? 'image/png' : 'image/jpeg',
      body: Buffer.from(files[path]),
    });
  });
  await fakeClipboard(page, 'unavailable');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/kit/index.html');
  expect(requests.every(url => url.startsWith(origin + '/kit/'))).toBe(true);
  expect(await page.evaluate(() => document.images.length > 0 && [...document.images].every(image => image.naturalWidth > 0))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const card = page.locator('#en article').first();
  const field = card.locator('textarea');
  const initial = await field.inputValue();
  expect(initial).toContain('utm_source=linkedin');
  await card.locator('select').selectOption({ label: 'Parceiros' });
  const updated = await field.inputValue();
  expect(updated).toBe(initial.replace('linkedin&utm_medium=social', 'partners&utm_medium=referral'));
  await card.evaluate(article => {
    const textarea = article.querySelector('textarea');
    textarea.value = textarea.defaultValue;
    window.dispatchEvent(new PageTransitionEvent('pageshow'));
  });
  expect(await field.inputValue()).toBe(updated);
  await card.locator('button').click();
  await expect(card.getByRole('status')).toContainText('selecionado');
  expect(await field.evaluate(el => el instanceof HTMLTextAreaElement &&
    el.value.slice(el.selectionStart, el.selectionEnd))).toBe(updated);
});
