import { globSync, readFileSync } from 'node:fs';
import { test, expect, origin } from './site.mjs';

const id = 'G-0000000000';
const tag = 'https://www.googletagmanager.com/gtag/js?id=' + id;

async function commands(page) {
  return page.evaluate(() => (window.dataLayer ?? []).map(args => [...args]));
}

for (const [scenario, directory] of [['sem ID', 'dist'], ['ID inválido', '.astro/test-invalid']]) {
  test.describe(scenario, () => {
    test.use({ directory });

    test('as páginas não incluem integração, aviso ou controle de cookies', async ({ page }) => {
      for (const file of globSync('**/*.{html,js}', { cwd: directory })) {
        const content = readFileSync(directory + '/' + file, 'utf8');
        expect(content, file).not.toMatch(/googletagmanager|google-analytics|Google Analytics|G-0000000000|GTM-INVALID|dataLayer|analytics_storage/);
      }
      const external = [];
      page.on('request', request => {
        if (new URL(request.url()).origin !== origin) external.push(request.url());
      });
      for (const path of ['/pt/', '/en/it-consulting/', '/pt/calculadora-de-automacao/']) {
        await page.goto(path);
        await expect(page.locator('[data-analytics], [aria-controls="analytics"]')).toHaveCount(0);
        expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
        expect(await page.evaluate(() => localStorage.length)).toBe(0);
      }
      expect(external).toEqual([]);
      expect(await page.context().cookies()).toEqual([]);
    });
  });
}

test.describe('com ID', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('fora do domínio HTTPS de produção não exibe o aviso nem coleta', async ({ page, directory }) => {
    await page.route('https://preview.invalid/**', route => {
      const path = new URL(route.request().url()).pathname;
      return route.fulfill({ path: directory + (path.endsWith('/') ? path + 'index.html' : path) });
    });
    await page.goto('https://preview.invalid/pt/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#analytics')).toBeHidden();
    await expect(page.locator('[aria-controls="analytics"]')).toBeHidden();
    expect(await commands(page)).toEqual([]);
  });

  test('sem aceite, não carrega a tag e mantém a recusa nas outras páginas', async ({ page }) => {
    const external = [];
    page.on('request', request => {
      if (new URL(request.url()).hostname !== 'knebel.inf.br') external.push(request.url());
    });
    await page.goto('/pt/');
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    await page.getByRole('button', { name: 'Recusar' }).click();
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeHidden();
    await page.goto('/en/it-consulting/');
    await expect(page.getByRole('button', { name: 'Accept' })).toBeHidden();
    await page.getByRole('button', { name: 'Cookie settings' }).click();
    await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible();
    expect(external).toEqual([]);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    expect(await page.context().cookies()).toEqual([]);
  });

  test('o aceite inicia uma única visualização com consentimento e atribuição limitada', async ({ page }) => {
    const requests = [];
    await page.route(tag, route => {
      requests.push(route.request().url());
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    });
    const path = '/pt/software-sob-medida/';
    await page.goto(path + '?utm_source=linkedin&utm_medium=social&utm_campaign=software&utm_term=private&email=user@example.org#contato', {
      referer: 'https://www.google.com/private?user=123',
    });
    expect(await commands(page)).toEqual([]);
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await expect.poll(() => requests.length).toBe(1);
    const data = await commands(page);
    expect(data.slice(0, 2)).toEqual([
      ['consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }],
      ['consent', 'update', { analytics_storage: 'granted' }],
    ]);
    const expectedConfig = expect.objectContaining({
      send_page_view: false,
      allow_ad_personalization_signals: false,
      allow_google_signals: false,
      page_location: origin + path,
      page_referrer: 'https://www.google.com',
      campaign_source: 'linkedin',
      campaign_medium: 'social',
      campaign_name: 'software',
    });
    expect(data.findIndex(([name]) => name === 'set')).toBeLessThan(data.findIndex(([name]) => name === 'js'));
    expect(data.find(([name]) => name === 'set')).toEqual(['set', expectedConfig]);
    expect(data.find(([name]) => name === 'config')).toEqual(['config', id, expectedConfig]);
    expect(data.filter(([name]) => name === 'event')).toEqual([
      ['event', 'page_view', expect.objectContaining({ site_language: 'pt-BR', content_group: 'software' })],
    ]);
    expect(JSON.stringify(data)).not.toMatch(/private|email|user=|example\.org|#contato/);
    await page.getByRole('button', { name: 'Preferências de cookies' }).click();
    await page.getByRole('button', { name: 'Manter ativo' }).click();
    expect(await commands(page)).toEqual(data);
    await page.goto('/en/?utm_campaign=user%40example.org&utm_source=55555555555');
    await expect.poll(() => requests.length).toBe(2);
    const next = await commands(page);
    expect(next.filter(([, name]) => name === 'page_view')).toHaveLength(1);
    expect(JSON.stringify(next)).not.toMatch(/example|55555555/);
  });

  test('registra só os cliques de serviço, chamada e e-mail com identificadores fixos', async ({ page }) => {
    await page.route(tag, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/pt/');
    // Exercise the links without leaving the fixture or opening an external mail client.
    await page.evaluate(() => document.addEventListener('click', event => {
      if (event.target.closest('a')) event.preventDefault();
    }));
    await page.locator('#contato a.general').click();
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await page.locator('#servicos a').first().click();
    await page.locator('nav a[href="#contato"]').click();
    await page.locator('.hero a[href="#contato"] svg').click();
    await page.locator('#contato a.general svg').click();
    await page.locator('.partners a[href^="mailto"]').first().click();
    await page.locator('.partners a[href^="https"]').first().click();
    await page.locator('.partners a[href^="mailto"]').last().click();
    await page.locator('.partners a[href^="https"]').last().click();
    const data = await commands(page);
    const clicks = data.filter(([type, name]) => type === 'event' && name !== 'page_view');
    expect(clicks.map(([, name, params]) => [name, params.link_position])).toEqual([
      ['service_click', 'services'],
      ['contact_cta_click', 'navigation'],
      ['contact_cta_click', 'hero'],
      ['email_click', 'general'],
      ['email_click', 'partner'],
      ['email_click', 'partner'],
    ]);
    expect(clicks[0][2].selected_service).toBe('software');
    expect(JSON.stringify(clicks)).not.toMatch(/@|mailto|francisco|norberto|contato|https:/i);
  });

  test('revogar desliga a tag nas abas abertas e remove apenas os cookies do GA4', async ({ page, context }) => {
    await context.route(tag, route => route.fulfill({
      contentType: 'text/javascript',
      body: `
        document.cookie = '_ga=test; path=/; domain=knebel.inf.br; secure';
        document.cookie = '_ga_0000000000=test; path=/; secure';
        document.cookie = 'unrelated=ok; path=/; secure';
      `,
    }));
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Accept' }).click();
    const second = await context.newPage();
    await second.goto('/pt/consultoria-em-ti/');
    await expect.poll(async () => (await context.cookies()).length).toBe(3);
    await page.getByRole('button', { name: 'Cookie settings' }).click();
    await page.getByRole('button', { name: 'Withdraw consent' }).click();
    for (const tab of [page, second]) {
      await expect.poll(() => tab.evaluate(id => window['ga-disable-' + id], id)).toBe(true);
      const data = await commands(tab);
      expect(data.at(-1)).toEqual(['consent', 'update', { analytics_storage: 'denied' }]);
      await tab.locator('nav a[href="#contato"]').click();
      expect(await commands(tab)).toEqual(data);
    }
    expect((await context.cookies()).map(cookie => cookie.name)).toEqual(['unrelated']);
    await second.reload();
    expect(await commands(second)).toEqual([]);
    await expect(second.getByRole('button', { name: 'Aceitar' })).toBeHidden();
  });

  test('as preferências funcionam pelo teclado e devolvem o foco no celular', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/en/');
    const settings = page.getByRole('button', { name: 'Cookie settings' });
    await page.getByRole('button', { name: 'Decline' }).focus();
    await page.keyboard.press('Escape');
    await expect(settings).toBeFocused();
    await expect(settings).toHaveAttribute('aria-expanded', 'false');
    await settings.click();
    await page.getByRole('button', { name: 'Decline' }).click();
    await settings.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Decline' })).toBeFocused();
    await expect(settings).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(settings).toBeFocused();
    await expect(settings).toHaveAttribute('aria-expanded', 'false');
    await settings.click();
    await page.getByText('Data and privacy').click();
    await expect(page.getByRole('link', { name: 'How Google uses data' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('button', { name: 'Decline' }).click();
    await expect(settings).toBeFocused();
  });

  test('armazenamento bloqueado e tag indisponível não impedem o contato', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Blocked', 'SecurityError'); },
      });
    });
    // The site fixture aborts third-party requests, just like a content blocker.
    await page.goto('/pt/');
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await page.locator('.hero a[href="#contato"]').click();
    await expect(page).toHaveURL('/pt/#contato');
    await expect(page.locator('#contato a.general')).toHaveAttribute('href', 'mailto:contato@knebel.inf.br');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible();
    expect(await commands(page)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('a autorização expira e uma preferência inválida nunca conta como aceite', async ({ page }) => {
    await page.route(tag, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.clock.setFixedTime(new Date('2026-01-01T00:00:00Z'));
    await page.goto('/pt/');
    await page.getByRole('button', { name: 'Aceitar' }).click();
    const preference = await page.evaluate(() => localStorage.key(0));
    await page.clock.setFixedTime(new Date('2026-07-01T00:00:00Z'));
    await page.reload();
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible();
    expect(await commands(page)).toEqual([]);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    await page.evaluate(key => localStorage.setItem(key, 'broken'), preference);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible();
    expect(await commands(page)).toEqual([]);
  });

  test('o aceite vence com a página aberta e pode ser renovado sem duplicar a visita', async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(id => {
      localStorage.setItem('knebel:analytics:v1:' + id, JSON.stringify({
        choice: 'granted', expires: Date.now() + 30_000,
      }));
    }, id);
    await page.route(tag, route => route.fulfill({
      contentType: 'text/javascript', body: "document.cookie = '_ga=test; path=/; secure';",
    }));
    await page.goto('/pt/');
    expect((await commands(page)).at(-1)[1]).toBe('page_view');
    await page.clock.fastForward(31_000);
    const data = await commands(page);
    expect(data.at(-1)).toEqual(['consent', 'update', { analytics_storage: 'denied' }]);
    expect(await page.evaluate(id => window['ga-disable-' + id], id)).toBe(true);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    expect(await page.context().cookies()).toEqual([]);
    await page.locator('nav a[href="#contato"]').click();
    expect(await commands(page)).toEqual(data);
    await page.getByRole('button', { name: 'Aceitar' }).click();
    await page.clock.fastForward(25 * 86400 * 1000);
    await page.locator('nav a[href="#contato"]').click();
    const after = await commands(page);
    expect(after.filter(([, name]) => name === 'page_view')).toHaveLength(1);
    expect(after.at(-1)[1]).toBe('contact_cta_click');
  });

  test('uma aba suspensa confere a validade antes de registrar o próximo clique', async ({ page }) => {
    await page.route(tag, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.clock.setFixedTime(new Date('2026-01-01T00:00:00Z'));
    await page.goto('/en/');
    await page.getByRole('button', { name: 'Accept' }).click();
    await page.clock.setFixedTime(new Date('2026-07-01T00:00:00Z'));
    await page.locator('nav a[href="#contato"]').click();
    const data = await commands(page);
    expect(data.filter(([type]) => type === 'event')).toHaveLength(1);
    expect(data.at(-1)).toEqual(['consent', 'update', { analytics_storage: 'denied' }]);
    await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible();
  });

  test('descarta cookies antigos do fluxo sem iniciar a tag e preserva os demais', async ({ page, context }) => {
    const cookies = ['_ga', '_ga_0000000000', '_ga_ANOTHER', 'unrelated'];
    await context.addCookies(cookies.map(name => ({ name, url: origin, value: 'old', secure: true })));
    await page.goto('/pt/');
    await expect(page.getByRole('button', { name: 'Aceitar' })).toBeVisible();
    expect(await commands(page)).toEqual([]);
    expect((await context.cookies()).map(cookie => cookie.name).sort()).toEqual(['_ga_ANOTHER', 'unrelated']);
  });

  test('o aviso nunca encobre o link que recebe foco pelo teclado', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/pt/');
    const action = page.locator('.hero a[href="#contato"]');
    await page.locator('nav a[hreflang]').focus();
    await page.keyboard.press('Tab');
    await expect(action).toBeFocused();
    expect(await action.evaluate(link => {
      const rect = link.getBoundingClientRect();
      const top = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return link.contains(top);
    })).toBe(true);
  });

  test('preserva a atribuição do serviço quando o CDN reescreve os links de contato', async ({ page }) => {
    await page.route(tag, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/en/custom-software/');
    await page.getByRole('button', { name: 'Accept' }).click();
    await page.locator('a.general').evaluate(link => {
      link.href = '/cdn-cgi/l/email-protection#private';
      link.addEventListener('click', event => event.preventDefault());
    });
    await page.locator('a.general').click();
    const related = page.locator('.related a').first();
    await related.evaluate(link => link.addEventListener('click', event => event.preventDefault()));
    await related.click();
    const events = (await commands(page)).filter(([type]) => type === 'event');
    expect(events).toEqual([
      ['event', 'page_view', expect.objectContaining({ content_group: 'software', site_language: 'en' })],
      ['event', 'email_click', expect.objectContaining({ link_position: 'general', content_group: 'software' })],
      ['event', 'service_click', expect.objectContaining({ link_position: 'related', selected_service: 'consulting' })],
    ]);
    expect(JSON.stringify(events)).not.toMatch(/private|email-protection|@|subject/);
  });

  test('trata referrer opaco ou inválido sem enviar null literal nem travar a inicialização', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(tag, route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    for (const fakeReferrer of ['android-app://com.google.android.googlequicksearchbox/', 'not a valid url']) {
      await page.addInitScript(value => {
        Object.defineProperty(document, 'referrer', { configurable: true, get: () => value });
      }, fakeReferrer);
      await page.goto('/pt/');
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.getByRole('button', { name: 'Aceitar' }).click();
      const setEntry = (await commands(page)).find(([name]) => name === 'set');
      expect(setEntry[1].page_referrer).toBe('');
    }
    expect(errors).toEqual([]);
  });
});
