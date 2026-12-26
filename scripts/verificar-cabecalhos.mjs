import { fileURLToPath } from 'node:url';
import config from '../astro.config.mjs';
import { withResponse } from './http.mjs';

const site = new URL(config.site);

export async function checkHeaders({ request = fetch } = {}) {
  const errors = [];
  let checked = 0;
  let assetPath;
  let inspectedHtmlPath;

  async function inspect(path, verify) {
    const url = new URL(path, site).href;
    checked++;
    try {
      await withResponse(request, url, response => {
        if (response.status !== 200) throw new Error(`HTTP ${response.status}, esperado 200`);
        return verify(response, url);
      });
    } catch (error) {
      errors.push(`${url} - ${error.message}`);
    }
  }

  for (const path of ['/pt/', '/en/']) {
    await inspect(path, async (response, url) => {
      const h = name => response.headers.get(name)?.trim() ?? '';
      const pageErrors = [];
      const hsts = h('strict-transport-security').match(/max-age=(\d+)/i);
      if (!hsts || Number(hsts[1]) < 31536000) pageErrors.push('Strict-Transport-Security ausente ou menor que 1 ano');
      if (h('x-content-type-options').toLowerCase() !== 'nosniff') pageErrors.push('X-Content-Type-Options diferente de nosniff');
      if (h('referrer-policy').toLowerCase() !== 'strict-origin-when-cross-origin') {
        pageErrors.push('Referrer-Policy diferente de strict-origin-when-cross-origin');
      }
      if (!h('permissions-policy')) pageErrors.push('Permissions-Policy ausente');
      if (h('x-frame-options').toUpperCase() !== 'DENY') pageErrors.push('X-Frame-Options diferente de DENY');
      const csp = h('content-security-policy');
      if (!csp.includes("default-src 'self'") || !csp.includes("frame-ancestors 'none'")) {
        pageErrors.push('Content-Security-Policy ausente ou sem default-src/frame-ancestors');
      }
      if (pageErrors.length) {
        for (const message of pageErrors.slice(1)) errors.push(`${url} - ${message}`);
        throw new Error(pageErrors[0]);
      }
      const html = await response.text();
      inspectedHtmlPath ??= path;
      if (!assetPath) {
        const match = html.match(/href="(\/_astro\/[^"]+\.(?:css|woff2))"/);
        if (match) assetPath = match[1];
      }
      if (/cloudflareinsights\.com/i.test(html)) {
        throw new Error('Cloudflare Web Analytics injetado no HTML fora da política de consentimento');
      }
    });
  }

  if (inspectedHtmlPath && !assetPath) {
    errors.push(`${new URL(inspectedHtmlPath, site).href} - nenhum arquivo /_astro/ encontrado no HTML para conferir cache`);
  } else if (assetPath) {
    await inspect(assetPath, response => {
      const cache = response.headers.get('cache-control') ?? '';
      const age = cache.match(/max-age=(\d+)/i);
      if (!age || Number(age[1]) < 31536000) {
        throw new Error(`Cache-Control curto para arquivo com hash (${cache || 'ausente'})`);
      }
    });
  }

  return { checked, errors };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const { checked, errors } = await checkHeaders();
  console.log(`${checked} verificações de cabeçalhos e cache, ${errors.length} divergências.`);
  for (const message of errors) console.error(message);
  if (errors.length) process.exitCode = 1;
}
