import { locales, pages } from '../src/i18n/routes.ts';
import { media, sources } from '../src/lib/campaigns.ts';
import { campaignURL } from './links.mjs';

const args = process.argv.slice(2).map(arg => arg.toLowerCase());
const url = args.length === 4 && campaignURL(...args);
const usage = `npm run --silent campanha -- <idioma> <página> <origem> <mídia>

Idioma    ${Object.keys(locales).join(', ')}
Página    ${pages.join(', ')}
Origem    ${sources.join(', ')}
Mídia     ${media.join(', ')}

Exemplo   npm run --silent campanha -- pt calculator linkedin social`;

if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
} else if (!url) {
  console.error('Use apenas as opções listadas abaixo.\n\n' + usage);
  process.exitCode = 1;
} else {
  console.log(url);
}
