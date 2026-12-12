import type { UI } from './types';

export const pt: UI = {
  nav: {
    services: 'Serviços',
    faq: 'Dúvidas',
    contact: 'Contato',
    switchTo: 'EN - Mudar para inglês',
  },
  a11y: {
    skipToContent: 'Pular para o conteúdo',
  },
  hero: {
    title: 'Tecnologia',
    emphasis: 'sob medida',
    description: 'Desenvolvimento de software, consultoria em TI e suporte técnico. Atendimento remoto no mundo todo, em português e inglês.',
    ctaPrimary: 'Fale conosco',
    ctaSecondary: 'Ver serviços',
  },
  services: {
    heading: 'Serviços',
    home: 'Início',
    breadcrumb: 'Caminho da página',
    related: 'Outros serviços',
    firstEmail: 'O que contar no primeiro e-mail',
    items: {
      software: {
        title: 'Software sob medida',
        description: 'Criamos sites, aplicativos e sistemas para a rotina do seu negócio.',
        detail: {
          name: 'Desenvolvimento de software sob medida',
          heading: 'Software',
          emphasis: 'sob medida',
          intro: 'Criamos sites, aplicativos e integrações para que sua equipe acompanhe pedidos, organize tarefas e evite digitar a mesma informação em vários sistemas.',
          action: 'Conversar sobre um projeto',
          exampleTitle: 'Vale a pena trocar o sistema inteiro?',
          example: [
            'Imagine uma oficina que recebe pedidos pelo site. Uma pessoa copia o endereço, as peças e o prazo de cada pedido para o programa que organiza os reparos. Quando o cliente muda a data, a equipe precisa lembrar de atualizar os dois lugares.',
            'Se o programa já funciona bem na bancada, podemos avaliar uma integração que leve os pedidos do site até ele. Se nenhuma ferramenta mostra quais reparos aguardam peças, um painel feito para a oficina pode resolver essa parte.',
            'Para definir a primeira versão, escolha uma tarefa frequente e uma medida simples, como o tempo entre a entrada do pedido e a abertura da ordem de serviço. Assim você consegue avaliar o resultado antes de ampliar o projeto.',
          ],
          firstEmail: [
            'Qual tarefa mais toma tempo e quem a executa?',
            'Quais programas precisam trocar informações?',
            'Como você saberia que a primeira versão funcionou?',
          ],
        },
      },
      consulting: {
        title: 'Consultoria em TI',
        description: 'Avaliamos sua estrutura e ajudamos a escolher as ferramentas certas.',
        detail: {
          name: 'Consultoria em TI para empresas',
          heading: 'Consultoria',
          emphasis: 'em TI',
          intro: 'Ajudamos sua empresa a comparar ferramentas, avaliar custos de migração e decidir o que manter ou mudar na estrutura de TI.',
          action: 'Discutir uma decisão de TI',
          exampleTitle: 'Como comparar duas ferramentas?',
          example: [
            'Pense em uma distribuidora que controla o estoque em planilhas. Um programa novo custa menos por mês. O outro já conversa com o sistema de vendas. Qual dos dois vai dar menos trabalho na segunda-feira de manhã?',
            'Podemos acompanhar o caminho de um pedido, da venda à baixa no estoque. Nesse percurso, avaliamos o que cada opção automatiza, onde alguém ainda precisa conferir dados e como recuperar o histórico se a empresa mudar de fornecedor.',
            'Para comparar o primeiro ano, some licenças, implantação, migração e horas de treinamento. Inclua também a alternativa de ajustar a ferramenta atual. Um teste com um pedido fictício pode revelar diferenças que a lista de funcionalidades esconde.',
          ],
          firstEmail: [
            'Qual decisão precisa tomar e até quando?',
            'Quais ferramentas a equipe já usa e o que deve continuar funcionando?',
            'Que restrições de orçamento, integração ou treinamento pesam na escolha?',
          ],
        },
      },
      support: {
        title: 'Suporte e treinamento',
        description: 'Resolvemos problemas técnicos e ensinamos sua equipe a usar os programas.',
        detail: {
          name: 'Suporte técnico remoto e treinamento',
          heading: 'Suporte técnico',
          emphasis: 'remoto',
          intro: 'Ajudamos pessoas e equipes a resolver problemas no computador e a aprender a usar seus programas, com atendimento remoto em português ou inglês.',
          action: 'Pedir ajuda',
          exampleTitle: 'O botão de exportar sumiu. E agora?',
          example: [
            'Imagine que, depois de uma atualização, você precisa exportar um relatório e o botão sumiu. Antes de reinstalar o programa, vale descobrir se o comando mudou de menu, se a permissão de acesso mudou ou se a falha também ocorre com outras pessoas.',
            'No suporte, partimos da última vez em que a tarefa funcionou e examinamos o que mudou. Se a dificuldade for de uso, podemos orientar você durante a tarefa e praticar com um exemplo que possa repetir depois.',
            'Quando várias pessoas têm a mesma dúvida, um treinamento com a rotina da equipe ajuda todos a seguir os mesmos passos, da escolha dos filtros à conferência do arquivo exportado.',
          ],
          firstEmail: [
            'Em qual programa e dispositivo você está trabalhando?',
            'O que tentou fazer e o que apareceu na tela?',
            'Você precisa resolver um erro ou aprender uma tarefa? Omita senhas e dados pessoais.',
          ],
        },
      },
    },
  },
  faq: {
    heading: 'Perguntas',
    emphasis: 'frequentes',
    items: [
      {
        showCalculator: true,
        question: 'Quando vale a pena criar um sistema sob medida?',
        paragraphs: [
          'Um bom sinal é quando sua equipe perde horas toda semana com uma tarefa que as ferramentas disponíveis só resolvem em parte.',
          'Imagine uma gráfica que já usa um sistema de pedidos. Se a equipe precisa digitar cada venda de novo no sistema financeiro, conectar os dois pode bastar. Já para calcular quantos cartões cabem em cada folha e quanto papel vai sobrar, a gráfica pode encomendar uma calculadora sob medida e manter o sistema atual.',
          'Se a calculadora poupar 12 minutos por orçamento e a gráfica fizer 100 orçamentos por mês, a equipe ganha 20 horas por mês. Para decidir se vale a pena, compare o valor do tempo que você pouparia e dos erros que evitaria em um ano com o custo de criar e manter a ferramenta nesse período.',
        ],
      },
      {
        question: 'Vocês atendem pessoas físicas?',
        paragraphs: [
          'Sim. Ajudamos tanto quem usa o computador em casa quanto equipes de empresas. Você pode pedir ajuda com um problema técnico ou aprender a usar um programa.',
        ],
      },
      {
        question: 'Vocês atendem clientes de outros países?',
        paragraphs: [
          'Sim. Nossa sede fica em Ijuí, no sul do Brasil. Atendemos remotamente pessoas e empresas de qualquer lugar do mundo, em português ou inglês.',
        ],
      },
      {
        question: 'Como faço o primeiro contato?',
        paragraphs: [
          'Envie um e-mail contando o que você quer fazer, qual ferramenta usa hoje e onde está a dificuldade. Se houver uma mensagem de erro, inclua o texto dela sem enviar senhas ou dados pessoais.',
        ],
      },
    ],
  },
  calculator: {
    count: 'Quantas vezes por mês a equipe faz a tarefa?',
    before: 'Minutos por tarefa hoje',
    after: 'Minutos após a mudança, incluindo revisão',
    calculate: 'Calcular',
    reset: 'Usar exemplo',
    saved: 'Tempo que a equipe pode poupar',
    added: 'Tempo adicional para a equipe',
    same: 'O tempo gasto continua igual',
    month: 'por mês',
    year: 'por ano',
    pending: 'Calcule para atualizar a estimativa.',
    note: 'Começamos com um exemplo. Troque os valores pelos da sua equipe. Os números ficam neste navegador.',
    countError: 'Use um número inteiro de 1 a 9.999.999.',
    minutesError: 'Informe de 0 a 99.999,99 minutos, sem separador de milhar e com até duas casas decimais.',
    name: 'Calculadora de tempo poupado com automação',
    link: 'Calcule quanto tempo sua equipe pode poupar com automação',
    heading: 'Quanto tempo a automação',
    emphasis: 'pode poupar?',
    intro: 'Compare o tempo de uma tarefa antes e depois da automação. Estime quantas horas sua equipe pode poupar por mês e por ano.',
    exampleTitle: 'A conta de uma gráfica',
    example: 'Imagine uma gráfica que prepara 100 orçamentos por mês. Hoje, cada um leva 15 minutos. Se a equipe gastar 3 minutos para conferir cada orçamento automático, poupará 12 minutos por pedido. São 20 horas por mês ou 240 horas por ano, se o volume se mantiver.',
    formula: 'Para fazer a conta à mão, subtraia os minutos que ainda serão necessários dos minutos atuais. Multiplique pela quantidade mensal e divida por 60. Para estimar o ano, multiplique o resultado por 12.',
    nextTitle: 'Como testar essa hipótese?',
    next: 'Cronometre alguns pedidos comuns e um que exija correção. Inclua o tempo de revisão e de retrabalho na nova rotina. Se quiser avaliar uma integração, conte quais programas usa e onde repete a digitação.',
    action: 'Conversar sobre uma tarefa',
  },
  analytics: {
    settings: 'Preferências de cookies',
    title: 'Cookies de análise',
    notice: 'Com sua permissão, usamos o Google Analytics para saber como as pessoas chegam ao site, quais serviços consultam e quando clicam para entrar em contato.',
    more: 'Dados e privacidade',
    data: 'A Knebel & Knebel LTDA compartilha com o Google as páginas visitadas, o idioma, a origem da visita, os cliques, a cópia do endereço de contato e o uso da calculadora. Os números da calculadora ficam no navegador. O Google pode processar dados do dispositivo e a região aproximada. Os cookies _ga e _ga_* identificam visitas por até 90 dias. Não usamos esses dados para anúncios.',
    choice: 'Você pode usar o site sem aceitar. Guardamos sua escolha neste navegador por até 180 dias. Para mudar de ideia ou retirar o consentimento, abra “Preferências de cookies” no rodapé. Para dúvidas sobre seus dados, use o e-mail de contato do site.',
    google: 'Como o Google usa os dados',
    accept: 'Aceitar',
    decline: 'Recusar',
    revoke: 'Revogar consentimento',
    keep: 'Manter ativo',
  },
  notFound: 'Página não encontrada',
  share: {
    home: 'Knebel & Knebel ao lado de um radiotelescópio nas montanhas.',
    calculator: { heading: 'Calculadora', emphasis: 'de automação' },
    art: {
      software: 'Gravura de um computador antigo.',
      consulting: 'Gravura de uma bússola.',
      support: 'Gravura de um fone de ouvido com microfone.',
    },
  },
  copy: {
    email: { label: 'Copiar e-mail', success: 'E-mail copiado.' },
    questions: { label: 'Copiar perguntas', success: 'Perguntas copiadas.' },
    manual: 'A cópia automática não está disponível. Use a opção Copiar do seu dispositivo.',
  },
  contact: {
    heading: 'Vamos',
    emphasis: 'conversar?',
    description: 'Atendemos remotamente em qualquer país, em português ou inglês.',
    email: 'contato@knebel.inf.br',
  },
};
