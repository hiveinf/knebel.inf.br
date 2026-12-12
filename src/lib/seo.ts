import { socialImage } from './share';
import { translations, type Lang } from '../i18n';
import { alternates, isService, locales, pagePath, type Page } from '../i18n/routes';

const DEFAULT_TITLES: Record<Lang, string> = {
  pt: 'Knebel & Knebel | Consultoria em TI e Desenvolvimento de Software',
  en: 'Knebel & Knebel | IT Consulting and Software Development',
};

export function pageMetadata(page: Page, lang: Lang, base: URL) {
  const t = translations[lang];
  const service = isService(page) ? t.services.items[page] : undefined;
  const detail = page === 'calculator' ? t.calculator : service?.detail;
  const title = detail ? `${detail.name} | Knebel & Knebel` : DEFAULT_TITLES[lang];
  const description = detail?.intro ?? t.hero.description;
  const image = socialImage(page, lang, base);
  const site = base.origin;
  const urls = alternates(page, base);
  const canonicalURL = urls[locales[lang]];

  const organization = {
    '@type': 'Organization',
    '@id': `${site}/#organization`,
    name: 'Knebel & Knebel',
    legalName: 'Knebel & Knebel LTDA',
    url: `${site}/`,
    logo: `${site}/favicon.svg`,
    image: `${site}/og-image.jpg`,
    description: t.hero.description,
    taxID: '43.442.156/0001-35',
    foundingDate: '2021-09-08',
    email: t.contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rua Sete de Setembro, 244',
      addressLocality: 'Ijuí',
      addressRegion: 'RS',
      postalCode: '98700-000',
      addressCountry: 'BR',
    },
    areaServed: 'Worldwide',
    knowsLanguage: ['pt-BR', 'en'],
  };

  const provider = { '@id': organization['@id'] };
  const webPage = {
    '@type': 'WebPage',
    '@id': canonicalURL,
    url: canonicalURL,
    name: title,
    description,
    inLanguage: locales[lang],
    publisher: provider,
    image: image.url,
    mainEntity: service ? { '@id': `${canonicalURL}#service` } : page === 'home' ? provider : undefined,
  };

  const graph: object[] = [organization, webPage];
  if (service) {
    graph.push({
      '@type': 'Service',
      '@id': `${canonicalURL}#service`,
      name: service.detail.name,
      url: canonicalURL,
      description,
      provider,
      areaServed: organization.areaServed,
    });
  }
  if (detail) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.services.home, item: new URL(pagePath('home', lang), base).href },
        { '@type': 'ListItem', position: 2, name: service?.title ?? detail.name, item: canonicalURL },
      ],
    });
  }

  const structuredData = { '@context': 'https://schema.org', '@graph': graph };
  return { title, description, canonicalURL, urls, structuredData, image, subject: detail?.name };
}
