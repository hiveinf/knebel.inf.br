import { globSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { test, expect, origin } from './site.mjs';

test('a raiz e as páginas têm prévias completas e cada página interna tem sua própria imagem', async ({ page }) => {
  const files = globSync('**/index.html', { cwd: 'dist' });
  expect(files.length).toBeGreaterThan(0);
  const seen = new Set();
  for (const file of files) {
    const head = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return Object.fromEntries([...doc.head.querySelectorAll('meta[content]')].map(tag =>
        [tag.getAttribute('property') || tag.name, tag.content]
      ));
    }, readFileSync('dist/' + file, 'utf8'));

    expect(head['og:title'], file).toBeTruthy();
    expect(head['og:description'], file).toBeTruthy();
    expect(head['og:locale']).toBe(file.startsWith('en/') ? 'en_US' : 'pt_BR');
    expect(head['twitter:card']).toBe('summary_large_image');
    expect(head['twitter:title']).toBe(head['og:title']);
    expect(head['twitter:description']).toBe(head['og:description']);
    expect(head['twitter:image']).toBe(head['og:image']);
    expect(head['og:image:alt']).toBeTruthy();
    expect(head['twitter:image:alt']).toBe(head['og:image:alt']);
    expect(head['og:image:type']).toBe('image/jpeg');
    const image = new URL(head['og:image']);
    expect(image.origin).toBe(origin);
    const bytes = readFileSync('dist' + image.pathname);
    const { width, height, format } = await sharp(bytes).metadata();
    expect([width, height, format]).toEqual([1200, 630, 'jpeg']);
    expect([head['og:image:width'], head['og:image:height']]).toEqual([String(width), String(height)]);
    expect(bytes.length).toBeLessThan(300000);
    if (file.split('/').length < 3) {
      expect(image.pathname).toBe('/og-image.jpg');
    } else {
      expect(image.pathname).toBe('/social/' + file.replace('/index.html', '.jpg'));
      const hash = createHash('sha256').update(bytes).digest('hex');
      expect(seen.has(hash), file).toBe(false);
      seen.add(hash);
    }
  }
  expect(seen.size).toBeGreaterThan(0);
});

test('os cartões das ferramentas usam a gravura e o texto alternativo do serviço associado', async ({ page }) => {
  // O terço direito do cartão contém a gravura, fora da área do título.
  const illustration = path => sharp('dist/social/' + path + '.jpg')
    .extract({ left: 800, top: 0, width: 400, height: 630 }).raw().toBuffer();

  for (const [tool, service, alt] of [
    ['pt/calculadora-de-automacao', 'pt/software-sob-medida', 'Calculadora de automação. Gravura de um computador antigo.'],
    ['pt/comparador-de-ferramentas', 'pt/consultoria-em-ti', 'Comparador de ferramentas. Gravura de uma bússola.'],
    ['en/automation-time-savings-calculator', 'en/custom-software', 'Time savings calculator. An engraving of a vintage computer.'],
    ['en/software-migration-cost-calculator', 'en/it-consulting', 'Migration cost calculator. An engraving of a compass.'],
  ]) {
    await page.goto('/' + tool + '/');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', 'Knebel & Knebel. ' + alt);
    const artwork = await illustration(tool);
    expect(artwork.equals(await illustration(service)), tool).toBe(true);
  }
});
