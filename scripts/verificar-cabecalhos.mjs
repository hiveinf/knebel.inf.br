import { fileURLToPath } from 'node:url';
import config from '../astro.config.mjs';

const site = new URL(config.site);

export async function checkHeaders({ request = fetch } = {}) {
  const errors = [];
  let checked = 0;
  let assetPath;

  async function inspect(path, verify) {
    const url = new URL(path, site).href;
    checked++;
    try {
      const response = await request(url, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
      if (response.status !== 200) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status}, esperado 200`);
      }
      await verify(response);
    } catch (error) {
      errors.push(`${url} - ${error.message}`);
    }
  }

  for (const path of ['/pt/', '/en/']) {
    await inspect(path, async response => {
      const h = name => response.headers.get(name)?.trim() ?? '';
      const hsts = h('strict-transport-security').match(/max-age=(\d+)/i);
      if (!hsts || Number(hsts[1]) < 31536000) throw new Error('Strict-Transport-Security ausente ou menor que 1 ano');
      if (h('x-content-type-options').toLowerCase() !== 'nosniff') throw new Error('X-Content-Type-Options diferente de nosniff');
      if (h('referrer-policy').toLowerCase() !== 'strict-origin-when-cross-origin') {
        throw new Error('Referrer-Policy diferente de strict-origin-when-cross-origin');
      }
      if (!h('permissions-policy')) throw new Error('Permissions-Policy ausente');
      if (h('x-frame-options').toUpperCase() !== 'DENY') throw new Error('X-Frame-Options diferente de DENY');
      const csp = h('content-security-policy');
      if (!csp.includes("default-src 'self'") || !csp.includes("frame-ancestors 'none'")) {
        throw new Error('Content-Security-Policy ausente ou sem default-src/frame-ancestors');
      }
      const html = await response.text();
      if (!assetPath) {
        const match = html.match(/href="(\/_astro\/[^"]+\.(?:css|woff2))"/);
        if (match) assetPath = match[1];
      }
      if (/cloudflareinsights\.com/i.test(html)) {
        throw new Error('Cloudflare Web Analytics injetado no HTML fora da política de consentimento');
      }
    });
  }

  if (!assetPath) {
    errors.push(`${new URL('/pt/', site).href} - nenhum arquivo /_astro/ encontrado no HTML para conferir cache`);
  } else {
    await inspect(assetPath, async response => {
      await response.body?.cancel();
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
