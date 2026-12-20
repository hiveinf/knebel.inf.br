# Como atrair e medir novos contatos

O objetivo é receber mais pedidos que a Knebel & Knebel possa atender. Contamos como
**contato qualificado** uma nova conversa em que a pessoa descreve uma necessidade
compatível com um dos três serviços e aceita discutir o próximo passo. O comercial
conta cada oportunidade uma vez, mesmo que a pessoa envie várias mensagens.

A **métrica principal** é a quantidade mensal de novos contatos qualificados por
serviço. Acompanhar também quantos viram propostas e contratos. O site pode começar
a receber tráfego e pedidos com a coleta do GA4 desligada. Nesse período, usar o
Search Console, quando houver acesso, e os totais do atendimento.

## Linha de base publicada (20/12/2026)

Em 20/12/2026, a pilha inicial de aquisição (`#4` a `#27`), a revisão visual
(`#28`), o ajuste do seletor de idioma (`#29`) e a correção de inicialização do
GA4 (`#30`) foram integrados em `main` e publicados no GitHub Pages em Astro 7.5.1.

| Frente | Estado confirmado em 20/12/2026 | Conferência |
| --- | --- | --- |
| Rotas e SEO | Páginas bilíngues de capa, serviços, calculadora e 404 no ar, com sitemap, canônicas, alternates, ícones da marca e cartões sociais 1200x630. | `npm run verificar:publicacao` (44/44 sem divergência). |
| HTTPS | Regra 301 ativa no Cloudflare para HTTP (com e sem `www`) preservando caminho e parâmetros UTM. | `npm run verificar:https` (12/12 sem divergência). |
| Cabeçalhos e cache | Regras propostas de HSTS, CSP, cache imutável de `/_astro/` e alinhamento do Cloudflare Web Analytics documentadas em [cloudflare.md](cloudflare.md). | `npm run verificar:cabecalhos`. |
| Search Console | Sitemap `https://knebel.inf.br/sitemap.xml` enviado e URLs em PT e EN submetidas para indexação. | Conferir cobertura e consultas no Search Console. |
| GA4 | Fluxo `G-8KXVV0JP79` ativo sob consentimento prévio, `page_view` único com URL canônica, eventos automáticos e coleta de dados fornecidos pelo usuário desligados, Google Signals bloqueado, descarte de e-mails ativo e `email_click` marcado como evento principal. | Conferir Tempo real e [analytics.md](analytics.md). |
| Atendimento | A equipe pode contar pedidos recebidos por e-mail sem depender de cookies. | Registrar o mês de entrada e atualizar quando virar proposta ou contrato. |

## Histórico da pilha inicial integrada

As camadas `#4` a `#30` foram integradas em `main` na ordem abaixo. Novas
entregas continuam usando `npm run check`, `npm run build` e `npm test` em cada PR.

| PR | Entrega | O que validou |
| --- | --- | --- |
| [#4](https://github.com/hiveinf/knebel.inf.br/pull/4) a [#6](https://github.com/hiveinf/knebel.inf.br/pull/6) | SEO técnico, páginas de serviços e GA4 com consentimento | Canônicas, pares de idioma, sitemap, páginas bilíngues de serviço e tag opcional sob aceite. |
| [#8](https://github.com/hiveinf/knebel.inf.br/pull/8) a [#13](https://github.com/hiveinf/knebel.inf.br/pull/13) | Instruções, imagens responsivas, calculadora, webmail, cartões e 404 | `AGENTS.md`, miniaturas WebP, calculadora de automação, cópia de e-mail/perguntas, cartões 1200x630 e recuperação 404. |
| [#14](https://github.com/hiveinf/knebel.inf.br/pull/14) a [#19](https://github.com/hiveinf/knebel.inf.br/pull/19) | Campanhas, verificação de publicação, axe, plano, fallback do proxy e expiração do GA4 | Vocabulário fechado de UTMs, verificador somente leitura, acessibilidade no CI e e-mail legível sem decodificador. |
| [#20](https://github.com/hiveinf/knebel.inf.br/pull/20) a [#25](https://github.com/hiveinf/knebel.inf.br/pull/25) | Marca na busca, HTTPS, kit de divulgação, fontes da abertura e verificação de assets | PNGs da marca, regra de HTTPS, ZIP bilíngue com QR, fontes abaixo de 64 KiB e conferência de `/_astro/`. |
| [#26](https://github.com/hiveinf/knebel.inf.br/pull/26) a [#30](https://github.com/hiveinf/knebel.inf.br/pull/30) | Astro 7, zoom de texto a 200%, rodapé/ilustração, seletor PT/EN e `page_view` único do GA4 | `npm audit` zerado, zero rolagem horizontal com texto a 200%, alinhamento simétrico do seletor de idioma e `gtag('set')` antes de `gtag('js')`. |

## O que a pessoa procura

Estas consultas são hipóteses de intenção comercial. Validar os termos e o idioma
com as consultas do Search Console e as conversas recebidas.

| Necessidade | Busca em português | Busca em inglês | Resposta esperada antes do contato |
| --- | --- | --- | --- |
| Evitar trabalho repetido | desenvolvimento de software sob medida <br> `/pt/software-sob-medida/` | custom software development <br> `/en/custom-software/` | Quando integrar ferramentas e quando criar um sistema. Qual tarefa descrever. |
| Dimensionar uma automação | calculadora de tempo poupado com automação <br> `/pt/calculadora-de-automacao/` | automation time savings calculator <br> `/en/automation-time-savings-calculator/` | Quantas horas podem ser liberadas e como testar a hipótese com pedidos reais. |
| Escolher ferramentas | consultoria em TI para empresas <br> `/pt/consultoria-em-ti/` | IT consulting for businesses <br> `/en/it-consulting/` | Como comparar alternativas, custos e restrições antes de migrar. |
| Comparar custo de migração | comparador de custo de migração de software <br> `/pt/comparador-de-ferramentas/` | software migration cost calculator <br> `/en/software-migration-cost-calculator/` | Quanto custa o 1º ano entre adaptar o sistema atual e migrar. |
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
   Rodar `npm run verificar:https` para isolar a conferência do domínio. A
   [regra de redirecionamento e o plano de reversão](https.md) cobrem os dois
   nomes do site e preservam o caminho e a consulta. O deploy do site por si só
   não instala a regra.
3. **A equipe de engenharia** deve rodar `npm ci`, `npx playwright install chromium --only-shell` e
   `npm run check` e `npm test` com Node 24. Verificar no domínio publicado a resposta 200 das páginas,
   o 404 de uma URL inexistente, as âncoras, a navegação por teclado e cada destino
   de e-mail. O Cloudflare pode reescrever esses links após o build.
4. **O responsável por SEO** deve conferir [robots.txt](https://knebel.inf.br/robots.txt) e
   [enviar o sitemap](https://support.google.com/webmasters/answer/7451001?hl=pt-BR)
   em `https://knebel.inf.br/sitemap.xml`. Esperar 12 URLs com as capas, os serviços,
   a calculadora de automação e o comparador de ferramentas. Usar a [inspeção de URL](https://support.google.com/webmasters/answer/9012289?hl=pt-BR)
   em uma página inicial, um serviço e a calculadora de cada idioma. Verificar o HTML renderizado,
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
| Marca, ícones ou JSON-LD divergentes | Conferir o nome e o publicador na raiz, os identificadores de site e empresa nas traduções e o acesso de Googlebot-Image a `/marca/`. |
| Scripts, estilos ou fontes divergentes | Verificar se o HTML e os arquivos de `/_astro/` pertencem ao mesmo build. Conferir o tipo de conteúdo, o cache e as transformações do proxy. O verificador compara os arquivos locais sem executar os scripts recebidos. |
| Analytics divergente | Conferir o ID público do build e se há outra tag injetada por fora do site. Em caso de ativação imprevista, retirar a variável, republicar e conferir de novo. |
| Sitemap ou indexação | Conferir o XML, o cabeçalho `X-Robots-Tag` e as regras de Googlebot e Bingbot. O [Cloudflare pode acrescentar regras](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) para outros robôs. Preservar as preferências da empresa. |
| URL inexistente responde 200 | Verificar se o proxy ou a hospedagem está substituindo o 404 por uma página inicial. A resposta deve manter o status 404 e mostrar as opções de navegação. |
| HTTP ou `www` perde a campanha | Conferir a passagem para HTTPS e para o domínio principal. O teste aceita 301 ou 308 e verifica o caminho e a consulta em cada destino. |

Depois, testar em navegador a escolha de idioma, os destinos de e-mail após o
processamento pelo proxy e, se ativado, o consentimento. A conferência por HTTP
não mede a indexação pelo Google nem a entrega de uma mensagem.

### Identidade na busca

A raiz declara o [nome do site](https://developers.google.com/search/docs/appearance/site-names).
As páginas apontam para o mesmo site e a mesma empresa. O build gera um
[favicon](https://developers.google.com/search/docs/appearance/favicon-in-search) de
96 px, um ícone de 180 px para a tela inicial e um
[logotipo da organização](https://developers.google.com/search/docs/appearance/structured-data/organization)
de 512 px a partir de `public/favicon.svg`. Ao atualizar a marca, manter as URLs
estáveis, conferir as versões quadradas em `dist/marca/` e revisar o ICO de
compatibilidade. A exibição no resultado depende do buscador.

## Primeiras ações de divulgação

Nas semanas 2 a 4, o responsável pelo conteúdo pode testar uma ação por serviço.
Usar canais em que a empresa já tenha presença e registrar data, idioma e destino.
Os parâmetros de cada teste seguem o [guia de campanhas](analytics.md#4-identificar-campanhas-externas).

| Público | Conteúdo a testar | Origem, mídia e campanha |
| --- | --- | --- |
| Pessoas que coordenam operações | Publicar no LinkedIn um exemplo de como estimar o custo de redigitar pedidos. Apontar para software sob medida. | `linkedin`, `social`, `software` |
| Equipes que preparam orçamentos | Demonstrar a conta da gráfica e convidar a testar números próprios. Apontar para a calculadora. | `linkedin`, `social`, `automacao` |
| Gestores em fase de compra | Oferecer a parceiros uma comparação de custos de migração para referenciar em conteúdo pertinente. Apontar para consultoria. | `parceiros`, `referral`, `consultoria` |
| Pessoas que pedem ajuda com programas | Em uma newsletter com assinantes, mostrar como descrever um problema sem enviar dados pessoais. Apontar para suporte. | `newsletter`, `email`, `suporte` |

Se um canal não existir, escolher outro já usado pelo público e ajustar a origem.
Acompanhar pedidos por canal antes de ampliar a divulgação. Não atribuir diferenças
entre serviços só ao canal, pois público, assunto e destino também variam.

### Kit de divulgação em português e inglês

O kit leva o texto e o link de cada ação, o cartão JPEG com a descrição da
imagem e um QR para impressão em PNG e SVG. Os [doze rascunhos](../scripts/divulgacao/textos.mjs)
cobrem a apresentação da empresa, os três serviços, a calculadora e o comparador. As cópias
são locais. O comando não envia mensagens nem faz publicações.

| Uso | Comando | Arquivo gerado em `artifacts/divulgacao/` |
| --- | --- | --- |
| Preparar uma ação com os destinos já publicados | `npm run divulgacao -- --publicados` | `publicados.zip` |
| Planejar todas as ações a partir do build local | `npm run divulgacao` | `completo.zip` |

O primeiro comando consulta o domínio em HTTPS, sem parâmetros e sem executar
scripts. Só inclui endereços que respondem 200 com a canônica e o idioma esperados.
Lista fora do pacote cada redirecionamento, erro, idioma incorreto ou destino que
não pôde confirmar. Se nenhum destino for confirmado, interrompe a geração. O
segundo comando inclui páginas que podem ainda não estar no ar. Os dois usam
as imagens e os textos locais e funcionam com o GA4 desligado.

1. Gerar o pacote adequado à ação. Extrair o ZIP e abrir `index.html`. O índice
   funciona offline. Os arquivos ficam separados por idioma e por página.
2. Escolher o canal para ajustar a URL. LinkedIn, WhatsApp, newsletter e parceiros
   têm links próprios. Para divulgação impressa, usar o QR e manter a margem
   branca. Conferir a leitura de uma prova no tamanho final.
3. Adaptar o texto à conversa e usar a descrição da imagem no campo de texto
   alternativo. Sem JavaScript, abrir `divulgacao.txt` na pasta correspondente.
4. Conferir o destino antes de distribuir o material. Regenerar o pacote após
   publicações, mudanças de rota ou correções no domínio. Registrar data, canal,
   idioma e serviço para a revisão mensal.

## Medir o que traz clientes

| Pergunta | Fonte e cálculo | Decisão |
| --- | --- | --- |
| Aparecemos para a necessidade certa? | Search Console, impressões e cliques por consulta e página. Separar buscas pela marca. CTR = cliques / impressões. | Se a URL não aparece, verificar indexação e links. Se aparece com baixo CTR para a mesma posição e dispositivo, testar título e descrição. |
| As ferramentas ajudam na decisão? | Entre as sessões com `calculator_use` ou `comparator_use`, contar as que seguem para o serviço ou para o contato. Comparar com o total de sessões que abriram cada ferramenta. | Se o uso for baixo, observar se os campos e o exemplo são compreensíveis. Se há uso sem avanço, revisar a orientação sobre como testar a estimativa. |
| A visita gera intenção de contato? | Após ativação, dividir as sessões que tiveram `email_click` ou `email_copy` pelas sessões do mesmo grupo de entrada. Contar uma sessão com as duas ações apenas uma vez. Separar canal, idioma e serviço. | Se há sessões e poucos sinais de contato, conferir o endereço, a clareza do exemplo e a chamada para contato no celular. |
| O pedido vira trabalho? | Comercial, novos contatos qualificados, propostas e contratos por serviço. Taxa de fechamento = contratos / oportunidades qualificadas do mesmo período de entrada. | Se há cliques e poucos pedidos, testar o e-mail e perguntar ao cliente como chegou até nós. Se há pedidos incompatíveis, explicitar escopo e público. |

Um clique em `mailto:` pode só abrir o programa de e-mail. Contatos por cópia do
endereço também podem chegar sem um clique. Registrar mensalmente apenas totais
por etapa, serviço e origem declarada no acompanhamento comercial. Manter nomes,
endereços e mensagens fora do Analytics. Não somar cliques do Google e sessões do
GA4. As populações diferem por consentimento, bloqueadores e atribuição.

### Registro mensal de resultados

Usar uma linha por período, serviço, idioma e canal disponíveis. Separar o relatório
de busca, o de sessões consentidas e o do atendimento. Em cada fonte, manter o
mesmo critério de contagem entre períodos. Marcar dados indisponíveis como
“sem dados” e usar zero somente quando houve medição. Se o denominador for zero,
marcar a taxa como indisponível.

| Fonte | Dados a registrar | Como ler |
| --- | --- | --- |
| Search Console | Período, página de entrada, país, dispositivo, grupo de consultas, impressões, cliques, CTR e posição média | Separar buscas pela marca de buscas pelo problema. Comparar dispositivos e países equivalentes. |
| GA4 após aceite | Período, origem e mídia, campanha, página de entrada, idioma, sessões, sessões com uso da calculadora, sessões com contato por clique ou cópia | O grupo de conteúdo indica a página onde ocorreu o evento. Escolher a página de entrada para avaliar qual conteúdo trouxe a visita. |
| Atendimento | Mês da primeira conversa, serviço, idioma, canal declarado, pedidos novos, qualificados, propostas e contratos | Usar “desconhecido” quando a origem não foi informada. Atualizar o mês de entrada quando uma proposta antiga avançar. |
| Histórico de testes | Data, responsável, mudança, URL, público, hipótese, indicador escolhido, resultado e próxima decisão | Registrar quando o ID foi configurado, quando o proxy mudou e quando uma campanha começou ou terminou. |

Para fechar o mês, usar o primeiro dia como chave. Separar as contagens em
`Atendimento`, `Busca` e `Analytics`. Registrar decisões em `Ações`. No
`Resumo`, conferir as linhas excluídas antes de comparar serviços. Reunir
duplicatas do mesmo mês e recorte em uma linha, corrigir contagens incoerentes
e manter as lacunas identificadas. Usar a razão entre os totais do período
para calcular as taxas. A média simples das taxas das páginas dá o mesmo
peso a páginas com volumes diferentes.

Guardar a planilha de trabalho em local privado. Manter arquivos de atendimento,
exportações de ferramentas e resultados comerciais fora do Git e de `dist/`.

No fim de cada revisão, escolher uma ação com responsável e data. Se as buscas
corretas já trazem visitas e os pedidos não avançam, entrevistar a equipe que
responde aos e-mails antes de produzir mais páginas. Se o problema recorrente é
uma dúvida de escopo, atualizar primeiro o exemplo e o roteiro do serviço afetado.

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
