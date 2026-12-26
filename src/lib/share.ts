import { translations, type Lang } from '../i18n';
import { isService, pageSlug, toolService, type InnerPage, type Page } from '../i18n/routes';

export function cover(page: InnerPage, lang: Lang) {
  const t = translations[lang];
  if (!isService(page)) return { ...t.share[page], illustration: toolService(page) };

  const { heading, emphasis } = t.services.items[page].detail;
  return { heading, emphasis, illustration: page };
}

export function socialImage(page: Page, lang: Lang, site: URL) {
  const t = translations[lang].share;
  if (page === 'home') return { url: new URL('/og-image.jpg', site).href, alt: t.home };

  const { heading, emphasis, illustration } = cover(page, lang);
  return {
    url: new URL(`/social/${lang}/${pageSlug(page, lang)}.jpg`, site).href,
    alt: `Knebel & Knebel. ${heading} ${emphasis}. ${t.art[illustration]}`,
  };
}
