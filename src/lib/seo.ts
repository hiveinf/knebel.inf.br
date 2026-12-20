import { socialImage } from './share';
import { translations, type Lang } from '../i18n';
import { alternates, isService, locales, pagePath, services, type Page } from '../i18n/routes';

const DEFAULT_TITLES: Record<Lang, string> = {
  pt: 'Knebel & Knebel | Consultoria em TI e Desenvolvimento de Software',
  en: 'Knebel & Knebel | IT Consulting and Software Development',
};

export function pageMetadata(page: Page, lang: Lang, base: URL) {
  const t = translations[lang];
  const service = isService(page) ? t.services.items[page] : undefined;
  const detail = page === 'calculator'
    ? t.calculator
    : page === 'comparator'
      ? t.comparator
      : service?.detail;
  const title = detail ? `${detail.name} | Knebel & Knebel` : DEFAULT_TITLES[lang];
  const description = detail?.intro ?? t.hero.description;
  const image = socialImage(page, lang, base);
  const site = base.origin;
  const urls = alternates(page, base);
  const canonicalURL = urls[locales[lang]];

  const brand = {
    '@type': 'Organization',
    '@id': `${site}/#organization`,
    name: 'Knebel & Knebel',
    legalName: 'Knebel & Knebel LTDA',
    url: `${site}/`,
    logo: `${site}/marca/512.png`,
  };
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site}/#website`,
    name: brand.name,
    url: brand.url,
    inLanguage: Object.values(locales),
    publisher: brand,
  };
  const organization = {
    ...brand,
    image: `${site}/og-image.jpg`,
    description: t.hero.description,
    taxID: '43.442.156/0001-35',
    foundingDate: '2021-09-08',
    email: t.contact.email,
    founder: [
      { '@type': 'Person', name: 'Francisco Knebel', url: 'https://franciscoknebel.com' },
      { '@type': 'Person', name: 'Norberto Knebel', url: 'https://norberto.knebel.inf.br' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      email: t.contact.email,
      contactType: 'customer service',
      availableLanguage: website.inLanguage,
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t.services.heading,
      itemListElement: services.map(id => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          '@id': `${new URL(pagePath(id, lang), base).href}#service`,
          name: t.services.items[id].detail.name,
          url: new URL(pagePath(id, lang), base).href,
        },
      })),
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rua Sete de Setembro, 244',
      addressLocality: 'Ijuí',
      addressRegion: 'RS',
      postalCode: '98700-000',
      addressCountry: 'BR',
    },
    areaServed: 'Worldwide',
    knowsLanguage: website.inLanguage,
  };

  const provider = { '@id': organization['@id'] };
  const isTool = page === 'calculator' || page === 'comparator';
  const webPage = {
    '@type': 'WebPage',
    '@id': canonicalURL,
    url: canonicalURL,
    name: title,
    description,
    inLanguage: locales[lang],
    isPartOf: { '@id': website['@id'] },
    publisher: provider,
    image: image.url,
    mainEntity: service
      ? { '@id': `${canonicalURL}#service` }
      : isTool
        ? { '@id': `${canonicalURL}#app` }
        : page === 'home'
          ? provider
          : undefined,
  };

  const graph: object[] = [organization, webPage];
  if (page === 'home') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalURL}#faq`,
      url: canonicalURL,
      inLanguage: locales[lang],
      isPartOf: { '@id': website['@id'] },
      mainEntity: t.faq.items.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.paragraphs.join(' '),
        },
      })),
    });
  }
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
  if (isTool && detail) {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonicalURL}#app`,
      name: detail.name,
      url: canonicalURL,
      description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      inLanguage: locales[lang],
      provider,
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
  return { title, description, canonicalURL, urls, website, structuredData, image, subject: detail?.name };
}
