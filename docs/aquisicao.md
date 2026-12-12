# Como atrair e medir novos contatos

O objetivo é receber mais pedidos que a Knebel & Knebel possa atender. Contamos como
**contato qualificado** uma nova conversa em que a pessoa descreve uma necessidade
compatível com um dos três serviços e aceita discutir o próximo passo. O comercial
conta cada oportunidade uma vez, mesmo que a pessoa envie várias mensagens.

A **métrica principal** é a quantidade mensal de novos contatos qualificados por
serviço. Acompanhar também quantos viram propostas e contratos. O site pode começar
a receber tráfego e pedidos com a coleta do GA4 desligada. Nesse período, usar o
Search Console, quando houver acesso, e os totais do atendimento.

## Ponto de partida

Em 12/12/2026, as duas páginas de idioma estavam no sitemap e respondiam em HTTPS.
Os três serviços dividiam a mesma URL em cada idioma. A raiz descartava a campanha e
a âncora na troca de idioma. O site publicado não carregava a tag do GA4. Não há
linha de base confirmada de buscas, sessões ou contatos neste repositório.

A consulta ao domínio antes da integração encontrou o sitemap anterior, a página
de erro antiga e as oito novas rotas ainda ausentes. O endereço HTTP sem `www`
respondeu 200. A ação pendente na infraestrutura está no passo 2 abaixo. O
`robots.txt` servido pelo proxy permitia acesso de Googlebot e Bingbot aos destinos
testados. Isso não confirma indexação nem acesso à propriedade do Search Console.

### O que pode ser usado antes do lançamento

| Frente | Evidência em 12/12/2026 | Critério para avançar |
| --- | --- | --- |
| Divulgação | O filtro do kit confirmou `/pt/` e `/en/`. Os oito destinos internos responderam 404. | Distribuir somente links do [pacote de destinos publicados](#kit-de-divulgação-em-português-e-inglês). Regenerar o pacote quando o site mudar. |
| Atendimento | A equipe pode contar pedidos recebidos por e-mail sem depender de cookies. | Registrar o mês de entrada e atualizar a mesma oportunidade quando virar proposta ou contrato. |
| Busca | O sitemap público ainda lista duas páginas. O build inclui dez páginas de conteúdo. | Após publicar, validar o sitemap e conferir as páginas no Search Console com acesso à propriedade. |
| HTTPS | As entradas HTTP sem `www` ainda respondem 200. | Aplicar a [regra proposta](https.md) na zona autorizada e obter 12 verificações sem divergência. |
| GA4 | A variável do repositório está ausente. A suíte usa uma tag simulada fora de `dist/`. | Confirmar o fluxo e a configuração de privacidade na conta da empresa antes de fornecer o ID ao workflow. |

## Ordem das entregas

Revisar e integrar na ordem da tabela. A primeira base é `main`. Cada PR seguinte
aponta para a branch imediatamente anterior. A documentação pode ser consultada
antes de integrar o código.

| PR | Entrega | Como conferir |
| --- | --- | --- |
| [#4](https://github.com/hiveinf/knebel.inf.br/pull/4) | SEO técnico | Abrir a raiz com UTM e âncora. Conferir a URL final, as canônicas, os pares de idioma e o sitemap. |
| [#5](https://github.com/hiveinf/knebel.inf.br/pull/5) | Serviços | Encontrar cada oferta na capa, trocar de idioma no mesmo serviço e chegar ao contato mesmo sem JavaScript do site. |
| [#6](https://github.com/hiveinf/knebel.inf.br/pull/6) | GA4 opcional | Publicar com a variável ausente. Testar em separado a recusa, o aceite e a revogação com a tag simulada. |
| [#8](https://github.com/hiveinf/knebel.inf.br/pull/8) | Instruções | Consultar [AGENTS.md](../AGENTS.md) para comandos, critérios de revisão e convenções do projeto. |
| [#9](https://github.com/hiveinf/knebel.inf.br/pull/9) | Imagens responsivas | Em largura de 390 px, verificar uma única requisição da paisagem e o texto acima da imagem. |
| [#10](https://github.com/hiveinf/knebel.inf.br/pull/10) | Calculadora | Conferir o exemplo de 20 horas por mês e 240 por ano. Testar também uma tarefa que leve mais tempo após a mudança. |
| [#11](https://github.com/hiveinf/knebel.inf.br/pull/11) | Webmail | Copiar o endereço e as perguntas do serviço. Se a cópia for bloqueada, conferir a seleção manual. |
| [#12](https://github.com/hiveinf/knebel.inf.br/pull/12) | Compartilhamento | Conferir uma prévia da raiz e das rotas internas. Verificar idioma, imagem, alternativa textual e destino. |
| [#13](https://github.com/hiveinf/knebel.inf.br/pull/13) | Recuperação de acessos | Abrir uma URL inexistente, conferir o status 404 e navegar diretamente a um serviço nos dois idiomas. |
| [#14](https://github.com/hiveinf/knebel.inf.br/pull/14) | Campanhas | Gerar um link, comparar a rota com o destino e conferir a atribuição após o aceite em ambiente de teste. |
| [#15](https://github.com/hiveinf/knebel.inf.br/pull/15) | Verificação do domínio | Comparar o site público com o build da revisão implantada e investigar cada diferença. |
| [#16](https://github.com/hiveinf/knebel.inf.br/pull/16) | Tipos e acessibilidade | Rodar `npm run check` e `npm test`. Testar também por teclado, com leitor de tela e em um celular real. |
| [#17](https://github.com/hiveinf/knebel.inf.br/pull/17) | Lançamento | Conferir responsáveis, definição de contato qualificado, hipóteses de busca e revisões em 30, 60 e 90 dias. |
| [#18](https://github.com/hiveinf/knebel.inf.br/pull/18) | E-mail sem decodificação | Bloquear o script de proteção de e-mail e verificar se os três endereços continuam legíveis nos dois idiomas. |
| [#19](https://github.com/hiveinf/knebel.inf.br/pull/19) | Vencimento da autorização | Simular uma aba suspensa, avançar o relógio e conferir que o próximo clique não gera evento. Sem ID, conferir também os arquivos JavaScript. |
| [#20](https://github.com/hiveinf/knebel.inf.br/pull/20) | Marca | Conferir os três PNGs quadrados e as referências à empresa e ao site no JSON-LD. |
| [#21](https://github.com/hiveinf/knebel.inf.br/pull/21) | HTTPS | Rodar `npm run verificar:https` antes e depois da mudança no proxy. O PR não altera a zona. |
| [#22](https://github.com/hiveinf/knebel.inf.br/pull/22) | Kit de divulgação | Extrair o ZIP, mudar de canal, copiar o texto e conferir a leitura do QR. Verificar as exclusões do modo `--publicados`. |
| [#23](https://github.com/hiveinf/knebel.inf.br/pull/23) | Fontes | Conferir a abertura sem cache. As duas fontes locais devem carregar uma vez cada e somar até 64 KiB. |
| [#24](https://github.com/hiveinf/knebel.inf.br/pull/24) | Arquivos publicados | Simular um módulo ausente, CSS antigo e fontes com tipo incorreto. Confirmar que o verificador identifica as diferenças. |
| [#25](https://github.com/hiveinf/knebel.inf.br/pull/25) | Revisão do plano | Conferir os critérios de lançamento e separar os registros de pedidos, busca e sessões. |

O [#26](https://github.com/hiveinf/knebel.inf.br/pull/26) atualiza Astro, Vite e
Sharp. Ao avaliar essa mudança, usar Node 24 e uma instalação limpa. Conferir `npm audit`,
imagens, sitemap, comportamento da calculadora e os três cenários do Analytics.
Regerar o build de referência para a conferência de publicação, pois os nomes dos
arquivos compilados podem mudar.

Na revisão de acessibilidade seguinte, aumentar a fonte padrão do navegador
de 16 para 32 px em uma tela de 320 px. Testar em português e em inglês.
O seletor de idioma, o endereço de e-mail e a página 404 devem continuar
legíveis sem rolagem horizontal. Com a tag simulada, verificar também se as
duas escolhas de privacidade ficam acessíveis e se é possível revogar a autorização.

Antes de integrar cada sucessor, conferir a base, os commits do diff e o CI.
Se o projeto usar squash, reaplicar os commits exclusivos das camadas seguintes
na nova base e preservar personalizações locais. Cada integração em `main` publica
uma versão independente no Pages. Esperar a publicação antes de divulgar uma rota
nova. Se um destino falhar, suspender a ação ligada a ele e voltar à última revisão
funcional pelo fluxo de PRs. A coleta tem [reversão própria](analytics.md#5-verificar-e-acompanhar).

## O que a pessoa procura

Estas consultas são hipóteses de intenção comercial. Validar os termos e o idioma
com as consultas do Search Console e as conversas recebidas.

| Necessidade | Busca em português | Busca em inglês | Resposta esperada antes do contato |
| --- | --- | --- | --- |
| Evitar trabalho repetido | desenvolvimento de software sob medida <br> `/pt/software-sob-medida/` | custom software development <br> `/en/custom-software/` | Quando integrar ferramentas e quando criar um sistema. Qual tarefa descrever. |
| Dimensionar uma automação | calculadora de tempo poupado com automação <br> `/pt/calculadora-de-automacao/` | automation time savings calculator <br> `/en/automation-time-savings-calculator/` | Quantas horas podem ser liberadas e como testar a hipótese com pedidos reais. |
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
   em `https://knebel.inf.br/sitemap.xml`. Esperar oito URLs após as páginas de serviço
   e dez após a calculadora. Usar a [inspeção de URL](https://support.google.com/webmasters/answer/9012289?hl=pt-BR)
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
imagem e um QR para impressão em PNG e SVG. Os [dez rascunhos](../scripts/divulgacao/textos.mjs)
cobrem a apresentação da empresa, os três serviços e a calculadora. As cópias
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
| A calculadora ajuda na decisão? | Entre as sessões com `calculator_use`, contar as que seguem para o serviço ou para o contato. Comparar com o total de sessões que abriram a calculadora. | Se o uso for baixo, observar se os campos e o exemplo são compreensíveis. Se há uso sem avanço, revisar a orientação sobre como testar a estimativa. |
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
