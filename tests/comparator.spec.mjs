import { test, expect } from './site.mjs';
import { openWithFieldBefore } from './calculation-form.mjs';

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
      expect(await article.locator('#comparator').boundingBox()).toBeNull();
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
  await expect(page.getByRole('textbox')).toHaveCount(6);
  const hourlyCost = page.locator('#hourly-cost');
  const result = page.locator('output');
  await expect(result).toContainText(/8\.400.+11\.600.+3\.200.+44 meses/s);

  await page.locator('#current-monthly').fill('500,5');
  await page.locator('#current-adjust').fill('2000');
  await page.locator('#new-monthly').fill('250');
  await page.locator('#migration').fill('1000');
  await page.locator('#training-hours').fill('10');
  await hourlyCost.fill('100');
  await expect(result).not.toContainText('11.600');
  await expect(result).toHaveText('Compare para atualizar a estimativa.', { useInnerText: true });
  await hourlyCost.press('Enter');
  await expect(result).toContainText(/Migrar custa menos no 1º ano.+8\.006.+5\.000.+3\.006/s, { useInnerText: true });

  await page.getByRole('button', { name: 'Usar exemplo' }).click();
  await expect(result).toContainText(/8\.400.+11\.600.+3\.200.+44 meses/s);
  await expect(page).toHaveURL(pt);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('preserva custos e prazo com a nova mensalidade antes da atual no HTML', async ({ page, directory }) => {
  await openWithFieldBefore(page, directory, en, 'new-monthly', 'current-monthly');
  const result = page.locator('output');
  await expect(result).toContainText(/Switching costs more in year 1.+8,400.+11,600.+3,200.+44 months/s, { useInnerText: true });

  const monthly = page.getByLabel('New tool monthly cost');
  await monthly.fill('100.01');
  await monthly.press('Enter');
  await expect(result).toContainText(/Switching costs more in year 1.+8,400.+9,200\.12.+800\.12.+15 months/s, { useInnerText: true });
});

test('trata empate e mensalidade igual ou maior sem payback automático', async ({ page }) => {
  await page.goto(en);
  const newMonthly = page.locator('#new-monthly');
  const compare = page.getByRole('button', { name: 'Compare' });
  const result = page.locator('output');

  await page.locator('#current-monthly').fill('500');
  await page.locator('#current-adjust').fill('0');
  await newMonthly.fill('500');
  await page.locator('#migration').fill('0');
  await page.locator('#training-hours').fill('0');
  await page.locator('#hourly-cost').fill('0');
  await compare.click();
  await expect(result).toContainText(/Both options cost the same in year 1.+6,000.+6,000.+0/s, { useInnerText: true });

  await newMonthly.fill('600');
  await compare.click();
  await expect(result).toContainText(/Switching costs more in year 1.+new monthly fee is not lower/s);
});

test('rejeita entradas inválidas e foca no primeiro campo com erro', async ({ page }) => {
  await page.goto(pt);
  const compare = page.getByRole('button', { name: 'Comparar' });
  for (const [id, invalid] of [
    ['current-monthly', ''], ['current-adjust', '-50'], ['new-monthly', '1.200'], ['training-hours', '1e4'],
  ]) {
    const field = page.locator('#' + id);
    await field.fill(invalid);
    await compare.click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(/Informe/);
    await expect(page.locator('output')).not.toContainText('NaN');
    await field.fill('0');
    await expect(field).toHaveAccessibleDescription('');
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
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
    const monthly = page.locator('#current-monthly');
    const compare = page.getByRole('button', { name: 'Comparar' });
    const events = () => page.evaluate(() => (window.dataLayer ?? [])
      .filter(args => args[0] === 'event').map(args => [...args]));

    await monthly.fill('71234');
    await compare.click();
    expect(await events()).toEqual([]);

    await page.getByRole('button', { name: 'Aceitar' }).click();
    await monthly.fill('');
    await compare.click();
    await expect(monthly).toHaveAttribute('aria-invalid', 'true');
    expect((await events()).map(event => event[1])).toEqual(['page_view']);

    await page.getByRole('button', { name: 'Usar exemplo' }).click();
    await expect(monthly).toHaveValue('400');
    await expect(monthly).toHaveAccessibleDescription('');
    await expect(page.locator('output')).toContainText(/8\.400.+11\.600.+3\.200.+44 meses/s, { useInnerText: true });
    await monthly.fill('98765');
    expect((await events()).map(event => event[1])).toEqual(['page_view']);

    await monthly.press('Enter');
    expect((await events()).map(event => event[1])).toEqual(['page_view', 'comparator_use']);
    await compare.click();
    expect((await events()).slice(1)).toEqual([['event', 'comparator_use', {
      site_language: 'pt-BR', content_group: 'comparator', send_to: 'G-0000000000',
    }]]);
    expect(JSON.stringify(await events())).not.toMatch(/71234|98765/);
    await expect(page).toHaveURL(pt);

    await page.reload();
    expect((await events()).map(event => event[1])).toEqual(['page_view']);
    await compare.click();
    expect((await events()).map(event => event[1])).toEqual(['page_view', 'comparator_use']);
  });
});
