import { test, expect } from './site.mjs';

const pt = '/pt/suporte-tecnico-remoto/';
const en = '/en/remote-it-support/';

async function fakeClipboard(page, deny = false) {
  await page.addInitScript(blocked => {
    window.copies = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async text => {
          if (blocked) throw new Error('blocked');
          window.copies.push(text);
        },
      },
    });
  }, deny);
}

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mantém as três perguntas visíveis e oculta o construtor interativo', async ({ page }) => {
    for (const path of [pt, en]) {
      await page.goto(path);
      await expect(page.locator('#copy-questions li')).toHaveCount(3);
      await expect(page.locator('#support-triage')).toBeHidden();
    }
  });
});

test('monta o relato estruturado, copia e gera link mailto nos dois idiomas', async ({ page }) => {
  await fakeClipboard(page);
  for (const [path, email, copyLabel, mailtoLabel, expectedHeading] of [
    [pt, 'contato@knebel.inf.br', 'Copiar relato', 'Abrir no e-mail', 'Tipo de ajuda: Aprender uma tarefa ou treinar a equipe'],
    [en, 'contact@knebel.inf.br', 'Copy summary', 'Open in email', 'Type of help: Learn a task or train the team'],
  ]) {
    await page.goto(path);
    const section = page.locator('#support-triage');
    await expect(section).toBeVisible();
    const copyBtn = section.getByRole('button', { name: copyLabel });
    const mailto = section.locator('[data-triage-mailto]');
    await expect(mailto).toHaveText(mailtoLabel);
    await expect(copyBtn).toBeDisabled();
    await expect(mailto).toHaveAttribute('role', 'link');
    await expect(mailto).toHaveAttribute('aria-disabled', 'true');

    await section.locator('input[type="radio"]').nth(1).check();
    await section.locator('#triage-tool').fill('LibreOffice Calc no Linux');
    await section.locator('#triage-tool').press('Enter');
    await expect(page).toHaveURL(path);
    await section.locator('#triage-tried').fill('Exportar planilha mensal');
    await section.locator('#triage-screen').fill('Botão de exportar sumiu do menu');

    await expect(copyBtn).toBeEnabled();
    await expect(section.locator('#triage-preview')).toContainText(expectedHeading);
    const href = await mailto.getAttribute('href');
    expect(href).toContain(`mailto:${email}?subject=`);
    expect(decodeURIComponent(href)).toContain('LibreOffice Calc no Linux');

    await copyBtn.click();
    await expect(section.getByRole('status')).toContainText(/copiado|copied/i);
    expect(await page.evaluate(() => window.copies.at(-1))).toContain('Botão de exportar sumiu do menu');
    expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  }
});

test('bloqueia cópia e envio quando detecta senha, CPF válido ou cartão, sem falso positivo em datas', async ({ page }) => {
  await fakeClipboard(page);
  await page.goto(pt);
  const section = page.locator('#support-triage');
  const screen = section.locator('#triage-screen');
  const alert = section.getByRole('alert');
  const copyBtn = section.getByRole('button', { name: 'Copiar relato' });
  const mailto = section.locator('[data-triage-mailto]');

  for (const risky of [
    'senha: segredo123',
    'bearer eyJhbGciOiJIUzI1NiJ9',
    'CPF 529.982.247-25',
    'CPF 52998224725',
    'Cartão 4111 1111 1111 1111',
  ]) {
    await screen.fill(risky);
    await expect(alert).toContainText('Remova dados sensíveis');
    await expect(copyBtn).toBeDisabled();
    await expect(mailto).toHaveAttribute('role', 'link');
    await expect(mailto).toHaveAttribute('aria-disabled', 'true');
    expect(await mailto.getAttribute('href')).toBeNull();
  }

  for (const safe of [
    'Erro em 2026-12-20 14-30-00 ao salvar arquivo',
    'Contato +55 55 99999-8888 sem áudio no aplicativo',
  ]) {
    await screen.fill(safe);
    await expect(alert).toBeEmpty();
    await expect(copyBtn).toBeEnabled();
    expect(await mailto.getAttribute('href')).toMatch(/^mailto:contato@knebel\.inf\.br\?subject=/);
  }
});

test('seleciona o relato manualmente quando a área de transferência é bloqueada', async ({ page }) => {
  await fakeClipboard(page, true);
  await page.goto(pt);
  const section = page.locator('#support-triage');
  await section.locator('#triage-tool').fill('Firefox no macOS');
  await section.getByRole('button', { name: 'Copiar relato' }).click();
  await expect(section.getByRole('status')).toContainText('Use a opção Copiar');
  expect(await page.evaluate(() => window.getSelection().toString())).toContain('Firefox no macOS');
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('nunca envia os textos digitados na triagem para o dataLayer', async ({ page }) => {
    await fakeClipboard(page);
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    await page.goto(pt);
    await page.getByRole('button', { name: 'Aceitar' }).click();
    const section = page.locator('#support-triage');
    await section.locator('#triage-tool').fill('ERP Interno XYZ-9988');
    await section.getByRole('button', { name: 'Copiar relato' }).click();
    const serialized = await page.evaluate(() => JSON.stringify((window.dataLayer ?? []).map(a => [...a])));
    expect(serialized).not.toMatch(/ERP Interno|XYZ-9988/);
  });
});
