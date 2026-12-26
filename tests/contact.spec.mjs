import { readFileSync } from 'node:fs';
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
    await expect(page.locator('.guide').getByRole('status')).toHaveText(/Perguntas copiadas|Questions copied/);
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

test('seleciona as perguntas para cópia manual mesmo sem a área de transferência', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/en/it-consulting/');
  await page.getByRole('button', { name: 'Copy questions' }).click();
  await expect(page.locator('article').getByRole('status')).toContainText('Use the Copy action');
  const questions = await page.locator('article li').allTextContents();
  expect(await page.evaluate(() => window.getSelection().toString())).toBe(questions.join('\n'));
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

  test.beforeEach(async ({ page }) => {
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
  });

  test('ignora a confirmação atrasada de um endereço após outra tentativa recusada', async ({ page }) => {
    await page.addInitScript(() => {
      window.firstCopy = Promise.withResolvers();
      let attempts = 0;
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: () => ++attempts === 1 ? window.firstCopy.promise : Promise.reject(),
      } });
    });
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Accept' }).click();
    const email = page.getByRole('button', { name: 'Copy email address' });
    const status = page.locator('#contato').getByRole('status');
    await email.click();
    await email.click();
    await expect(status).toContainText('Use the Copy action');
    await page.evaluate(() => window.firstCopy.resolve());
    expect(await page.evaluate(() => window.dataLayer.some(args => args[1] === 'email_copy'))).toBe(false);
    await expect(status).toContainText('Use the Copy action');
    expect(await page.evaluate(() => window.getSelection().toString())).toBe('contact@knebel.inf.br');
  });

  for (const denied of [true, false]) {
    test(`após o aceite mede só a cópia bem-sucedida do endereço com permissão ${denied ? 'negada' : 'concedida'}`, async ({ page }) => {
      await fakeClipboard(page, denied);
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

test.describe('contato sem JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  test('mantém os endereços legíveis quando o proxy protege os três links', async ({ page, directory }) => {
    for (const [path, translated, at] of [
      ['/pt/software-sob-medida/', 'contato', 'arroba'],
      ['/en/it-consulting/', 'contact', 'at'],
    ]) {
      const html = readFileSync(directory + path + 'index.html', 'utf8');
      const protectedHtml = html.replaceAll(/href="mailto:[^"]+"/g, 'href="/cdn-cgi/l/email-protection#masked"')
        .replaceAll(/>(\w+@knebel\.inf\.br)</g, '><span class="__cf_email__" data-cfemail="masked">[email protected]</span><');
      await page.route('**' + path, route => route.fulfill({ contentType: 'text/html', body: protectedHtml }));
      await page.goto(path);
      const contact = page.locator('#contato');
      await expect(contact.locator('[data-cfemail]')).toHaveCount(3);
      const visible = await contact.innerText();
      for (const local of [translated, 'francisco', 'norberto']) {
        expect(visible).toContain(`${local} [${at}] knebel.inf.br`);
      }
      await expect(contact.locator('a[data-email]:visible')).toHaveCount(0);
      await expect(contact.getByRole('button')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  });

  test('mantém os mailto e esconde as alternativas com os links originais', async ({ page }) => {
    await page.goto('/pt/');
    const contact = page.locator('#contato');
    await expect(contact.locator('a[href^="mailto:"]:visible')).toHaveCount(3);
    expect(await contact.innerText()).not.toContain('[arroba]');
  });
});
