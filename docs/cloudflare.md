# Cabeçalhos de segurança, cache imutável e privacidade no Cloudflare

## Diagnóstico

Na conferência de `https://knebel.inf.br` em 20/12/2026:

1. As respostas HTML de `/pt/` e `/en/` não enviavam cabeçalhos de segurança
   (`Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`,
   `Permissions-Policy`, `X-Frame-Options` e `Content-Security-Policy`).
2. Os arquivos com hash de conteúdo em `/_astro/` (CSS, JS e fontes WOFF2)
   chegavam com `cache-control: max-age=14400` (4 horas), forçando revalidação
   frequente mesmo sendo imutáveis por construção.
3. O **Cloudflare Web Analytics** (`static.cloudflareinsights.com/beacon.min.js`)
   estava sendo injetado no HTML em toda visita, antes do aceite de cookies,
   sem constar no aviso de privacidade do site.

## Arquivos propostos

- [headers.json](../infra/cloudflare/headers.json): regra de transformação de
  cabeçalhos de resposta (`http_response_headers_transform`) restrita a
  `ssl and http.host eq "knebel.inf.br"`, sem afetar outros subdomínios da zona
  nem enviar HSTS em HTTP simples.
- [cache.json](../infra/cloudflare/cache.json): regra de cache
  (`http_request_cache_settings`) restrita a `/_astro/` em `knebel.inf.br`,
  com TTL de 1 ano (31.536.000 s) apenas para respostas `200` (sem armazenar
  `4xx` e `5xx` na borda) e no navegador.

A `Content-Security-Policy` libera apenas a própria origem (`'self'`), scripts
inline exigidos pelo redirecionamento da raiz e pelo decodificador do proxy, e
os endpoints do Google Analytics 4 (`googletagmanager.com` e
`google-analytics.com`), que só são chamados após consentimento.

## Como conferir sem alterar a zona

Com Node 24 e as dependências instaladas, sem depender de `dist/`:

```sh
npm run verificar:cabecalhos
```

O comando faz apenas leituras em `/pt/`, `/en/` e no primeiro arquivo `/_astro/`
referenciado no HTML publicado, sem executar scripts nem seguir redirecionamentos.

## Como aplicar no Cloudflare

1. **Cabeçalhos de segurança**:
   - No painel do Cloudflare -> zona `knebel.inf.br` -> **Rules -> Transform Rules -> Modify Response Header**.
   - Crie uma regra com o filtro `(ssl and http.host eq "knebel.inf.br")` e os seis
     cabeçalhos de [headers.json](../infra/cloudflare/headers.json), ou adicione
     via API na fase `http_response_headers_transform` preservando outras regras.
2. **Cache imutável para `/_astro/`**:
   - Em **Rules -> Cache Rules**, crie uma regra com o filtro
     `(http.host eq "knebel.inf.br" and starts_with(http.request.uri.path, "/_astro/"))`.
   - Ative **Eligible for cache**, defina **Edge TTL** por código de status
     (`200` com `31536000` segundos e `400` a `599` sem cache) e **Browser TTL**
     como **Override origin** com `31536000` segundos (1 ano), conforme
     [cache.json](../infra/cloudflare/cache.json).
3. **Alinhamento do Cloudflare Web Analytics (recomendado: desligar)**:
   - Como o site já opera com GA4 sob consentimento prévio, desative a injeção
     automática em **Analytics & Logs -> Web Analytics -> Manage site** para
     `knebel.inf.br` (ou **Speed -> Optimization** se vier de RUM automático).
   - Se a empresa optar por manter o Cloudflare Web Analytics ativo, adicione
     `https://static.cloudflareinsights.com` em `script-src` e `connect-src` da
     CSP e documente a medição técnica sem cookies no aviso de privacidade.
4. **Validação e reversão**:
   - Rode `npm run verificar:cabecalhos` e `npm run verificar:publicacao`.
   - Em caso de bloqueio inesperado de recurso, desative apenas a regra nova no
     painel do Cloudflare (ou remova-a pelo ID) e repita a conferência.

## Revisão de bots de busca por IA no `robots.txt`

O Cloudflare gerencia um bloco de regras em `https://knebel.inf.br/robots.txt`
que sinaliza `Content-Signal: search=yes,ai-train=no,use=reference` e bloqueia
crawlers de treinamento (`GPTBot`, `ClaudeBot`, `Google-Extended`, entre outros).

- O site agora publica `/llms.txt` com um índice enxuto e sempre sincronizado
  das páginas bilíngues, serviços, ferramentas interativas e contatos oficiais.
- Em **AI Crawl Control / Bots** no painel do Cloudflare, vale manter bots de
  treinamento bloqueados e conferir periodicamente se bots voltados a busca e
  citação (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`) permanecem
  liberados para citar `knebel.inf.br` em respostas de pesquisa.
