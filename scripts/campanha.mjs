import { locales, pages, pagePath } from '../src/i18n/routes.ts';
import { campaigns, media, sources } from '../src/lib/campaigns.ts';

const args = process.argv.slice(2).map(arg => arg.toLowerCase());
const [lang, page, source, medium] = args;
const usage = `npm run --silent campanha -- <idioma> <página> <origem> <mídia>

Idioma    ${Object.keys(locales).join(', ')}
Página    ${pages.join(', ')}
Origem    ${sources.join(', ')}
Mídia     ${media.join(', ')}

Exemplo   npm run --silent campanha -- pt calculator linkedin social`;

if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
} else if (args.length !== 4 || !Object.hasOwn(locales, lang) || !pages.includes(page) ||
           !sources.includes(source) || !media.includes(medium)) {
  console.error('Use apenas as opções listadas abaixo.\n\n' + usage);
  process.exitCode = 1;
} else {
  const { default: config } = await import('../astro.config.mjs');
  const url = new URL(pagePath(page, lang), config.site);
  url.search = new URLSearchParams({
    utm_source: source,
    utm_medium: medium,
    utm_campaign: campaigns[page][lang],
  }).toString();
  console.log(url.href);
}
