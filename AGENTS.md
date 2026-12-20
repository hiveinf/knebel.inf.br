# Knebel & Knebel - AGENTS.md

## Projeto

Site institucional estático da Knebel & Knebel LTDA (CNPJ 43.442.156/0001-35).
Astro v7, output estático, redirecionamento por idioma na raiz, hospedado no GitHub Pages (knebel.inf.br).

## Convenções

- Preserve as personalizações locais ao incorporar mudanças do repositório remoto.
- Em todo texto que escrever ou editar, inclusive no chat, em issues e em revisões, evite U+2013 e U+2014. Use hífen simples ou reformule a frase. Em intervalos numéricos, prefira “a”.
- Faça commits sem prefixo Jira.
- Mantenha o conteúdo público em português e inglês. Ao adicionar uma rota, registre as duas versões em `src/i18n/routes.ts` e confira os links entre idiomas e o sitemap.

## Comandos

- Use Node.js 24, como no GitHub Actions, e instale as dependências com `npm ci`.
- `npm run dev` - servidor local em http://localhost:4321
- `npm run build` - gera dist/ (verificação obrigatória antes de commitar)
- `npm run check` - verifica os tipos e os componentes do Astro.
- `npm test` - build e testes do HTML estático no Chromium, incluindo acessibilidade com axe. Instale o navegador uma vez com `npx playwright install chromium --only-shell`.
- `npm run preview` - preview do build estático
- `npm run --silent campanha -- --help` - opções para montar um link de divulgação com valores reconhecidos pelo Analytics
- `npm run divulgacao` - gera o kit completo fora de `dist/`. Com `-- --publicados`, inclui apenas destinos confirmados no domínio público.
- `npm run verificar:https` - confere o domínio público com e sem `www`, em HTTP e HTTPS, sem depender do build.
- `npm run verificar:cabecalhos` - confere cabeçalhos de segurança, cache longo em `/_astro/` e ausência de beacons não documentados no HTML.
- `npm run verificar:publicacao` - compara a publicação com o build local. Use a mesma revisão e configuração de Analytics do deploy. O comando faz leituras no domínio público.

O `override` de `css-what` fica restrito ao SVGO por causa dos
[avisos corrigidos na versão 8.1.0](https://github.com/fb55/css-what/releases/tag/v8.1.0).
Ao atualizar o SVGO, testar a remoção desse ajuste e conferir `npm audit`,
o build e as imagens geradas.

## Guia visual

A paleta, as fontes e a largura do conteúdo ficam em `src/styles/global.css`. Cada seção mantém os estilos específicos no próprio componente Astro.

- Use `--paper` para o fundo claro, `--ink` para o texto e o fundo da área de contato e `--blue` para ações. As divisórias da navegação e das perguntas frequentes usam `--rule`.
- DM Sans é a fonte principal. Newsreader em itálico destaca partes dos títulos. O build inclui as duas fontes localmente via Fontsource.
- Alinhe a navegação, o texto da abertura e as demais seções com `--content`. Mantenha a paisagem de `public/observatorio.webp` de ponta a ponta e o texto fora da ilustração no celular.
- Em telas estreitas, a navegação mantém a marca e a troca de idioma. Os links para serviços e contato continuam disponíveis na abertura. As gravuras ficam à esquerda das descrições dos serviços.
- Preserve o foco visível, o link para pular a navegação e a preferência por movimento reduzido.

## Deploy

Push para `main` dispara GitHub Actions (`.github/workflows/deploy.yml`).
O workflow publica `dist/` pelas actions oficiais do GitHub Pages no domínio `knebel.inf.br`.
O plano de SEO e captação está em [docs/aquisicao.md](docs/aquisicao.md).
A integração do [GA4](docs/analytics.md) fica desligada sem `PUBLIC_GA_MEASUREMENT_ID`.
Preserve a navegação sem JavaScript e o consentimento prévio ao carregar a tag.
