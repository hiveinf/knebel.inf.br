# Como atrair e medir novos contatos

O objetivo é receber mais pedidos que a Knebel & Knebel possa atender. Contamos como
**contato qualificado** uma nova conversa em que a pessoa descreve uma necessidade
compatível com um dos três serviços e aceita discutir o próximo passo. O comercial
conta cada oportunidade uma vez, mesmo que a pessoa envie várias mensagens.

## Ponto de partida

Em 12/12/2026, as duas páginas de idioma estavam no sitemap e respondiam em HTTPS.
Os três serviços dividiam a mesma URL em cada idioma. A raiz descartava a campanha e
a âncora na troca de idioma. O site publicado não carregava a tag do GA4. Não há
linha de base confirmada de buscas, sessões ou contatos neste repositório.

## Ordem das entregas

| PR | Decisão e dependência | Como conferir |
| --- | --- | --- |
| 1. SEO técnico | Manter as duas páginas iniciais e o idioma automático só na raiz. Preservar a campanha e gerar o sitemap com as rotas do site. | Abrir a raiz com UTM e âncora. Conferir a URL final, o HTML estático, os pares de idioma e o XML. |
| 2. Páginas de serviço | Usar as rotas do PR 1 para oferecer uma resposta específica em cada idioma. | Chegar da página inicial a cada serviço, trocar de idioma no mesmo serviço e encontrar o e-mail sem depender de JavaScript do site. |
| 3. GA4 | Usar os identificadores de página do PR 2. Publicar com a coleta desligada até configurar o ID. Depois, pedir permissão para medir. | Testar sem ID, com recusa, com aceite e com revogação. Conferir a carga única da tag e a ausência de dados pessoais nos eventos próprios. |

Revisar e integrar de baixo para cima, começando pelo PR 1. Antes de integrar cada
sucessor, confirmar que a base mudou para `main` e que o diff contém só sua parte.
Se o projeto usar squash, reaplicar somente os commits exclusivos do sucessor sobre
a nova base. Cada integração em `main` publica uma versão independente no Pages.

## O que a pessoa procura

Estas consultas são hipóteses de intenção comercial. Validar os termos e o idioma
com as consultas do Search Console e as conversas recebidas.

| Necessidade | Busca em português | Busca em inglês | Resposta esperada antes do contato |
| --- | --- | --- | --- |
| Evitar trabalho repetido | desenvolvimento de software sob medida <br> `/pt/software-sob-medida/` | custom software development <br> `/en/custom-software/` | Quando integrar ferramentas e quando criar um sistema. Qual tarefa descrever. |
| Escolher ferramentas | consultoria em TI para empresas <br> `/pt/consultoria-em-ti/` | IT consulting for businesses <br> `/en/it-consulting/` | Como comparar alternativas, custos e restrições antes de migrar. |
| Resolver uma dificuldade | suporte técnico remoto e treinamento <br> `/pt/suporte-tecnico-remoto/` | remote IT support and training <br> `/en/remote-it-support/` | Como distinguir uma falha de uma dúvida de uso e pedir ajuda com segurança. |

Usar a página inicial para apresentar a empresa, a sede em Ijuí e o atendimento
remoto em português e inglês. Levar cada campanha à página do serviço no idioma
do público. Evitar páginas repetidas por cidade, promessas de prazo, avaliações
ou resultados sem evidência. Usar exemplos identificados como hipotéticos.

## Antes e depois de publicar

1. **O responsável pelo domínio** deve verificar a [propriedade de domínio no Search Console](https://support.google.com/webmasters/answer/9008080?hl=pt-BR).
   Há um TXT de verificação do Google no DNS. Confirmar o acesso à propriedade correta
   antes de alterar registros. Exportar, se disponíveis, os 28 dias anteriores de
   consultas, páginas, países e dispositivos. Registrar a data de cada publicação.
2. **A equipe de infraestrutura** deve conferir a entrada em HTTP. Em 12/12, `http://knebel.inf.br/pt/` respondeu 200.
   Configurar um redirecionamento permanente para HTTPS preservando caminho e consulta.
   Conferir [Enforce HTTPS no Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
   e, se o proxy encerrar a conexão, a [regra no Cloudflare](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/).
   Limitar a mudança aos hosts do site se houver outros serviços na zona. Testar
   HTTP e HTTPS, com e sem `www`, até chegar a uma única URL HTTPS sem loop.
3. **A equipe de engenharia** deve rodar `npm ci`, `npx playwright install chromium --only-shell` e
   `npm test` com Node 24. Verificar no domínio publicado a resposta 200 das páginas,
   o 404 de uma URL inexistente, as âncoras, a navegação por teclado e cada destino
   de e-mail. O Cloudflare pode reescrever esses links após o build.
4. **O responsável por SEO** deve conferir [robots.txt](https://knebel.inf.br/robots.txt) e
   [enviar o sitemap](https://support.google.com/webmasters/answer/7451001?hl=pt-BR)
   em `https://knebel.inf.br/sitemap.xml`. Esperar oito URLs após as páginas de serviço
   e dez após a calculadora. Usar a
   [inspeção de URL](https://support.google.com/webmasters/answer/9012289?hl=pt-BR)
   em uma página inicial e um serviço de cada idioma. Verificar o HTML renderizado,
   a canônica selecionada e a possibilidade de indexação. Comparar as
   [versões de idioma](https://developers.google.com/search/docs/specialty/international/localized-versions)
   e conferir marcação no [validador Schema.org](https://validator.schema.org/) e
   no [teste de pesquisa aprimorada](https://search.google.com/test/rich-results).
5. **O responsável pelo Analytics** deve seguir o [guia do GA4](analytics.md).
   Antes de ativar, validar a finalidade, o texto de privacidade e as configurações
   de dados da propriedade. Só liberar após testar
   aceite e recusa. [Vincular o Search Console ao fluxo da Web](https://support.google.com/analytics/answer/10737381?hl=pt-BR)
   do mesmo site. O SEO e o contato por e-mail funcionam com o GA4 desligado.

### Conferência do domínio após cada publicação

A partir da entrega do verificador, usar a revisão efetivamente publicada. Rodar
`npm run build` com a mesma variável pública de Analytics usada no deploy e depois
`npm run verificar:publicacao`. Na configuração inicial, deixar o ID ausente.
O comando `npm test` sempre recria `dist/` sem ID. Se o fluxo for ativado, gerar o
build esperado novamente antes de comparar.

O verificador faz apenas requisições de leitura. Não executa JavaScript, não envia
eventos e não segue redirecionamentos para outros domínios. Ele retorna um código de
erro se encontrar divergências. Os testes de PR usam respostas simuladas para não
depender da publicação anterior.

| Sinal | Como investigar |
| --- | --- |
| HTTP 404 em uma rota prevista ou cartão social | Conferir a revisão publicada pelo Pages, o caminho, as letras maiúsculas e o cache do proxy. |
| Título, idioma, canonical ou cartão divergente | Comparar o HTML entregue com o arquivo de `dist/`. Conferir cache e transformações do proxy. |
| Analytics divergente | Conferir o ID público do build e se há outra tag injetada por fora do site. Em caso de ativação imprevista, retirar a variável, republicar e conferir de novo. |
| Sitemap ou indexação | Conferir o XML, o cabeçalho `X-Robots-Tag` e as regras de Googlebot e Bingbot. O [Cloudflare pode acrescentar regras](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) para outros robôs. Preservar as preferências da empresa. |
| URL inexistente responde 200 | Verificar se o proxy ou a hospedagem está substituindo o 404 por uma página inicial. A resposta deve manter o status 404 e mostrar as opções de navegação. |
| HTTP ou `www` perde a campanha | Conferir a passagem para HTTPS e para o domínio principal. O teste aceita 301 ou 308 e verifica o caminho e a consulta em cada destino. |

Depois, testar em navegador a escolha de idioma, os destinos de e-mail após o
processamento pelo proxy e, se ativado, o consentimento. A conferência por HTTP
não mede a indexação pelo Google nem a entrega de uma mensagem.

## Primeiras ações de divulgação

Nas semanas 2 a 4, o responsável pelo conteúdo pode testar uma ação por serviço.
Usar canais em que a empresa já tenha presença e registrar data, idioma e destino.
Os parâmetros de cada teste seguem o [guia de campanhas](analytics.md#4-identificar-campanhas-externas).

| Público | Conteúdo a testar | Origem, mídia e campanha |
| --- | --- | --- |
| Pessoas que coordenam operações | Publicar no LinkedIn um exemplo de como estimar o custo de redigitar pedidos. Apontar para software sob medida. | `linkedin`, `social`, `software` |
| Gestores em fase de compra | Oferecer a parceiros uma comparação de custos de migração para referenciar em conteúdo pertinente. Apontar para consultoria. | `parceiros`, `referral`, `consultoria` |
| Pessoas que pedem ajuda com programas | Em uma newsletter com assinantes, mostrar como descrever um problema sem enviar dados pessoais. Apontar para suporte. | `newsletter`, `email`, `suporte` |

Se um canal não existir, escolher outro já usado pelo público e ajustar a origem.
Acompanhar pedidos por canal antes de ampliar a divulgação. Não atribuir diferenças
entre serviços só ao canal, pois público, assunto e destino também variam.

## Medir o que traz clientes

| Pergunta | Fonte e cálculo | Decisão |
| --- | --- | --- |
| Aparecemos para a necessidade certa? | Search Console, impressões e cliques por consulta e página. Separar buscas pela marca. CTR = cliques / impressões. | Se a URL não aparece, verificar indexação e links. Se aparece com baixo CTR para a mesma posição e dispositivo, testar título e descrição. |
| A visita gera intenção de contato? | GA4 após ativação, sessões com clique no e-mail / sessões da página de entrada. Separar canal, idioma e serviço. | Se há sessões e poucos cliques, conferir o link, a clareza do exemplo e a chamada para contato no celular. |
| O pedido vira trabalho? | Comercial, novos contatos qualificados, propostas e contratos por serviço. Taxa de fechamento = contratos / oportunidades qualificadas do mesmo período de entrada. | Se há cliques e poucos pedidos, testar o e-mail e perguntar ao cliente como chegou até nós. Se há pedidos incompatíveis, explicitar escopo e público. |

Um clique em `mailto:` pode só abrir o programa de e-mail. Contatos por cópia do
endereço também podem chegar sem um clique. Registrar mensalmente apenas totais
por etapa, serviço e origem declarada no acompanhamento comercial. Manter nomes,
endereços e mensagens fora do Analytics. Não somar cliques do Google e sessões do
GA4. As populações diferem por consentimento, bloqueadores e atribuição.

## Rotina de 90 dias

- **Na primeira semana**, revisar cobertura, erros de rastreamento e entrega dos e-mails.
  Comparar o desempenho móvel antes e depois da ativação. Para os
  [Core Web Vitals](https://web.dev/articles/vitals), buscar LCP até 2,5 s,
  INP até 200 ms e CLS até 0,1 no percentil 75. Sem dados de campo suficientes,
  registrar medições de laboratório separadamente.
- **No dia 30**, comparar 28 dias completos com o período anterior disponível.
  Se faltar histórico, usar a primeira janela como referência. Definir com o
  comercial uma meta mensal de contatos qualificados compatível com a capacidade
  de atendimento. Em amostras pequenas, mostrar as contagens e ampliar a janela.
- **No dia 60**, priorizar a página com oportunidade comprovada. Mudar uma coisa por
  vez, registrar hipótese e data. Transformar uma pergunta recorrente em exemplo
  prático e apontar para o serviço pertinente. Solicitar autorização antes de
  publicar um caso real ou buscar um link de referência de um cliente.
- **No dia 90**, comparar consultas, contatos qualificados e contratos por serviço
  com a referência. Manter ou reverter o teste conforme a qualidade dos pedidos.
  Repetir mensalmente. Não interpretar uma oscilação de posição como venda.
