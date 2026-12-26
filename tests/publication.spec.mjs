import { readFileSync } from 'node:fs';
import { test, expect, origin, GA4_DIR } from './site.mjs';
import { checkPublication } from '../scripts/verificar-publicacao.mjs';
import { checkHttps } from '../scripts/verificar-https.mjs';
import { checkHeaders } from '../scripts/verificar-cabecalhos.mjs';

function published(directory) {
  return async (url, options) => {
    expect(options.redirect).toBe('manual');
    const { pathname, search, hostname, protocol } = new URL(url);
    expect([new URL(origin).hostname, 'www.' + new URL(origin).hostname]).toContain(hostname);
    if (protocol === 'http:' || hostname.startsWith('www.')) {
      return Response.redirect(origin + pathname + search, 301);
    }
    if (pathname === '/pagina-inexistente-de-teste/') {
      return new Response(readFileSync(directory + '/404.html'), { status: 404 });
    }
    const file = directory + pathname + (pathname.endsWith('/') ? 'index.html' : '');
    const type = {
      jpg: 'image/jpeg', png: 'image/png', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2',
      webmanifest: 'application/manifest+json', txt: 'text/plain',
    }[file.split('.').at(-1)] ?? 'text/html';
    return new Response(readFileSync(file), { headers: { 'content-type': type } });
  };
}

test('confere uma publicação coerente com o build esperado, com e sem ID', async () => {
  for (const directory of ['dist', GA4_DIR]) {
    const report = await checkPublication({ directory, request: published(directory) });
    expect(report.errors).toEqual([]);
    expect(report.checked).toBeGreaterThan(20);
  }
});

test('a auditoria sinaliza o JSON-LD remoto inválido de /pt/ mesmo com idioma e canônica corretos', async () => {
  const baseline = published('dist');
  const { errors } = await checkPublication({ request: async (input, options) => {
    const response = await baseline(input, options);
    if (new URL(input).href !== origin + '/pt/') return response;
    return new Response((await response.text()).replace('<script type="application/ld+json">', '$&{'));
  } });
  expect(errors).toEqual([origin + '/pt/ - JSON-LD inválido']);
});

test('sinaliza conteúdo antigo, tag indevida, falhas de imagem, 404 e perda de campanha', async () => {
  const baseline = published('dist');
  const report = await checkPublication({ request: async (input, options) => {
    const url = new URL(input);
    const { pathname } = url;
    if (url.protocol === 'http:') return new Response('ok');
    if (url.hostname.startsWith('www.')) return Response.redirect(origin + pathname, 301);
    if (pathname === '/sitemap.xml') return new Response('<urlset/>');
    if (pathname === '/pt/') return published(GA4_DIR)(input, options);
    if (pathname === '/en/') return new Response('<html><title>Old version</title></html>');
    if (pathname === '/pagina-inexistente-de-teste/') return new Response('missing');
    if (pathname === '/og-image.jpg') return new Response('missing', { status: 404 });
    return baseline(input, options);
  } });
  const failures = report.errors.join('\n');
  expect(failures).toMatch(/sitemap.xml.*diferente/);
  expect(failures).toMatch(/\/pt\/ .*analytics/);
  expect(failures).toMatch(/\/en\/ .*canonical/);
  expect(failures).toMatch(/inexistente.*esperado 404/);
  expect(failures).toMatch(/og-image.jpg.*HTTP 404/);
  expect(failures).toMatch(/http:\/\/knebel.*esperado 301/);
  expect(failures).toMatch(/www\.knebel.*campanha/);
});

test('aceita a normalização permanente em duas etapas e nunca segue outro domínio', async () => {
  const baseline = published('dist');
  const calls = [];
  const request = async (input, options) => {
    const url = new URL(input);
    calls.push(url.hostname);
    if (url.protocol === 'http:' && url.hostname.startsWith('www.')) {
      url.protocol = 'https:';
      return Response.redirect(url, 308);
    }
    if (url.protocol === 'http:') return Response.redirect('https://fora.example.org/pt/', 301);
    return baseline(input, options);
  };
  const { errors } = await checkPublication({ request });
  expect(calls).not.toContain('fora.example.org');
  expect(errors).toHaveLength(3);
  for (const error of errors) expect(error).toMatch(/^http:\/\/knebel\.inf\.br/);
});

test('a regra proposta restringe a migração aos dois hosts em HTTP e mantém caminho e consulta', () => {
  const rule = JSON.parse(readFileSync('infra/cloudflare/https.json', 'utf8'));
  const { hostname } = new URL(origin);
  expect(rule.expression).toBe(`(not ssl and http.host in {"${hostname}" "www.${hostname}"})`);
  expect(rule.action).toBe('redirect');
  expect(rule.action_parameters.from_value).toEqual({
    target_url: { expression: `concat("${origin}", http.request.uri.path)` },
    status_code: 301, preserve_query_string: true,
  });
});

test('confere HTTP, HTTPS e www sem depender da versão publicada ou seguir respostas externas', async () => {
  const calls = [];
  const result = await checkHttps({ request: async (input, options) => {
    expect(options.redirect).toBe('manual');
    const url = new URL(input);
    calls.push(url.href);
    if (url.origin === origin) {
      if (url.pathname === '/en/') return Response.redirect(url, 301);
      return new Response('qualquer revisão publicada');
    }
    if (url.origin === 'http://knebel.inf.br') {
      if (url.pathname === '/') return new Response(null, { status: 301 });
      if (url.pathname === '/pt/') return Response.redirect('https://fora.example.org/', 301);
    }
    if (url.origin === 'https://www.knebel.inf.br' && url.pathname === '/pt/') url.searchParams.delete('utm_medium');
    if (url.origin === 'http://www.knebel.inf.br' && url.pathname === '/en/') {
      return Response.redirect(origin + url.pathname + url.search, 302);
    }
    return Response.redirect(origin + url.pathname + url.search, 301);
  } });
  expect(calls).toHaveLength(12);
  expect(calls.join(' ')).not.toContain('fora.example.org');
  expect(result.errors).toHaveLength(5);
  const failures = result.errors.join('\n');
  expect(failures).toMatch(/en\/.*esperado 200/);
  expect(failures).toContain('Location');
  expect(failures).toMatch(/pt\/.*campanha/);
  expect(failures).toMatch(/302.*esperado 301/);
});

test('respeita as regras adicionais do proxy e detecta bloqueios de busca', async () => {
  const baseline = published('dist');
  for (const [agent, blocked] of [['Google-Extended', false], ['Googlebot', true]]) {
    const report = await checkPublication({ request: async (input, options) => {
      const response = await baseline(input, options);
      if (new URL(input).pathname !== '/robots.txt') return response;
      return new Response(`User-agent: ${agent}\nDisallow: /en/\n\n` + await response.text());
    } });
    if (blocked) expect(report.errors.join('\n')).toMatch(/Googlebot.*\/en\//);
    else expect(report.errors).toEqual([]);
  }
});

test('detecta um noindex inserido pelo servidor mesmo com HTML correto', async () => {
  const baseline = published('dist');
  const report = await checkPublication({ request: async (input, options) => {
    const response = await baseline(input, options);
    const url = new URL(input);
    if (url.origin === origin && url.pathname === '/en/') response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  } });
  expect(report.errors).toEqual([`${origin}/en/ - indexação bloqueada pelo X-Robots-Tag`]);
});

test('identifica mudanças na marca e bloqueios aos ícones após a publicação', async () => {
  const baseline = published('dist');
  const report = await checkPublication({ request: async (input, options) => {
    const response = await baseline(input, options);
    const url = new URL(input);
    if (url.origin !== origin) return response;
    switch (url.pathname) {
      case '/robots.txt':
        return new Response('User-agent: Googlebot-Image\nDisallow: /marca/\n\n' + await response.text());
      case '/':
        return new Response((await response.text()).replace('/marca/512.png', '/old.png'));
      case '/en/':
        return new Response((await response.text()).replace('/marca/96.png', '/old.ico'));
      case '/marca/180.png':
        return baseline(origin + '/marca/96.png', options);
    }
    return response;
  } });
  expect(report.errors).toHaveLength(4);
  const failures = report.errors.join('\n');
  expect(failures).toMatch(/Googlebot-Image.*marca/);
  expect(failures).toMatch(/br\/ .*JSON-LD/);
  expect(failures).toMatch(/en\/ .*icon/);
  expect(failures).toMatch(/180.png.*imagem/);
});

test('detecta a falta do módulo de consentimento e recursos alterados sem pedir URLs recebidas do proxy', async () => {
  const directory = GA4_DIR;
  const baseline = published(directory);
  const calls = [];
  const { errors } = await checkPublication({ directory, request: async (input, options) => {
    const url = new URL(input);
    const { pathname } = url;
    calls.push(pathname);
    if (url.origin !== origin) return baseline(input, options);
    if (pathname.endsWith('.js')) return new Response(null, { status: 404 });
    if (pathname.endsWith('.css')) return new Response('antigo', { headers: { 'content-type': 'text/css' } });
    if (pathname.endsWith('.woff2')) return new Response('<html></html>', { headers: { 'content-type': 'text/html' } });
    const response = await baseline(input, options);
    if (pathname === '/pt/') {
      return new Response((await response.text()).replace(/src="\/_astro\/[^"]+\.js"/, 'src="/_astro/outro.js"'));
    }
    if (pathname === '/en/') {
      return new Response((await response.text()).replace(/<script type="module">.*?<\/script>/s, ''));
    }
    return response;
  } });
  expect(errors.length).toBeGreaterThanOrEqual(5);
  const failures = errors.join('\n');
  expect(failures).not.toMatch(/esperado 301/);
  expect(failures).toMatch(/\.js .*HTTP 404/);
  expect(failures).toMatch(/\.css .*conteúdo/);
  expect(failures).toMatch(/\.woff2 .*font\/woff2/);
  expect(failures).toMatch(/pt\/ .*recursos/);
  expect(failures).toMatch(/en\/ .*scripts/);
  expect(calls.filter(path => path.endsWith('.js'))).toHaveLength(1);
  expect(calls).not.toContain('/_astro/outro.js');
});

test('as regras propostas de cabeçalhos e cache restringem o escopo ao domínio principal', () => {
  const headersRule = JSON.parse(readFileSync('infra/cloudflare/headers.json', 'utf8'));
  const cacheRule = JSON.parse(readFileSync('infra/cloudflare/cache.json', 'utf8'));
  const { hostname } = new URL(origin);
  expect(headersRule.expression).toBe(`(ssl and http.host eq "${hostname}")`);
  expect(headersRule.action).toBe('rewrite');
  const set = headersRule.action_parameters.headers;
  expect(set['Strict-Transport-Security'].value).toBe('max-age=31536000');
  expect(set['Content-Security-Policy'].value).toContain('https://www.googletagmanager.com');
  expect(set['Content-Security-Policy'].value).not.toContain('cloudflareinsights');

  expect(cacheRule.expression).toBe(`(http.host eq "${hostname}" and starts_with(http.request.uri.path, "/_astro/"))`);
  expect(cacheRule.action).toBe('set_cache_settings');
  expect(cacheRule.action_parameters.edge_ttl).toEqual({
    mode: 'override_origin',
    status_code_ttl: [
      { status_code: 200, value: 31536000 },
      { status_code_range: { from: 400, to: 599 }, value: -1 },
    ],
  });
  expect(cacheRule.action_parameters.browser_ttl).toEqual({ mode: 'override_origin', default: 31536000 });
});

test('confere cabeçalhos de segurança, cache longo em /_astro/ e detecta beacons fora do consentimento', async () => {
  const rule = JSON.parse(readFileSync('infra/cloudflare/headers.json', 'utf8'));
  const goodHeaders = Object.fromEntries(
    Object.entries(rule.action_parameters.headers).map(([k, v]) => [k, v.value])
  );
  const pageHtml = '<html><head><link rel="stylesheet" href="/_astro/Base.hash.css"></head></html>';
  const ok = await checkHeaders({
    request: async input => {
      const { pathname } = new URL(input);
      if (pathname === '/_astro/Base.hash.css') {
        return new Response('body{}', { headers: { 'content-type': 'text/css', 'cache-control': 'public, max-age=31536000, immutable' } });
      }
      return new Response(pageHtml, { headers: goodHeaders });
    },
  });
  expect(ok.checked).toBe(3);
  expect(ok.errors).toEqual([]);

  const bad = await checkHeaders({
    request: async input => {
      const { pathname } = new URL(input);
      if (pathname === '/_astro/Base.hash.css') {
        return new Response('body{}', { headers: { 'cache-control': 'max-age=14400' } });
      }
      if (pathname === '/pt/') return new Response(pageHtml);
      return new Response(pageHtml + '<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>', { headers: goodHeaders });
    },
  });
  const failures = bad.errors.join('\n');
  expect(failures).toMatch(/\/pt\/ .*Strict-Transport-Security/);
  expect(failures).toMatch(/\/pt\/ .*X-Content-Type-Options/);
  expect(failures).toMatch(/\/pt\/ .*Content-Security-Policy/);
  expect(failures).toMatch(/\/en\/ .*Cloudflare Web Analytics/);
  expect(failures).toMatch(/\/_astro\/.*Cache-Control curto/);

  const noAsset = await checkHeaders({
    request: async () => new Response('<html></html>', { headers: goodHeaders }),
  });
  expect(noAsset.errors).toEqual([`${origin}/pt/ - nenhum arquivo /_astro/ encontrado no HTML para conferir cache`]);
});

test('detecta meta robots/googlebot em maiúsculas e aceita Content-Type de imagem normalizado', async () => {
  const baseline = published('dist');
  const { errors } = await checkPublication({ request: async (input, options) => {
    const response = await baseline(input, options);
    const url = new URL(input);
    if (url.origin !== origin) return response;
    if (url.pathname === '/en/') {
      return new Response((await response.text()).replace('</head>', '<meta name="ROBOTS" content="noindex"></head>'));
    }
    if (url.pathname === '/og-image.jpg') {
      return new Response(await response.arrayBuffer(), { headers: { 'content-type': 'Image/JPEG ; charset=binary' } });
    }
    return response;
  } });
  expect(errors).toEqual([`${origin}/en/ - diferenças em robots`]);
});

test('detecta ausência ou divergência em site.webmanifest, llms.txt e link de manifesto', async () => {
  const baseline = published('dist');
  const { errors } = await checkPublication({ request: async (input, options) => {
    const url = new URL(input);
    if (url.origin !== origin) return baseline(input, options);
    const { pathname } = url;
    if (pathname === '/site.webmanifest') return new Response('{}', { status: 404 });
    if (pathname === '/llms.txt') return new Response('desatualizado');
    const response = await baseline(input, options);
    if (pathname === '/pt/') {
      return new Response((await response.text()).replace(/<link rel="manifest"[^>]*>/, ''));
    }
    return response;
  } });
  expect(errors).toHaveLength(3);
  const failures = errors.join('\n');
  expect(failures).toMatch(/site\.webmanifest.*HTTP 404/);
  expect(failures).toMatch(/llms\.txt.*diferente/);
  expect(failures).toMatch(/\/pt\/ .*manifest/);
});
