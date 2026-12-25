import type { Lang } from './index';
import type { UI } from './types';

export const locales = { pt: 'pt-BR', en: 'en' } as const;

type Slugs = Record<Lang, string>;

const serviceSlugs = {
  software: { pt: 'software-sob-medida', en: 'custom-software' },
  consulting: { pt: 'consultoria-em-ti', en: 'it-consulting' },
  support: { pt: 'suporte-tecnico-remoto', en: 'remote-it-support' },
} satisfies Record<string, Slugs>;
export type Service = keyof typeof serviceSlugs;

const toolRoutes = {
  calculator: {
    service: 'software',
    slugs: { pt: 'calculadora-de-automacao', en: 'automation-time-savings-calculator' },
  },
  comparator: {
    service: 'consulting',
    slugs: { pt: 'comparador-de-ferramentas', en: 'software-migration-cost-calculator' },
  },
} satisfies Record<string, { service: Service; slugs: Slugs }>;
export type Tool = keyof typeof toolRoutes;
export type InnerPage = Service | Tool;
export type Page = 'home' | InnerPage;

export const services = Object.keys(serviceSlugs) as Service[];
const tools = Object.keys(toolRoutes) as Tool[];
export const innerPages = [...services, ...tools];
export const pages: Page[] = ['home', ...innerPages];

export function isService(page: Page): page is Service {
  return Object.hasOwn(serviceSlugs, page);
}

export function toolService(tool: Tool): Service {
  return toolRoutes[tool].service;
}

export function toolsForService(service: Service) {
  return tools.filter(tool => toolService(tool) === service);
}

export function pageInfo(page: Page, t: UI) {
  if (page === 'home') {
    return { kind: 'home', label: t.services.home, name: undefined, description: t.hero.description } as const;
  }
  if (isService(page)) {
    const { title, detail } = t.services.items[page];
    return { kind: 'service', label: title, name: detail.name, description: detail.intro } as const;
  }
  const { name, intro } = t[page];
  return { kind: 'tool', label: name, name, description: intro } as const;
}

export function pageSlug(page: InnerPage, lang: Lang) {
  const slugs = isService(page) ? serviceSlugs[page] : toolRoutes[page].slugs;
  return slugs[lang];
}

export function pagePath(page: Page, lang: Lang) {
  return page === 'home' ? `/${lang}/` : `/${lang}/${pageSlug(page, lang)}/`;
}

export function alternates(page: Page, site: URL) {
  const pt = new URL(pagePath(page, 'pt'), site).href;
  const en = new URL(pagePath(page, 'en'), site).href;
  return { [locales.pt]: pt, [locales.en]: en, 'x-default': pt };
}
