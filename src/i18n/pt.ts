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
    items: {
      software: {
        title: 'Software sob medida',
        description: 'Criamos sites, aplicativos e sistemas para a rotina do seu negócio.',
      },
      consulting: {
        title: 'Consultoria em TI',
        description: 'Avaliamos sua estrutura e ajudamos a escolher as ferramentas certas.',
      },
      support: {
        title: 'Suporte e treinamento',
        description: 'Resolvemos problemas técnicos e ensinamos sua equipe a usar os programas.',
      },
    },
  },
  faq: {
    heading: 'Perguntas',
    emphasis: 'frequentes',
    items: [
      {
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
  contact: {
    heading: 'Vamos',
    emphasis: 'conversar?',
    description: 'Atendemos remotamente em qualquer país, em português ou inglês.',
    email: 'contato@knebel.inf.br',
  },
};
