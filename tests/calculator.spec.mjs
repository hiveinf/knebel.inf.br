import { test, expect, GA4_DIR } from './site.mjs';
import {
  expectInvalidToolFields,
  expectNoJsToolPage,
  expectToolAnalytics,
  openWithFieldBefore,
} from './calculation-form.mjs';

const pt = '/pt/calculadora-de-automacao/';
const en = '/en/automation-time-savings-calculator/';

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('liga o exemplo da gráfica à conta manual, ao serviço e ao contato nos dois idiomas', async ({ page }) => {
    for (const [home, calculator, software] of [
      ['/pt/', pt, '/pt/software-sob-medida/'],
      ['/en/', en, '/en/custom-software/'],
    ]) {
      await page.goto(home);
      const tool = page.locator(`#duvidas a[href="${calculator}"]`);
      expect(await tool.count()).toBe(1);
      await tool.click();
      await expect(page).toHaveURL(calculator);
      const article = await expectNoJsToolPage(page, {
        formId: 'calculator',
        exampleText: /100.+15.+3.+20.+240/s,
      });
      await article.locator(`a[href="${software}"]`).click();
      await expect(page.locator(`article a[href="${calculator}"]`)).toBeVisible();
    }
  });
});

test('calcula as horas da equipe, aceita vírgula e restaura o exemplo sem sair da página', async ({ page }) => {
  await page.goto(pt);
  await expect(page.getByRole('textbox')).toHaveCount(3);
  const count = page.locator('#count');
  const after = page.locator('#after');
  const result = page.locator('output');
  await expect(result).toContainText(/20 h.+240 h/s);
  await count.fill('60');
  await page.locator('#before').fill('8,5');
  await after.fill('2');
  await expect(result).not.toContainText('240 h');
  await expect(result).toHaveText('Calcule para atualizar a estimativa.', { useInnerText: true });
  await after.press('Enter');
  await expect(result).toContainText(/6,5 h.+78 h/s);
  await page.getByRole('button', { name: 'Usar exemplo' }).click();
  await expect(result).toContainText(/20 h.+240 h/s);
  await expect(count).toHaveValue('100');
  await count.fill('50');
  await count.press('Enter');
  await expect(result).toContainText(/10 h.+120 h/s);
  await expect(page).toHaveURL(pt);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('preserva o sentido da estimativa com os campos de minutos invertidos no HTML', async ({ page, directory }) => {
  await openWithFieldBefore(page, directory, pt, 'after', 'before');
  const result = page.locator('output');
  await expect(result).toHaveText('Tempo que a equipe pode poupar 20 h por mês 240 h por ano', { useInnerText: true });

  await page.getByLabel('Minutos por tarefa hoje').fill('3');
  await page.getByLabel('Minutos após a mudança').fill('9');
  await page.getByRole('button', { name: 'Calcular' }).click();
  await expect(result).toHaveText('Tempo adicional para a equipe 10 h por mês 120 h por ano', { useInnerText: true });
});

test('foca o primeiro erro na ordem exibida e limpa só o erro editado', async ({ page, directory }) => {
  await openWithFieldBefore(page, directory, pt, 'after', 'before');
  const before = page.locator('#before');
  const after = page.locator('#after');
  await before.fill('');
  await after.fill('');
  await page.getByRole('button', { name: 'Calcular' }).click();
  await expect(after).toBeFocused();
  await expect(after).toHaveAccessibleDescription(/Informe/);
  await after.fill('3');
  await expect(after).toHaveAccessibleDescription('');
  await expect(before).toHaveAccessibleDescription(/Informe/);
});

test('informa o tempo adicional, a ausência de diferença e valores abaixo de um centésimo de hora', async ({ page }) => {
  await page.goto(en);
  const count = page.locator('#count');
  const before = page.locator('#before');
  const after = page.locator('#after');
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
  await expectInvalidToolFields(page, {
    path: pt,
    submitName: 'Calcular',
    cases: [
      ['count', '0'], ['count', '1,5'], ['before', '-1'], ['before', '1e6'], ['after', ''], ['after', '1.250'],
    ],
    descriptionPattern: /Use um número|Informe de/,
    validFor: id => id === 'count' ? '100' : '0',
  });
  await expect(page.locator('output')).toContainText('continua igual');
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: GA4_DIR });

  test('mede só o primeiro cálculo válido após aceite e não inclui os valores', async ({ page }) => {
    await expectToolAnalytics(page, {
      path: pt,
      tool: 'calculator',
      fieldId: 'count',
      defaultValue: '100',
      submitName: 'Calcular',
      exampleOutput: /20 h.+240 h/s,
    });
  });
});
