import { spawnSync } from 'node:child_process';
import { test, expect, origin } from './site.mjs';

function generate(...args) {
  return spawnSync(process.execPath, ['scripts/campanha.mjs', ...args], { encoding: 'utf8' });
}

test.describe('campanhas externas', () => {
  test.use({ directory: '.astro/test-ga4' });

  test('o gerador escolhe a rota e os três parâmetros usados pelo GA4 depois do aceite', async ({ page }) => {
    await page.route('https://www.googletagmanager.com/**', route =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    for (const [lang, id, source, medium, name, slug] of [
      ['pt', 'calculator', 'linkedin', 'social', 'automacao', 'calculadora-de-automacao'],
      ['pt', 'comparator', 'whatsapp', 'social', 'comparador', 'comparador-de-ferramentas'],
      ['en', 'consulting', 'partners', 'referral', 'consulting', 'it-consulting'],
      ['pt', 'support', 'newsletter', 'email', 'suporte', 'suporte-tecnico-remoto'],
      ['en', 'comparator', 'print', 'qr', 'comparator', 'software-migration-cost-calculator'],
    ]) {
      const result = generate(lang, id, source, medium);
      expect(result.status, result.stderr).toBe(0);
      const url = result.stdout.trim();
      const canonical = origin + '/' + lang + '/' + slug + '/';
      expect(url).toBe(canonical + '?utm_source=' + source + '&utm_medium=' + medium + '&utm_campaign=' + name);
      await page.goto(url);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
      if (source === 'linkedin') {
        expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
        await page.getByRole('button', { name: 'Aceitar' }).click();
      }
      const config = await page.evaluate(() => window.dataLayer.find(args => args[0] === 'config')[2]);
      expect(config).toMatchObject({
        campaign_source: source, campaign_medium: medium, campaign_name: name, page_location: canonical,
      });
    }
  });
});

test('não gera URLs com parâmetros livres, destinatários ou rotas desconhecidas', () => {
  for (const args of [
    ['pt', 'software', 'usuario@example.org', 'email'],
    ['en', 'home', 'linkedin', 'social', 'utm_content=123456'],
    ['fr', 'consulting', 'partners', 'referral'],
    ['pt', '../', 'newsletter', 'email'],
    ['pt', 'support', 'google', 'https://example.org/'],
    ['pt', 'calculator', 'linkedin'],
  ]) {
    const result = generate(...args);
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain('Use apenas as opções');
    expect(result.stderr).not.toMatch(/example\.org|123456/);
  }
});
