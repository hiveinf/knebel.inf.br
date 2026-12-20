# Ativar e conferir o Google Analytics 4

**A coleta começa desligada.** Sem a variável `PUBLIC_GA_MEASUREMENT_ID`, o build não inclui a
tag nem a interface de consentimento. O contato por e-mail, as páginas de serviço
e o sitemap funcionam independentemente do GA4. O [plano de aquisição](aquisicao.md)
define como avaliar os resultados.

## 1. Preparar a propriedade antes de ativar

1. Com a conta da empresa, verificar se já existe uma propriedade para o domínio.
   Reutilizar o fluxo correto ou [criar um fluxo da Web](https://support.google.com/analytics/answer/9304153?hl=pt-BR)
   para `https://knebel.inf.br`. Confirmar fuso de São Paulo e moeda de relatório
   com o comercial. Restringir o acesso a quem trabalha com os dados.
2. No fluxo, **desligar a [medição otimizada](https://support.google.com/analytics/answer/9216061?hl=pt-BR)**.
   Em especial, evitar visualizações por mudanças de histórico, pesquisa interna,
   formulários e cliques de saída. A coleta automática pode duplicar eventos ou
   incluir URLs e termos que o código exclui. Conferir se não há uma segunda tag
   instalada por outro meio, inclusive no proxy.
3. Manter desligados Google Signals, personalização de anúncios e coleta de dados
   fornecidos pelo usuário. Ativar o [descarte de e-mails](https://support.google.com/analytics/answer/13544947?hl=pt-BR).
   Rever a [retenção de eventos e usuários](https://support.google.com/analytics/answer/7667196?hl=pt-BR).
   Começar com dois meses e guardar os totais mensais para comparações de longo prazo.
   Validar o aviso, os prazos e o canal de privacidade com a empresa antes de liberar.
4. Em Definições personalizadas, cadastrar [dimensões no escopo do evento](https://support.google.com/analytics/answer/14239696?hl=pt-br)
   para `site_language`, `link_position` e `selected_service`. Usar a dimensão nativa
   Grupo de conteúdo para `content_group`.
5. Marcar [`email_click` como evento principal](https://support.google.com/analytics/answer/13128484?hl=pt-BR).
   Para a pergunta “em que proporção das sessões houve intenção de contato?”, usar a taxa de
   eventos principais da sessão filtrada por esse evento. Se quiser também contar
   no máximo uma intenção por visita, selecionar [uma vez por sessão](https://support.google.com/analytics/answer/13366706?hl=pt-BR).
   Começar com `email_copy`, `calculator_use` e `comparator_use` como eventos auxiliares. Evitar
   atribuir valor monetário ou usar `generate_lead` para essas interações.

## 2. Configurar o build e publicar

- Em Administrador, Fluxos de dados, abrir o fluxo da Web e copiar o
  [ID de medição](https://support.google.com/analytics/answer/12270356?hl=pt-BR).
  A validação local aceita `G-` seguido de dez letras maiúsculas ou algarismos.
  O ID fica público no HTML. Não inserir segredo de API, senha ou ID numérico da propriedade.
- Nas [variáveis do repositório](https://github.com/hiveinf/knebel.inf.br/settings/variables/actions),
  criar uma variável de Actions chamada `PUBLIC_GA_MEASUREMENT_ID` com esse valor.
  Usar uma [variável de repositório](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables),
  pois o job de build vem antes do ambiente de deploy.
- Quando a pilha já estiver em `main`, executar **Run workflow** em
  [Deploy to GitHub Pages](https://github.com/hiveinf/knebel.inf.br/actions/workflows/deploy.yml)
  nessa branch. Alterar a variável sozinha não atualiza os arquivos publicados.
  A integração só inicia na origem HTTPS canônica de produção. Não precisa de GTM.

## 3. Entender os eventos

O site usa [consentimento básico](https://developers.google.com/tag-platform/security/concepts/consent-mode).
A tag externa só é solicitada após aceite. A permissão se restringe a `analytics_storage`.
Os três sinais de anúncios ficam negados. A escolha vale por 180 dias no armazenamento
local, separada por fluxo. Se o navegador bloquear o armazenamento, vale só na página
atual. A configuração limita os cookies analíticos a 90 dias, sem renovar a cada acesso.
A revogação no rodapé e o vencimento da autorização interrompem a coleta. A página
confere o prazo mesmo se ficar aberta, ao voltar ao primeiro plano e antes de
registrar uma interação. Sem autorização válida, o site tenta apagar `_ga` e o
cookie daquele fluxo, inclusive em um novo acesso. Isso não apaga o histórico já
processado pelo Google.

| Evento | Disparo | Parâmetros adicionais |
| --- | --- | --- |
| `page_view` | Uma vez por documento com aceite. A raiz de redirecionamento e o 404 ficam de fora. | Nenhum |
| `service_click` | Clique em um serviço na página inicial ou em outro serviço relacionado | `link_position` com `services` ou `related` e `selected_service` com o destino |
| `calculator_use` | Primeiro cálculo válido por página depois do aceite. O exemplo inicial, a restauração e as alterações de campo ficam de fora. | Nenhum. Os valores e resultados ficam no navegador. |
| `comparator_use` | Primeira comparação válida de custos por página depois do aceite. O exemplo inicial, a restauração e as alterações de campo ficam de fora. | Nenhum. Os valores e resultados ficam no navegador. |
| `contact_cta_click` | Clique na chamada que leva à seção de contato | `link_position` com `navigation`, `hero`, `calculator` ou `comparator` |
| `email_click` | Clique em um dos links de e-mail da seção de contato | `link_position` com `general` ou `partner` |
| `email_copy` | Cópia do endereço geral confirmada pelo navegador. Não inclui falhas, seleção manual nem cópia do roteiro. | `link_position` com `general` |

Todos levam o idioma da página (`pt-BR` ou `en`) e o grupo de conteúdo de origem
(`home`, `software`, `consulting`, `support`, `calculator` ou `comparator`). Os eventos próprios usam identificadores
fixos, sem o destinatário, o assunto ou o texto do link. A localização enviada é a
canônica. A referência contém apenas a origem, sem caminho, consulta ou fragmento.
O GA4 também pode registrar eventos de sistema como início de sessão e engajamento.

## 4. Identificar campanhas externas

Gerar o endereço localmente, na raiz do repositório, com Node 24. A ordem dos
argumentos é idioma, página, origem e mídia. O comando só imprime a URL. Ele
funciona com a coleta desligada e não publica a campanha.

```sh
npm run --silent campanha -- --help
npm run --silent campanha -- pt software linkedin social
npm run --silent campanha -- pt calculator linkedin social
npm run --silent campanha -- en consulting partners referral
npm run --silent campanha -- pt support newsletter email
npm run --silent campanha -- en calculator print qr
```

O segundo comando gera este link.

```text
https://knebel.inf.br/pt/software-sob-medida/?utm_source=linkedin&utm_medium=social&utm_campaign=software
```

| Parâmetro | Valores reconhecidos |
| --- | --- |
| `utm_source` | `linkedin`, `instagram`, `facebook`, `google`, `whatsapp`, `newsletter`, `partners`, `parceiros`, `print` |
| `utm_medium` | `social`, `email`, `referral`, `organic`, `cpc`, `qr` |
| `utm_campaign` | `software`, `consultoria`, `consulting`, `suporte`, `support`, `automacao`, `automation`, `comparador`, `comparator`, `institucional` |

Escolher a página pelo identificador abaixo. O programa usa a rota cadastrada no
site e define a campanha conforme o idioma. A mídia deve representar o canal real.
O [kit de divulgação](aquisicao.md#kit-de-divulgação-em-português-e-inglês) usa
`print` e `qr` para separar as leituras de material impresso dos links digitais.

| Página | Campanha para `pt` | Campanha para `en` |
| --- | --- | --- |
| `home` | `institucional` | `institucional` |
| `software` | `software` | `software` |
| `consulting` | `consultoria` | `consulting` |
| `support` | `suporte` | `support` |
| `calculator` | `automacao` | `automation` |
| `comparator` | `comparador` | `comparator` |

Os valores são convertidos para minúsculas e mapeados para os
[campos de campanha do GA4](https://developers.google.com/analytics/devguides/collection/ga4/reference/config).
Outros valores são ignorados. Para incluir uma campanha, atualizar a lista em
[`campaigns.ts`](../src/lib/campaigns.ts), o teste e esta tabela. Não usar UTMs em links
internos nem incluir [dados pessoais](https://support.google.com/analytics/answer/6366371)
em URLs. Se o visitante trocar de página antes do aceite, a primeira origem pode
se perder. Não guardamos um histórico de navegação anterior à escolha.

## 5. Verificar e acompanhar

- **No repositório**, executar `npm test` após instalar as dependências e o Chromium.
  A suíte gera o site sem ID em `dist/` e duas variantes isoladas em `.astro/`.
  A tag é simulada. Esses testes verificam os comandos gerados pelo site.
- **Em produção**, usar um perfil limpo, sem extensões, com a aba Rede aberta.
  Antes da escolha e após recusar, conferir que não há `gtag/js`, `g/collect` ou
  cookies do GA4. Conferir também a navegação entre idiomas e o contato.
- Abrir o exemplo de campanha, aceitar nas preferências e verificar uma visualização.
  Usar [Tag Assistant](https://tagassistant.google.com/) e o [DebugView](https://support.google.com/analytics/answer/7201382?hl=pt-BR)
  no dispositivo de teste. Verificar os eventos, parâmetros e a chegada em Tempo real.
  Testar o clique no e-mail sem enviar mensagem. Inspecionar as requisições reais
  para descartar duplicatas, endereços de e-mail e parâmetros imprevistos.
- Revogar a permissão no rodapé e repetir em duas abas. Confirmar que os próximos
  cliques não geram eventos. Recarregar e verificar que a tag deixou de carregar.
- Na calculadora, editar um campo, tentar um valor inválido, calcular duas vezes
  com valores válidos e restaurar o exemplo. Esperar um único `calculator_use`
  nessa página. Conferir que os números e o resultado não aparecem nos eventos.
- Na área de contato, copiar o endereço e as perguntas. Esperar `email_copy` só
  ao copiar o endereço com sucesso. Simular a recusa da área de transferência.
  Conferir também o aplicativo de e-mail sem enviar a mensagem.
- No relatório Aquisição de tráfego, comparar origem, mídia e campanha da sessão.
  Em Explorar, cruzar página de destino, idioma e grupo de conteúdo. Criar um
  segmento de sessões com `email_click` **ou** `email_copy` para medir intenção de
  contato. Usar o total de sessões do mesmo recorte como denominador. Manter o
  clique e a cópia também separados para investigar problemas em cada caminho.
  Incluir acessos diretos ao contato, mesmo sem `contact_cta_click` anterior.
- Para avaliar a ferramenta, comparar sessões que abriram a calculadora com as que
  registraram `calculator_use`. Entre estas, observar a sequência até
  `service_click`, `email_click` ou `email_copy`. Tratar a associação como pista
  para novos testes. Quem usa a calculadora pode já ter maior interesse no serviço.

**Para desligar**, remover a variável do repositório e publicar `main` novamente.
Conferir o HTML entregue pelo CDN após a atualização do cache. Arquivos em cache
e abas que já carregaram a tag podem continuar com a versão anterior até recarregar.
