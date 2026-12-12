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
    home: 'Home',
    breadcrumb: 'Breadcrumb',
    related: 'Other services',
    firstEmail: 'What to include in your first email',
    items: {
      software: {
        title: 'Custom software',
        description: 'We build websites, apps and systems that fit the way your business works.',
        detail: {
          name: 'Custom software development',
          heading: 'Custom',
          emphasis: 'software',
          intro: 'We build websites, apps and integrations that help your team track orders, organize tasks and avoid entering the same information in multiple systems.',
          action: 'Discuss a project',
          exampleTitle: 'Do you need to replace the whole system?',
          example: [
            'Imagine a repair shop that takes orders online. Someone copies the address, parts and due date from each order into the software that tracks repairs. If a customer reschedules, the team has to remember to change the date in both places.',
            'If the existing software works well on the shop floor, we can look at connecting it to the website so orders go straight through. If nobody can see which repairs are waiting for parts, a custom dashboard might fill that gap.',
            'For the first version, choose one frequent task and a simple way to measure it, such as the time it takes to turn an online order into a work order. That gives you a way to judge the result before expanding the project.',
          ],
          firstEmail: [
            'Which task takes the most time, and who does it?',
            'Which tools need to exchange information?',
            'How would you know if the first version worked?',
          ],
        },
      },
      consulting: {
        title: 'IT consulting',
        description: 'We review your setup and help you choose the right tools.',
        detail: {
          name: 'IT consulting for businesses',
          heading: 'IT',
          emphasis: 'consulting',
          intro: 'We help you compare software, estimate migration costs and decide which parts of your IT setup to keep or change.',
          action: 'Talk through an IT decision',
          exampleTitle: 'How do you compare two tools?',
          example: [
            'Consider a distributor tracking stock in spreadsheets. One inventory tool has a lower monthly fee. The other already works with the sales system. Which one will make Monday morning easier for the team?',
            'We can follow a single order from the sale to the stock update. Along the way, we check what each tool automates, where someone still has to verify the figures and how to get the records back if you switch vendors.',
            'To compare first-year costs, add up licenses, setup, data migration and training time. Include the cost of adapting your current tools as well. Trying a sample order can reveal differences that a feature list misses.',
          ],
          firstEmail: [
            'What decision do you need to make, and by when?',
            'What tools do you use today, and what must keep working?',
            'Which budget, integration or training constraints matter most?',
          ],
        },
      },
      support: {
        title: 'Support and training',
        description: 'We fix technical issues and show your team how to use the software.',
        detail: {
          name: 'Remote IT support and training',
          heading: 'Remote',
          emphasis: 'IT support',
          intro: 'We help individuals and teams troubleshoot computer problems and learn to use their software, with remote support in English or Portuguese.',
          action: 'Ask for help',
          exampleTitle: 'The export button is gone. What now?',
          example: [
            'Imagine you need to export a report after a software update and the button has disappeared. Before reinstalling the program, it helps to check whether the command moved, your permissions changed or others have the same problem.',
            'We start with the last time the task worked and look at what changed. If you need help using a feature, we can walk you through the task and practice with an example you can repeat on your own.',
            'When several people have the same question, a training session built around an everyday task can help the whole team follow the same steps, from selecting filters to checking the exported file.',
          ],
          firstEmail: [
            'What software and device are you using?',
            'What did you try to do, and what appeared on screen?',
            'Do you need to fix an error or learn a task? Leave out passwords and personal details.',
          ],
        },
      },
    },
  },
  faq: {
    heading: 'Frequently',
    emphasis: 'asked questions',
    items: [
      {
        showCalculator: true,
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
  calculator: {
    count: 'How many times a month does your team do this task?',
    before: 'Minutes per task today',
    after: 'Minutes after the change, including review',
    calculate: 'Calculate',
    reset: 'Use example',
    saved: 'Time your team could save',
    added: 'Extra time your team would need',
    same: 'The time needed stays the same',
    month: 'per month',
    year: 'per year',
    pending: 'Calculate to update the estimate.',
    note: 'We started with an example. Try your own numbers. They stay in this browser.',
    countError: 'Enter a whole number from 1 to 9,999,999.',
    minutesError: 'Enter 0 to 99,999.99 minutes with up to two decimal places and no thousands separator.',
    name: 'Automation time savings calculator',
    link: 'Calculate how much time your team could save with automation',
    heading: 'How much time could',
    emphasis: 'automation save?',
    intro: 'Compare the time it takes to complete a task before and after automation. Estimate how many hours your team could save each month and year.',
    exampleTitle: 'How a print shop could use this',
    example: 'Suppose a print shop prepares 100 quotes a month. Each one takes 15 minutes. If staff need 3 minutes to check each automated quote, they save 12 minutes per quote. That adds up to 20 hours a month or 240 hours a year at the same volume.',
    formula: 'To work it out by hand, subtract the minutes still needed from the time each task takes today. Multiply by the monthly task count and divide by 60. Multiply the result by 12 to estimate a full year.',
    nextTitle: 'How can you test that estimate?',
    next: 'Time a few typical orders and one that needs correcting. Allow for review and rework in the new process. To explore an integration, tell us which programs you use and where you have to enter the same information twice.',
    action: 'Talk to us about a task',
  },
  analytics: {
    settings: 'Cookie settings',
    title: 'Analytics cookies',
    notice: 'With your permission, we use Google Analytics to see how people find this site, which services they view and when they click to get in touch.',
    more: 'Data and privacy',
    data: 'Knebel & Knebel LTDA shares the pages you visit, site language, traffic source, clicks, copies of our contact address and calculator use with Google. Calculator values stay in your browser. Google may process device information and approximate location. The _ga and _ga_* cookies identify visits for up to 90 days. We do not use this data for advertising.',
    choice: 'You can use this site without accepting. We remember your choice in this browser for up to 180 days. To change it or withdraw consent, open “Cookie settings” in the footer. If you have questions about your data, use the contact email on this site.',
    google: 'How Google uses data',
    accept: 'Accept',
    decline: 'Decline',
    revoke: 'Withdraw consent',
    keep: 'Keep enabled',
  },
  notFound: 'Page not found',
  share: {
    home: 'Knebel & Knebel beside a radio telescope in the mountains.',
    calculator: { heading: 'Time savings', emphasis: 'calculator' },
    art: {
      software: 'An engraving of a vintage computer.',
      consulting: 'An engraving of a compass.',
      support: 'An engraving of a headset with a microphone.',
    },
  },
  copy: {
    email: { label: 'Copy email address', success: 'Email address copied.' },
    questions: { label: 'Copy questions', success: 'Questions copied.' },
    manual: 'Automatic copying is unavailable. Use the Copy action on your device.',
  },
  contact: {
    heading: 'Let’s',
    emphasis: 'talk.',
    description: 'Remote service worldwide in Portuguese and English.',
    email: 'contact@knebel.inf.br',
  },
};
