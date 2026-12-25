import type { APIRoute } from 'astro';
import { translations, type Lang } from '../i18n';
import { pageInfo, pagePath, pages } from '../i18n/routes';

export const GET: APIRoute = ({ site }) => {
  const origin = site!.origin;
  function links(lang: Lang, home: string) {
    return pages.map(page => {
      const { name, description } = pageInfo(page, translations[lang]);
      return `- [${name ?? home}](${origin}${pagePath(page, lang)}): ${description}`;
    });
  }

  const lines = [
    '# Knebel & Knebel',
    '',
    '> Knebel & Knebel LTDA (CNPJ 43.442.156/0001-35), sediada em Ijuí, RS, Brasil. Desenvolvimento de software sob medida, consultoria em TI e suporte técnico remoto em português e inglês para clientes no mundo todo.',
    '',
    '## Português (pt-BR)',
    '',
    ...links('pt', 'Página inicial'),
    '',
    '## English (en)',
    '',
    ...links('en', 'Home'),
    '',
    '## Contact',
    '',
    `- General (PT): ${translations.pt.contact.email}`,
    `- General (EN): ${translations.en.contact.email}`,
    '- Francisco Knebel: francisco@knebel.inf.br (https://franciscoknebel.com)',
    '- Norberto Knebel: norberto@knebel.inf.br (https://norberto.knebel.inf.br)',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
