import type { Lang } from './index';

export const locales = { pt: 'pt-BR', en: 'en' } as const;

const serviceSlugs = {
  software: { pt: 'software-sob-medida', en: 'custom-software' },
  consulting: { pt: 'consultoria-em-ti', en: 'it-consulting' },
  support: { pt: 'suporte-tecnico-remoto', en: 'remote-it-support' },
} satisfies Record<string, Record<Lang, string>>;

export const slugs = {
  home: { pt: '', en: '' },
  ...serviceSlugs,
  calculator: { pt: 'calculadora-de-automacao', en: 'automation-time-savings-calculator' },
  comparator: { pt: 'comparador-de-ferramentas', en: 'software-migration-cost-calculator' },
} satisfies Record<string, Record<Lang, string>>;

export type Page = keyof typeof slugs;
export const pages = Object.keys(slugs) as Page[];
export type Service = keyof typeof serviceSlugs;
export const services = Object.keys(serviceSlugs) as Service[];

export function isService(page: Page): page is Service {
  return Object.hasOwn(serviceSlugs, page);
}

export function pagePath(page: Page, lang: Lang) {
  const slug = slugs[page][lang];
  return `/${lang}/${slug ? slug + '/' : ''}`;
}

export function alternates(page: Page, site: URL) {
  const pt = new URL(pagePath(page, 'pt'), site).href;
  const en = new URL(pagePath(page, 'en'), site).href;
  return { [locales.pt]: pt, [locales.en]: en, 'x-default': pt };
}
