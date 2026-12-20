import { test, expect } from './site.mjs';

const pt = '/pt/comparador-de-ferramentas/';
const en = '/en/software-migration-cost-calculator/';

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('liga a consultoria ao exemplo da distribuidora, fórmula manual e contato nos dois idiomas', async ({ page }) => {
    for (const [consulting, comparator, other] of [
      ['/pt/consultoria-em-ti/', pt, en],
      ['/en/it-consulting/', en, pt],
    ]) {
      await page.goto(consulting);
      const link = page.locator(`article a[href="${comparator}"]`);
      await expect(link).toHaveCount(1);
      await link.click();
      await expect(page).toHaveURL(comparator);
      const article = page.locator('main article');
      await expect(article).toContainText(/400.+3[.,]600.+8[.,]400.+11[.,]600.+44/s);
      await expect(article.locator('input:visible')).toHaveCount(0);
      await expect(article.locator('a[href="#contato"]')).toBeVisible();
      await expect(page.locator('nav a[hreflang]')).toHaveAttribute('href', other);
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      expect(graph.some(node => node['@type'] === 'Service')).toBe(false);
      expect(graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name)
        .toBe(await article.locator('nav [aria-current=page]').textContent());
      await article.locator(`a[href="${consulting}"]`).click();
      await expect(page).toHaveURL(consulting);
    }
  });
});

test('compara o custo no primeiro ano, calcula payback, aceita vírgula e restaura o exemplo', async ({ page }) => {
  await page.goto(pt);
  const inputs = page.getByRole('textbox');
  expect(await inputs.count()).toBe(6);
  const result = page.locator('output');
  await expect(result).toContainText(/8\.400.+11\.600.+3\.200.+44 meses/s);

  await inputs.nth(0).fill('500,5');
  await inputs.nth(1).fill('2000');
  await inputs.nth(2).fill('250');
  await inputs.nth(3).fill('1000');
  await inputs.nth(4).fill('10');
  await inputs.nth(5).fill('100');
  await expect(result).not.toContainText('11.600');
  await inputs.nth(5).press('Enter');
  await expect(result).toContainText(/Migrar custa menos no 1º ano.+8\.006.+5\.000.+3\.006/s, { useInnerText: true });

  await page.getByRole('button', { name: 'Usar exemplo' }).click();
  await expect(result).toContainText(/8\.400.+11\.600.+3\.200.+44 meses/s);
  await expect(page).toHaveURL(pt);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('trata empate e mensalidade igual ou maior sem payback automático', async ({ page }) => {
  await page.goto(en);
  const inputs = page.getByRole('textbox');
  const compare = page.getByRole('button', { name: 'Compare' });
  const result = page.locator('output');

  await inputs.nth(0).fill('500');
  await inputs.nth(1).fill('0');
  await inputs.nth(2).fill('500');
  await inputs.nth(3).fill('0');
  await inputs.nth(4).fill('0');
  await inputs.nth(5).fill('0');
  await compare.click();
  await expect(result).toContainText(/Both options cost the same in year 1.+6,000.+6,000.+0/s, { useInnerText: true });

  await inputs.nth(2).fill('600');
  await compare.click();
  await expect(result).toContainText(/Switching costs more in year 1.+new monthly fee is not lower/s);
});

test('rejeita entradas inválidas e foca no primeiro campo com erro', async ({ page }) => {
  await page.goto(pt);
  const inputs = page.getByRole('textbox');
  const compare = page.getByRole('button', { name: 'Comparar' });
  for (const [index, invalid] of [[0, ''], [1, '-50'], [2, '1.200'], [4, '1e4']]) {
    const field = inputs.nth(index);
    await field.fill(invalid);
    await compare.click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(/Informe/);
    await expect(page.locator('output')).not.toContainText('NaN');
    await field.fill('0');
  }
  await compare.click();
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('mede só a primeira comparação válida após aceite e não inclui os números', async ({ page }) => {
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    await page.goto(pt);
    const first = page.getByRole('textbox').first();
    const compare = page.getByRole('button', { name: 'Comparar' });
    const events = () => page.evaluate(() => (window.dataLayer ?? [])
      .filter(args => args[0] === 'event').map(args => [...args]));

    await first.fill('71234');
    await compare.click();
    expect(await events()).toEqual([]);

    await page.getByRole('button', { name: 'Aceitar' }).click();
    await first.fill('');
    await compare.click();
    expect((await events()).map(event => event[1])).toEqual(['page_view']);

    await first.fill('98765');
    await compare.click();
    await compare.click();
    expect((await events()).slice(1)).toEqual([['event', 'comparator_use', {
      site_language: 'pt-BR', content_group: 'comparator', send_to: 'G-0000000000',
    }]]);
    expect(JSON.stringify(await events())).not.toMatch(/71234|98765/);
    await expect(page).toHaveURL(pt);
  });
});
