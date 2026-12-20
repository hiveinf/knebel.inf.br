import { globSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { test, expect, origin } from './site.mjs';

test('a raiz e as páginas têm prévias completas e cada página interna tem sua própria imagem', async ({ page }) => {
  const seen = new Set();
  for (const file of globSync('**/index.html', { cwd: 'dist' })) {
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
      expect(image.pathname).toContain('/' + file.split('/')[0] + '/');
      const hash = createHash('sha256').update(bytes).digest('hex');
      expect(seen.has(hash), file).toBe(false);
      seen.add(hash);
    }
  }
});
