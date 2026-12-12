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
    description: 'Desenvolvemos software, prestamos consultoria em TI e oferecemos suporte técnico para empresas e pessoas em todo o Brasil.',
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
        answer: 'Se você precisa digitar cada pedido duas vezes, integrar a loja ao sistema de estoque pode bastar. Vale considerar um sistema próprio quando as ferramentas prontas deixam de fora uma etapa essencial do seu trabalho.',
      },
      {
        question: 'Vocês atendem pessoas físicas?',
        answer: 'Sim. Ajudamos tanto quem usa o computador em casa quanto equipes de empresas. Você pode pedir ajuda com um problema técnico ou aprender a usar um programa.',
      },
      {
        question: 'Preciso estar em Ijuí para ser atendido?',
        answer: 'Não. Nossa sede fica em Ijuí, no Rio Grande do Sul, e atendemos remotamente em todo o Brasil.',
      },
      {
        question: 'Como faço o primeiro contato?',
        answer: 'Envie um e-mail contando o que você quer fazer, qual ferramenta usa hoje e onde está a dificuldade. Se houver uma mensagem de erro, inclua o texto dela sem enviar senhas ou dados pessoais.',
      },
    ],
  },
  contact: {
    heading: 'Vamos',
    emphasis: 'conversar?',
    description: 'De Ijuí, RS, atendemos todo o Brasil de forma remota.',
    email: 'contato@knebel.inf.br',
  },
};
