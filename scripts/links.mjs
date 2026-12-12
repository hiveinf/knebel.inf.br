import config from '../astro.config.mjs';
import { locales, pages, pagePath } from '../src/i18n/routes.ts';
import { campaigns, media, sources } from '../src/lib/campaigns.ts';

export function campaignURL(lang, page, source, medium) {
  if (!Object.hasOwn(locales, lang) || !pages.includes(page) ||
      !sources.includes(source) || !media.includes(medium)) return null;
  const url = new URL(pagePath(page, lang), config.site);
  url.search = new URLSearchParams({
    utm_source: source,
    utm_medium: medium,
    utm_campaign: campaigns[page][lang],
  }).toString();
  return url.href;
}
