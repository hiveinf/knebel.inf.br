import { test, expect } from './site.mjs';

const pt = '/pt/suporte-tecnico-remoto/';
const en = '/en/remote-it-support/';

async function fakeClipboard(page, permission = 'granted') {
  await page.addInitScript(permission => {
    window.copies = [];
    window.pendingCopies = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async text => {
          if (permission === 'denied') throw new Error('blocked');
          if (permission === 'pending') {
            const request = Promise.withResolvers();
            window.pendingCopies.push(request);
            await request.promise;
          }
          window.copies.push(text);
        },
      },
    });
  }, permission);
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
    expect(await copyBtn.evaluate(el => getComputedStyle(el).fontWeight)).toBe('600');
    expect(await mailto.evaluate(el => getComputedStyle(el).fontWeight)).toBe('600');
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
    'Cartão 4111 1111 1111 1111 123',
    'Cartão 4111 1111 1111 1111 08/28',
    'Erro 500 4111 1111 1111 1111',
    'Cartão 4111-1111-1111-1111 123',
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
    'Erro em 2026-12-20 14-30-06 ao salvar arquivo',
    'Contato +55 55 99999-8888 sem áudio no aplicativo',
    'Contato +55 55 99999-8881 sem áudio no aplicativo',
    'Código 0000 0000 0000 0000 sem erro',
    'Protocolo 4111-1111-1111-1111-0000',
  ]) {
    await screen.fill(safe);
    await expect(alert).toBeEmpty();
    await expect(copyBtn).toBeEnabled();
    expect(await mailto.getAttribute('href')).toMatch(/^mailto:contato@knebel\.inf\.br\?subject=/);
  }

  await screen.fill('');
  await section.locator('#triage-tool').fill('Erro de senha:');
  await section.locator('#triage-tried').fill('Abrir o sistema');
  await expect(alert).toBeEmpty();
  await expect(copyBtn).toBeEnabled();
});

test('seleciona o relato manualmente quando a área de transferência é bloqueada', async ({ page }) => {
  await fakeClipboard(page, 'denied');
  await page.goto(pt);
  const section = page.locator('#support-triage');
  await section.locator('#triage-tool').fill('Firefox no macOS');
  await section.getByRole('button', { name: 'Copiar relato' }).click();
  await expect(section.getByRole('status')).toContainText('Use a opção Copiar');
  expect(await page.evaluate(() => window.getSelection().toString())).toContain('Firefox no macOS');
});

const initialTool = 'Firefox no macOS';
for (const [change, edits, enabled] of [
  ['limpar os campos', [], false],
  ['editar o relato', ['LibreOffice'], true],
  ['incluir dados sensíveis', ['senha: exemplo'], false],
  ['voltar ao texto inicial', ['LibreOffice', initialTool], true],
]) {
  for (const [reply, method] of [['a recusa', 'reject'], ['o aceite', 'resolve']]) {
    test(`ignora ${reply} da cópia após ${change}`, async ({ page }) => {
      await fakeClipboard(page, 'pending');
      await page.goto(pt);
      const section = page.locator('#support-triage');
      const tool = section.getByLabel('Programa e dispositivo');
      const copy = section.getByRole('button', { name: 'Copiar relato' });
      await tool.fill(initialTool);
      await copy.click();
      if (!edits.length) await section.getByRole('button', { name: 'Limpar campos' }).click();
      for (const edit of edits) await tool.fill(edit);
      await page.evaluate(method => window.pendingCopies[0][method](), method);

      await expect(copy).toBeEnabled({ enabled });
      expect(await page.evaluate(() => window.getSelection().toString())).toBe('');
      await expect(section.getByRole('status')).toBeEmpty();
    });
  }
}

test('só a última tentativa de copiar o mesmo relato pode anunciar o resultado', async ({ page }) => {
  await fakeClipboard(page, 'pending');
  await page.goto(pt);
  const section = page.locator('#support-triage');
  const copy = section.getByRole('button', { name: 'Copiar relato' });
  await section.getByLabel('Programa e dispositivo').fill(initialTool);
  await copy.click();
  await copy.click();
  await page.evaluate(() => window.pendingCopies[0].reject());
  await expect(section.getByRole('status')).toBeEmpty();
  expect(await page.evaluate(() => window.getSelection().toString())).toBe('');
  await page.evaluate(() => window.pendingCopies[1].resolve());
  await expect(section.getByRole('status')).toHaveText('Relato copiado.');
});

test('uma recusa tardia do relato preserva a seleção manual das perguntas', async ({ page }) => {
  await fakeClipboard(page, 'pending');
  await page.goto(en);
  const section = page.locator('#support-triage');
  await section.getByLabel('Software and device').fill('Firefox');
  await section.getByRole('button', { name: 'Copy summary' }).click();
  await page.getByRole('button', { name: 'Copy questions' }).click();
  await page.evaluate(() => window.pendingCopies[1].reject());
  await expect(page.locator('.guide').getByRole('status')).toContainText('Use the Copy action');
  await page.evaluate(() => window.pendingCopies[0].reject());
  const questions = await page.locator('#copy-questions li').allTextContents();
  expect(await page.evaluate(() => window.getSelection().toString())).toBe(questions.join('\n'));
  await expect(section.getByRole('status')).toBeEmpty();
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('copiar o relato não registra email_copy nem o texto digitado no dataLayer', async ({ page }) => {
    await fakeClipboard(page);
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    await page.goto(pt);
    await page.getByRole('button', { name: 'Aceitar' }).click();
    const section = page.locator('#support-triage');
    await section.locator('#triage-tool').fill('ERP Interno XYZ-9988');
    await section.getByRole('button', { name: 'Copiar relato' }).click();
    await expect(section.getByRole('status')).toHaveText('Relato copiado.');
    const serialized = await page.evaluate(() => JSON.stringify((window.dataLayer ?? []).map(a => [...a])));
    expect(serialized).not.toMatch(/email_copy|ERP Interno|XYZ-9988/);
  });
});
