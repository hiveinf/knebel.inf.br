import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { metadata } from './metadados.mjs';
import robotsParser from 'robots-parser';
import sharp from 'sharp';
import config from '../astro.config.mjs';
import { checkHttps } from './verificar-https.mjs';

const site = new URL(config.site);
const contentTypes = {
  css: ['text/css'],
  js: ['text/javascript', 'application/javascript'],
  woff2: ['font/woff2', 'application/font-woff2'],
};

export async function checkPublication({ directory = 'dist', request = fetch } = {}) {
  const files = globSync('**/index.html', { cwd: directory });
  if (!files.includes('index.html') || files.length < 3) throw new Error('Execute npm run build antes da conferência.');
  const local = file => readFileSync(directory + '/' + file, 'utf8');
  const errors = [];
  const icons = globSync('marca/*.png', { cwd: directory });
  const images = new Set(icons.map(file => new URL(file, site).href));
  const assets = new Set();
  let checked = 0;

  async function check(url, verify) {
    checked++;
    try {
      const response = await request(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
      await verify(response);
    } catch (error) {
      errors.push(`${url} - ${error.message}`);
    }
  }

  function requireStatus(response, status) {
    if (response.status !== status) throw new Error(`HTTP ${response.status}, esperado ${status}`);
  }

  const robotsURL = new URL('robots.txt', site);
  const sitemap = new URL('sitemap.xml', site);
  await check(robotsURL, async response => {
    requireStatus(response, 200);
    // The proxy adds its own rules for other crawlers. Check the effective search permissions.
    const robots = robotsParser(robotsURL.href, await response.text());
    if (!robots.getSitemaps().includes(sitemap.href)) throw new Error('sitemap ausente');
    const paths = [...files.map(file => file.replace(/index\.html$/, '')), 'sitemap.xml'];
    for (const agent of ['Googlebot', 'bingbot']) {
      const blocked = paths.filter(path => !robots.isAllowed(new URL(path, site).href, agent));
      if (blocked.length) errors.push(`${robotsURL} - ${agent} sem acesso a /${blocked.join(', /')}`);
    }
    const blocked = icons.filter(file => !robots.isAllowed(new URL(file, site).href, 'Googlebot-Image'));
    if (blocked.length) errors.push(`${robotsURL} - Googlebot-Image sem acesso a /${blocked.join(', /')}`);
  });
  await check(sitemap, async response => {
    requireStatus(response, 200);
    const actual = await response.text();
    if (actual.trim() !== local('sitemap.xml').trim()) throw new Error('conteúdo diferente do build');
  });
  for (const extra of ['site.webmanifest', 'llms.txt']) {
    await check(new URL(extra, site), async response => {
      requireStatus(response, 200);
      const actual = await response.text();
      if (actual.trim() !== local(extra).trim()) throw new Error('conteúdo diferente do build');
    });
  }

  for (const file of [...files, '404.html']) {
    const missing = file === '404.html';
    const path = missing ? 'pagina-inexistente-de-teste/' : file.replace(/index\.html$/, '');
    const expected = metadata(local(file));
    if (expected['og:image']) images.add(expected['og:image']);
    for (const asset of expected.recursos) assets.add(asset);
    await check(new URL(path, site), async response => {
      requireStatus(response, missing ? 404 : 200);
      if (!missing && /\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag') ?? '')) {
        throw new Error('indexação bloqueada pelo X-Robots-Tag');
      }
      const actual = metadata(await response.text());
      const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
      const changed = [...keys].filter(key => JSON.stringify(actual[key]) !== JSON.stringify(expected[key]));
      if (changed.length) throw new Error('diferenças em ' + changed.join(', '));
    });
  }

  // Only request hashed paths from the local HTML. Never execute code returned by the CDN.
  for (const asset of assets) {
    const url = new URL(asset, site);
    const types = contentTypes[url.pathname.split('.').at(-1)];
    if (url.origin !== site.origin || !url.pathname.startsWith('/_astro/') || !types) {
      throw new Error('Recurso não reconhecido no build local.');
    }
    await check(url, async response => {
      requireStatus(response, 200);
      const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
      if (!types.includes(type)) throw new Error('esperava ' + types.join(' ou '));
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!readFileSync(directory + url.pathname).equals(bytes)) throw new Error('conteúdo diferente do build');
    });
  }

  for (const url of images) {
    const { pathname, origin } = new URL(url);
    if (origin !== site.origin) throw new Error('Imagem fora do domínio do site.');
    const expected = await sharp(directory + pathname).metadata();
    await check(url, async response => {
      requireStatus(response, 200);
      const mime = 'image/' + expected.format;
      if (response.headers.get('content-type')?.split(';')[0] !== mime) throw new Error('esperava ' + mime);
      const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
      if (image.width !== expected.width || image.height !== expected.height || image.format !== expected.format) {
        throw new Error('imagem diferente do formato ou das dimensões do build');
      }
    });
  }

  const https = await checkHttps({ request });
  return { checked: checked + https.checked, errors: [...errors, ...https.errors] };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const { checked, errors } = await checkPublication();
  console.log(`${checked} verificações, ${errors.length} divergências.`);
  for (const message of errors) console.error(message);
  if (errors.length) process.exitCode = 1;
}
