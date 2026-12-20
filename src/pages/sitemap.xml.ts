import type { APIRoute } from 'astro';
import { languages } from '../i18n';
import { alternates, locales, slugs, type Page } from '../i18n/routes';

export const GET: APIRoute = ({ site }) => {
  const pages = Object.keys(slugs) as Page[];
  const entries = pages.flatMap(page => {
    const urls = alternates(page, site!);
    const links = Object.entries(urls).map(([lang, href]) =>
      `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
    );
    return languages.map(lang => `  <url>
    <loc>${urls[locales[lang]]}</loc>
    ${links.join('\n    ')}
  </url>`);
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
};
