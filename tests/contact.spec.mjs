import { test, expect } from './site.mjs';

async function fakeClipboard(page, deny = false) {
  await page.addInitScript(deny => {
    window.copies = [];
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(text) {
        if (deny) throw new DOMException('Denied', 'NotAllowedError');
        window.copies.push(text);
      },
    } });
  }, deny);
}

test('copia o endereço visível sem assunto e o roteiro separado por linhas no idioma da página', async ({ page }) => {
  await fakeClipboard(page);
  for (const [path, email, prompts, address] of [
    ['/pt/consultoria-em-ti/', 'Copiar e-mail', 'Copiar perguntas', 'contato@knebel.inf.br'],
    ['/en/remote-it-support/', 'Copy email address', 'Copy questions', 'contact@knebel.inf.br'],
  ]) {
    await page.goto(path);
    const button = page.getByRole('button', { name: email });
    expect(await button.count()).toBe(1);
    expect(await page.evaluate(() => window.copies)).toEqual([]);
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#contato [role=status]')).toContainText(/copiado|copied/i);
    const questions = await page.locator('article li').allTextContents();
    await page.getByRole('button', { name: prompts }).click();
    expect(await page.evaluate(() => window.copies)).toEqual([address, questions.join('\n')]);
    await expect(page.locator('#contato a.general')).toHaveAttribute('href', /^mailto:.+\?subject=/);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  }
});

test('seleciona o texto se a cópia for bloqueada e mantém o link de contato', async ({ page }) => {
  await fakeClipboard(page, true);
  await page.goto('/pt/');
  await page.getByRole('button', { name: 'Copiar e-mail' }).click();
  await expect(page.locator('#contato [role=status]')).toContainText('Use a opção Copiar');
  expect(await page.evaluate(() => window.getSelection().toString())).toBe('contato@knebel.inf.br');
  await expect(page.locator('a.general')).toHaveAttribute('href', 'mailto:contato@knebel.inf.br');
});

test('não oferece a cópia de um endereço ainda oculto pelo proxy', async ({ page }) => {
  await fakeClipboard(page);
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('copy-email').textContent = '[email protected]';
    });
  });
  await page.goto('/en/');
  await expect(page.getByRole('button', { name: 'Copy email address' })).toHaveCount(0);
});

test.describe('com GA4 configurado', () => {
  test.use({ directory: '.astro/test-ga4' });

  for (const denied of [true, false]) {
    test(`após o aceite mede só a cópia bem-sucedida do endereço com permissão ${denied ? 'negada' : 'concedida'}`, async ({ page }) => {
      await fakeClipboard(page, denied);
      await page.route('https://www.googletagmanager.com/**', route =>
        route.fulfill({ contentType: 'text/javascript', body: '' })
      );
      await page.goto('/en/custom-software/');
      const email = page.getByRole('button', { name: 'Copy email address' });
      expect(await email.count()).toBe(1);
      await email.click();
      expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
      await page.getByRole('button', { name: 'Accept' }).click();
      await page.getByRole('button', { name: 'Copy questions' }).click();
      await email.click();
      const copies = await page.evaluate(() => window.dataLayer.filter(args =>
        args[0] === 'event' && args[1] !== 'page_view').map(args => [...args])
      );
      expect(copies).toEqual(denied ? [] : [['event', 'email_copy', {
        content_group: 'software', site_language: 'en', send_to: 'G-0000000000', link_position: 'general',
      }]]);
    });
  }
});
