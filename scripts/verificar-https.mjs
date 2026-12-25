import { fileURLToPath } from 'node:url';
import config from '../astro.config.mjs';
import { withResponse } from './http.mjs';

const site = new URL(config.site);
const paths = [
  '/',
  '/pt/?utm_source=linkedin&utm_medium=social&utm_campaign=institucional',
  '/en/?utm_source=partners&utm_medium=referral&utm_campaign=institucional&ref=a%2Fb',
];

// All four URLs are checked independently. Never request a URL taken from Location.
export async function checkHttps({ request = fetch } = {}) {
  const errors = [];
  let checked = 0;
  for (const path of paths) {
    const canonical = new URL(path, site).href;
    const http = 'http://' + site.host + path;
    const www = 'https://www.' + site.host + path;
    const both = 'http://www.' + site.host + path;
    for (const url of [canonical, http, www, both]) {
      checked++;
      try {
        await withResponse(request, url, ({ status, headers }) => {
          if (url === canonical) {
            if (status !== 200) throw new Error(`HTTP ${status}, esperado 200`);
            return;
          }
          if (![301, 308].includes(status)) throw new Error(`HTTP ${status}, esperado 301 ou 308`);
          const location = headers.get('location');
          if (!location) throw new Error('redirecionamento sem Location');
          const next = new URL(location, url).href;
          // The double alias can normalize host and protocol separately, in either order.
          if (next !== canonical && !(url === both && [http, www].includes(next))) {
            throw new Error('destino diferente da URL HTTPS canônica com o caminho e a campanha originais');
          }
        });
      } catch (error) {
        errors.push(`${url} - ${error.message}`);
      }
    }
  }
  return { checked, errors };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const { checked, errors } = await checkHttps();
  console.log(`${checked} verificações de HTTPS, ${errors.length} divergências.`);
  for (const message of errors) console.error(message);
  if (errors.length) process.exitCode = 1;
}
