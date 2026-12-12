import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import robotsParser from 'robots-parser';
import sharp from 'sharp';
import config from '../astro.config.mjs';

const site = new URL(config.site);

// Read markup only. Never run scripts or follow links found in remote HTML.
function metadata(html) {
  const fields = { alternate: [], icons: [], 'JSON-LD': [] };
  function visit(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    if (node.tagName === 'html') fields.lang = attrs.lang;
    if (node.tagName === 'title') fields.title = node.childNodes[0]?.value;
    if (node.tagName === 'link' && attrs.rel === 'canonical') fields.canonical = attrs.href;
    if (node.tagName === 'link' && attrs.rel === 'alternate') fields.alternate.push(attrs.hreflang + '=' + attrs.href);
    if (node.tagName === 'link' && ['icon', 'apple-touch-icon'].includes(attrs.rel)) {
      fields.icons.push([attrs.rel, attrs.href, attrs.type, attrs.sizes]);
    }
    if (node.tagName === 'script' && attrs.type === 'application/ld+json') {
      try {
        fields['JSON-LD'].push(JSON.parse(node.childNodes[0]?.value));
      } catch {
        throw new Error('JSON-LD inválido');
      }
    }
    if (node.tagName === 'meta') {
      const key = attrs.name ?? attrs.property;
      if (['description', 'robots', 'googlebot'].includes(key) || /^(og|twitter):/.test(key)) fields[key] = attrs.content;
    }
    if (attrs['data-analytics']) fields.analytics = attrs['data-analytics'];
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html));
  fields.alternate = fields.alternate.sort().join(' ');
  fields.icons = JSON.stringify(fields.icons);
  fields['JSON-LD'] = JSON.stringify(fields['JSON-LD']);
  fields.google = /googletagmanager\.com|google-analytics\.com|analytics_storage/.test(html);
  return fields;
}

export async function checkPublication({ directory = 'dist', request = fetch } = {}) {
  const files = globSync('**/index.html', { cwd: directory });
  if (!files.includes('index.html') || files.length < 3) throw new Error('Execute npm run build antes da conferência.');
  const local = file => readFileSync(directory + '/' + file, 'utf8');
  const errors = [];
  const icons = globSync('marca/*.png', { cwd: directory });
  const images = new Set(icons.map(file => new URL(file, site).href));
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

  for (const file of [...files, '404.html']) {
    const missing = file === '404.html';
    const path = missing ? 'pagina-inexistente-de-teste/' : file.replace(/index\.html$/, '');
    const expected = metadata(local(file));
    if (expected['og:image']) images.add(expected['og:image']);
    await check(new URL(path, site), async response => {
      requireStatus(response, missing ? 404 : 200);
      if (!missing && /\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag') ?? '')) {
        throw new Error('indexação bloqueada pelo X-Robots-Tag');
      }
      const actual = metadata(await response.text());
      const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
      const changed = [...keys].filter(key => actual[key] !== expected[key]);
      if (changed.length) throw new Error('diferenças em ' + changed.join(', '));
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

  const path = '/pt/?utm_source=linkedin';
  const destination = new URL(path, site).href;
  const http = 'http://' + site.host + path;
  const www = 'https://www.' + site.host + path;
  const both = 'http://www.' + site.host + path;
  // Check each host independently. The double alias may normalize protocol and host in two steps.
  for (const url of [http, www, both]) {
    await check(url, async response => {
      await response.body?.cancel();
      if (![301, 308].includes(response.status)) throw new Error(`HTTP ${response.status}, esperado 301 ou 308`);
      const next = new URL(response.headers.get('location'), url).href;
      if (next !== destination && !(url === both && [http, www].includes(next))) {
        throw new Error('destino diferente da URL HTTPS canônica com a campanha');
      }
    });
  }
  return { checked, errors };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const { checked, errors } = await checkPublication();
  console.log(`${checked} verificações, ${errors.length} divergências.`);
  for (const message of errors) console.error(message);
  if (errors.length) process.exitCode = 1;
}
