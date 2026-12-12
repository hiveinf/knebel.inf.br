# Knebel & Knebel - CLAUDE.md

## Projeto

Site institucional estático da Knebel & Knebel LTDA (CNPJ 43.442.156/0001-35).
Astro v6, output estático, zero JS no cliente, hospedado no GitHub Pages (knebel.inf.br).
Commits sem prefixo Jira.

## Comandos

- `npm run dev` - servidor local em http://localhost:4321
- `npm run build` - gera dist/ (verificação obrigatória antes de commitar)
- `npm run preview` - preview do build estático

## Guia visual

A paleta, as fontes e a largura do conteúdo ficam em `src/styles/global.css`. Cada seção mantém os estilos específicos no próprio componente Astro.

- Use `--paper` para o fundo claro, `--ink` para o texto e o fundo da área de contato, `--blue` para ações e `--sun` para pequenos detalhes. As linhas da lista de serviços usam `--rule`.
- DM Sans é a fonte principal. Newsreader em itálico destaca partes dos títulos e a numeração dos serviços. O build inclui as duas fontes localmente via Fontsource.
- Alinhe a navegação, o texto da abertura e as demais seções com `--content`. Mantenha a paisagem de `public/observatorio.webp` de ponta a ponta e o texto fora da ilustração no celular.
- Em telas estreitas, a navegação mantém a marca e a troca de idioma. Os links para serviços e contato continuam disponíveis na abertura. A descrição de cada serviço fica abaixo do título.
- Preserve o foco visível, o link para pular a navegação e a preferência por movimento reduzido.

## Deploy

Push para `main` dispara GitHub Actions (`.github/workflows/deploy.yml`).
`peaceiris/actions-gh-pages@v4` publica `dist/` no branch `gh-pages`.
GitHub Pages configurado para servir `gh-pages` com domínio customizado `knebel.inf.br`.
