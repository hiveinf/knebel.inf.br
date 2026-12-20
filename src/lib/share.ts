import { translations, type Lang } from '../i18n';
import { slugs, type Page } from '../i18n/routes';

export function cover(page: Exclude<Page, 'home'>, lang: Lang) {
  const t = translations[lang];
  const { heading, emphasis } = page === 'calculator'
    ? t.share.calculator
    : page === 'comparator'
      ? t.share.comparator
      : t.services.items[page].detail;
  const illustration = page === 'calculator' ? 'software' : page === 'comparator' ? 'consulting' : page;
  return { heading, emphasis, illustration };
}

export function socialImage(page: Page, lang: Lang, site: URL) {
  const t = translations[lang].share;
  if (page === 'home') return { url: new URL('/og-image.jpg', site).href, alt: t.home };

  const { heading, emphasis, illustration } = cover(page, lang);
  return {
    url: new URL(`/social/${lang}/${slugs[page][lang]}.jpg`, site).href,
    alt: `Knebel & Knebel. ${heading} ${emphasis}. ${t.art[illustration]}`,
  };
}
