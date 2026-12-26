import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import { test, expect, origin } from './site.mjs';
import { createKit } from '../scripts/divulgacao.mjs';
import { checkHeaders } from '../scripts/verificar-cabecalhos.mjs';
import { checkHttps } from '../scripts/verificar-https.mjs';
import { checkPublication } from '../scripts/verificar-publicacao.mjs';

function bodyWithCancelError(url, cancelled) {
  return new ReadableStream({
    async cancel() {
      await setImmediate();
      cancelled.push(url);
      throw new Error('falha no descarte');
    },
  });
}

test('a publicação lê o 404 previsto e descarta corpos rejeitados por status, indexação ou tipo', async () => {
  let cancelled = 0;
  const missing = '/pagina-inexistente-de-teste/';
  const { checked, errors } = await checkPublication({ request: async input => {
    const { pathname } = new URL(input);
    if (pathname === missing) return new Response(readFileSync('dist/404.html'), { status: 404 });
    const body = new ReadableStream({ cancel() { cancelled++; } });
    if (pathname === '/pt/') return new Response(body, { headers: { 'x-robots-tag': 'noindex' } });
    if (pathname.endsWith('.png')) return new Response(body, { headers: { 'content-type': 'text/html' } });
    return new Response(body, { status: 503 });
  } });
  expect(errors).toContain(`${origin}/robots.txt - HTTP 503, esperado 200`);
  expect(errors).toContain(`${origin}/pt/ - indexação bloqueada pelo X-Robots-Tag`);
  expect(errors).toContain(`${origin}/marca/96.png - esperava image/png`);
  expect(errors.join('\n')).not.toContain(missing);
  expect(cancelled).toBe(checked - 1);
});

test('a conferência de cabeçalhos mantém o erro de status ou de HSTS se o descarte falhar', async () => {
  const cancelled = [];
  const { checked, errors } = await checkHeaders({ request: async url => {
    return new Response(bodyWithCancelError(url, cancelled), { status: url === origin + '/pt/' ? 503 : 200 });
  } });
  expect(checked).toBe(2);
  expect(cancelled).toHaveLength(checked);
  expect(errors).toContain(`${origin}/pt/ - HTTP 503, esperado 200`);
  expect(errors).toContain(`${origin}/en/ - Strict-Transport-Security ausente ou menor que 1 ano`);
  expect(errors.join('\n')).not.toContain('nenhum arquivo /_astro/');
});

test('HTTPS descarta as 12 respostas, aceita 301 e 308 e preserva a falha HTTP', async () => {
  const cancelled = [];
  const redirects = [];
  const signals = new Set();
  const { checked, errors } = await checkHttps({ request: async (url, options) => {
    redirects.push(options.redirect);
    if (options.signal instanceof AbortSignal) signals.add(options.signal);
    const body = bodyWithCancelError(url, cancelled);
    const { origin: host, pathname, search, protocol } = new URL(url);
    if (host === origin) return new Response(body, { status: pathname === '/' ? 503 : 200 });
    return new Response(body, {
      status: protocol === 'http:' ? 301 : 308,
      headers: { location: origin + pathname + search },
    });
  } });
  expect(checked).toBe(12);
  expect(redirects).toEqual(Array(checked).fill('manual'));
  expect(signals.size).toBe(checked);
  expect(cancelled).toHaveLength(checked);
  expect(errors).toEqual([`${origin}/ - HTTP 503, esperado 200`]);
});

test('o kit mantém o motivo HTTP de cada exclusão mesmo quando o descarte falha', async () => {
  const cancelled = [];
  const { included, skipped } = await createKit({ request: async url => {
    const { pathname } = new URL(url);
    if (pathname === '/pt/') return new Response(readFileSync('dist/pt/index.html'));
    return new Response(bodyWithCancelError(pathname, cancelled), { status: 503 });
  } });
  expect(included).toEqual(['/pt/']);
  expect(skipped.length).toBeGreaterThan(0);
  expect(skipped).toEqual(cancelled.map(path => ({ path, reason: 'HTTP 503' })));
});
