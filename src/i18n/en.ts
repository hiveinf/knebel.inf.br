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
    description: 'Software development, IT consulting and technical support. We work remotely with clients worldwide in Portuguese and English.',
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
        paragraphs: [
          'One sign is that your team spends hours every week on a task that existing tools only partly address.',
          'Imagine a print shop that already uses an order management system. If staff enter each sale again in their accounting software, connecting the two systems may be enough. To work out how many business cards fit on a sheet and how much paper will be left over, the shop could commission a custom calculator and keep its existing software.',
          'If the shop prepares 100 quotes a month and saves 12 minutes on each one, that frees up 20 hours a month. For your own business, estimate how much time you’d save and how many errors you’d prevent in a year. Compare those savings with the cost of building and maintaining the tool over the same period.',
        ],
      },
      {
        question: 'Do you work with individuals?',
        paragraphs: [
          'Yes. We help people at home as well as teams at work. You can ask us to troubleshoot a technical issue or show you how to use a program.',
        ],
      },
      {
        question: 'Do you work with clients outside Brazil?',
        paragraphs: [
          'Yes. We’re based in Ijuí, southern Brazil, and work remotely with individuals and businesses anywhere in the world. You can speak with us in Portuguese or English throughout the project.',
        ],
      },
      {
        question: 'What should I include in my first email?',
        paragraphs: [
          'Tell us what you want to do, which tools you use and where you’re stuck. If you see an error message, include its text and leave out any passwords or personal details.',
        ],
      },
    ],
  },
  contact: {
    heading: 'Let’s',
    emphasis: 'talk.',
    description: 'Remote service worldwide in Portuguese and English.',
    email: 'contact@knebel.inf.br',
  },
};
