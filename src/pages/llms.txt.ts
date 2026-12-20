import type { APIRoute } from 'astro';
import { translations } from '../i18n';
import { pagePath, services } from '../i18n/routes';

export const GET: APIRoute = ({ site }) => {
  const origin = site!.origin;
  const pt = translations.pt;
  const en = translations.en;

  const lines = [
    '# Knebel & Knebel',
    '',
    '> Knebel & Knebel LTDA (CNPJ 43.442.156/0001-35), sediada em Ijuí, RS, Brasil. Desenvolvimento de software sob medida, consultoria em TI e suporte técnico remoto em português e inglês para clientes no mundo todo.',
    '',
    '## Português (pt-BR)',
    '',
    `- [Página inicial](${origin}${pagePath('home', 'pt')}): ${pt.hero.description}`,
    ...services.map(id => `- [${pt.services.items[id].detail.name}](${origin}${pagePath(id, 'pt')}): ${pt.services.items[id].detail.intro}`),
    `- [${pt.calculator.name}](${origin}${pagePath('calculator', 'pt')}): ${pt.calculator.intro}`,
    `- [${pt.comparator.name}](${origin}${pagePath('comparator', 'pt')}): ${pt.comparator.intro}`,
    '',
    '## English (en)',
    '',
    `- [Home](${origin}${pagePath('home', 'en')}): ${en.hero.description}`,
    ...services.map(id => `- [${en.services.items[id].detail.name}](${origin}${pagePath(id, 'en')}): ${en.services.items[id].detail.intro}`),
    `- [${en.calculator.name}](${origin}${pagePath('calculator', 'en')}): ${en.calculator.intro}`,
    `- [${en.comparator.name}](${origin}${pagePath('comparator', 'en')}): ${en.comparator.intro}`,
    '',
    '## Contact',
    '',
    `- General (PT): ${pt.contact.email}`,
    `- General (EN): ${en.contact.email}`,
    '- Francisco Knebel: francisco@knebel.inf.br (https://franciscoknebel.com)',
    '- Norberto Knebel: norberto@knebel.inf.br (https://norberto.knebel.inf.br)',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
