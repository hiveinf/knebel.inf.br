import { test, expect, GA4_DIR } from './site.mjs';
import {
  expectInvalidToolFields,
  expectNoJsToolPage,
  expectToolAnalytics,
  openWithFieldBefore,
} from './calculation-form.mjs';

const pt = '/pt/comparador-de-ferramentas/';
const en = '/en/software-migration-cost-calculator/';

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('liga a consultoria ao exemplo da distribuidora, fórmula manual e contato nos dois idiomas', async ({ page }) => {
    for (const [consulting, comparator] of [
      ['/pt/consultoria-em-ti/', pt],
      ['/en/it-consulting/', en],
    ]) {
      await page.goto(consulting);
      const link = page.locator(`article a[href="${comparator}"]`);
      await expect(link).toHaveCount(1);
      await link.click();
      await expect(page).toHaveURL(comparator);
      const article = await expectNoJsToolPage(page, {
        formId: 'comparator',
        exampleText: /400.+3[.,]600.+8[.,]400.+11[.,]600.+44/s,
      });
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
  await expectInvalidToolFields(page, {
    path: pt,
    submitName: 'Comparar',
    cases: [
      ['current-monthly', ''], ['current-adjust', '-50'], ['new-monthly', '1.200'], ['training-hours', '1e4'],
    ],
    descriptionPattern: /Informe/,
    validFor: () => '0',
  });

  await page.locator('#current-adjust').fill('');
  await page.locator('#training-hours').fill('');
  await page.getByRole('button', { name: 'Comparar' }).click();
  await expect(page.locator('#current-adjust')).toBeFocused();
  await expect(page.locator('#training-hours')).toHaveAttribute('aria-invalid', 'true');
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: GA4_DIR });

  test('mede só a primeira comparação válida após aceite e não inclui os números', async ({ page }) => {
    await expectToolAnalytics(page, {
      path: pt,
      tool: 'comparator',
      fieldId: 'current-monthly',
      defaultValue: '400',
      submitName: 'Comparar',
      exampleOutput: /8\.400.+11\.600.+3\.200.+44 meses/s,
    });
  });
});
