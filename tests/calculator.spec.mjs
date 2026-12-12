import { test, expect } from './site.mjs';

const pt = '/pt/calculadora-de-automacao/';
const en = '/en/automation-time-savings-calculator/';

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('liga o exemplo da gráfica à conta manual, ao serviço e ao contato nos dois idiomas', async ({ page }) => {
    for (const [home, calculator, software, other] of [
      ['/pt/', pt, '/pt/software-sob-medida/', en],
      ['/en/', en, '/en/custom-software/', pt],
    ]) {
      await page.goto(home);
      const tool = page.locator(`#duvidas a[href="${calculator}"]`);
      expect(await tool.count()).toBe(1);
      await tool.click();
      await expect(page).toHaveURL(calculator);
      const article = page.locator('main article');
      await expect(article).toContainText(/100.+15.+3.+20.+240/s);
      await expect(article.locator('input:visible')).toHaveCount(0);
      await expect(article.locator('a[href="#contato"]')).toBeVisible();
      await expect(page.locator('nav a[hreflang]')).toHaveAttribute('href', other);
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      expect(graph.some(node => node['@type'] === 'Service')).toBe(false);
      expect(graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name)
        .toBe(await article.locator('nav [aria-current=page]').textContent());
      await article.locator(`a[href="${software}"]`).click();
      await expect(page.locator(`article a[href="${calculator}"]`)).toBeVisible();
    }
  });
});

test('calcula as horas da equipe, aceita vírgula e restaura o exemplo sem sair da página', async ({ page }) => {
  await page.goto(pt);
  const inputs = page.getByRole('textbox');
  expect(await inputs.count()).toBe(3);
  const result = page.locator('output');
  await expect(result).toContainText(/20 h.+240 h/s);
  await inputs.nth(0).fill('60');
  await inputs.nth(1).fill('8,5');
  await inputs.nth(2).fill('2');
  await expect(result).not.toContainText('240 h');
  await inputs.nth(2).press('Enter');
  await expect(result).toContainText(/6,5 h.+78 h/s);
  await page.getByRole('button', { name: 'Usar exemplo' }).click();
  await expect(result).toContainText(/20 h.+240 h/s);
  await expect(inputs.nth(0)).toHaveValue('100');
  await inputs.nth(0).fill('50');
  await inputs.nth(0).press('Enter');
  await expect(result).toContainText(/10 h.+120 h/s);
  await expect(page).toHaveURL(pt);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('informa o tempo adicional, a ausência de diferença e valores abaixo de um centésimo de hora', async ({ page }) => {
  await page.goto(en);
  const [count, before, after] = await page.getByRole('textbox').all();
  const result = page.locator('output');
  const calculate = page.getByRole('button', { name: 'Calculate' });
  await count.fill('12');
  await before.fill('1.5');
  await after.fill('4');
  await calculate.click();
  await expect(result).toHaveText('Extra time your team would need 0.5 h per month 6 h per year', { useInnerText: true });
  await after.fill('1,50');
  await calculate.click();
  await expect(result).toHaveText('The time needed stays the same 0 h per month 0 h per year', { useInnerText: true });
  await after.fill('1.49');
  await calculate.click();
  await expect(result).toHaveText('Time your team could save < 0.01 h per month 0.02 h per year', { useInnerText: true });
});

test('rejeita números ambíguos ou incompletos e põe o foco no primeiro erro', async ({ page }) => {
  await page.goto(pt);
  const inputs = page.getByRole('textbox');
  const calculate = page.getByRole('button', { name: 'Calcular' });
  for (const [index, invalid] of [[0, '0'], [0, '1,5'], [1, '-1'], [1, '1e6'], [2, ''], [2, '1.250']]) {
    const field = inputs.nth(index);
    await field.fill(invalid);
    await calculate.click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(/Use um número|Informe de/);
    await expect(page.locator('output')).not.toContainText('NaN');
    await field.fill(index === 0 ? '100' : '0');
  }
  await calculate.click();
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
  await expect(page.locator('output')).toContainText('continua igual');
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('mede só o primeiro cálculo válido após aceite e não inclui os valores', async ({ page }) => {
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    await page.goto(pt);
    const count = page.getByRole('textbox').first();
    const calculate = page.getByRole('button', { name: 'Calcular' });
    const events = () => page.evaluate(() => (window.dataLayer ?? [])
      .filter(args => args[0] === 'event').map(args => [...args]));
    await count.fill('71234');
    await calculate.click();
    expect(await events()).toEqual([]);
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await count.fill('');
    await calculate.click();
    expect((await events()).map(event => event[1])).toEqual(['page_view']);
    await count.fill('98765');
    await calculate.click();
    await calculate.click();
    expect((await events()).slice(1)).toEqual([['event', 'calculator_use', {
      site_language: 'pt-BR', content_group: 'calculator', send_to: 'G-0000000000',
    }]]);
    expect(await page.locator('#contato a.general').getAttribute('href')).not.toMatch(/71234|98765/);
    await expect(page).toHaveURL(pt);
  });
});
