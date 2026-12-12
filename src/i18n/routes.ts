import type { Lang } from './index';

export const locales = { pt: 'pt-BR', en: 'en' } as const;

export const slugs = {
  home: { pt: '', en: '' },
} satisfies Record<string, Record<Lang, string>>;

export type Page = keyof typeof slugs;

export function pagePath(page: Page, lang: Lang) {
  const slug = slugs[page][lang];
  return `/${lang}/${slug ? slug + '/' : ''}`;
}

export function alternates(page: Page, site: URL) {
  const pt = new URL(pagePath(page, 'pt'), site).href;
  const en = new URL(pagePath(page, 'en'), site).href;
  return { [locales.pt]: pt, [locales.en]: en, 'x-default': pt };
}
