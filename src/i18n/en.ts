import type { UI } from './types';

export const en: UI = {
  nav: {
    services: 'Services',
    faq: 'FAQ',
    contact: 'Contact',
    switchTo: 'PT - Switch to Portuguese',
  },
  a11y: {
    skipToContent: 'Skip to content',
  },
  hero: {
    title: 'Technology',
    emphasis: 'built for you',
    description: 'We build software and provide IT consulting and technical support for businesses and individuals across Brazil.',
    ctaPrimary: 'Get in touch',
    ctaSecondary: 'View services',
  },
  services: {
    heading: 'Services',
    items: {
      software: {
        title: 'Custom software',
        description: 'We build websites, apps and systems that fit the way your business works.',
      },
      consulting: {
        title: 'IT consulting',
        description: 'We review your setup and help you choose the right tools.',
      },
      support: {
        title: 'Support and training',
        description: 'We fix technical issues and show your team how to use the software.',
      },
    },
  },
  faq: {
    heading: 'Frequently',
    emphasis: 'asked questions',
    items: [
      {
        question: 'When is custom software worth it?',
        answer: 'If you enter every order twice, connecting your store to your inventory system may be enough. Custom software is worth considering when existing tools leave out an essential part of your work.',
      },
      {
        question: 'Do you work with individuals?',
        answer: 'Yes. We help people at home as well as teams at work. You can ask us to troubleshoot a technical issue or show you how to use a program.',
      },
      {
        question: 'Do I need to be in Ijuí to work with you?',
        answer: 'No. We’re based in Ijuí, Rio Grande do Sul, and work remotely with clients anywhere in Brazil.',
      },
      {
        question: 'What should I include in my first email?',
        answer: 'Tell us what you want to do, which tools you use and where you’re stuck. If you see an error message, include its text and leave out any passwords or personal details.',
      },
    ],
  },
  contact: {
    heading: 'Let’s',
    emphasis: 'talk.',
    description: 'Based in Ijuí, RS, we serve clients remotely throughout Brazil.',
    email: 'contact@knebel.inf.br',
  },
};
