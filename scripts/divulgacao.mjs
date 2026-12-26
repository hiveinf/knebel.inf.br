import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strToU8, zipSync } from 'fflate';
import qrcode from 'qrcode-generator';
import sharp from 'sharp';
import config from '../astro.config.mjs';
import { locales, pagePath, pages } from '../src/i18n/routes.ts';
import { campaignURL } from './links.mjs';
import { metadata, pageIdentity } from './metadados.mjs';
import { copy } from './divulgacao/textos.mjs';
import { renderIndex } from './divulgacao/indice.mjs';

function channels(lang, page) {
  const links = {
    LinkedIn: campaignURL(lang, page, 'linkedin', 'social'),
    WhatsApp: campaignURL(lang, page, 'whatsapp', 'social'),
    Newsletter: campaignURL(lang, page, 'newsletter', 'email'),
    Parceiros: campaignURL(lang, page, lang === 'pt' ? 'parceiros' : 'partners', 'referral'),
    Impresso: campaignURL(lang, page, 'print', 'qr'),
  };
  if (Object.values(links).includes(null)) throw new Error('Canal de divulgação desconhecido.');
  return links;
}

async function verifyDestination(request, canonical, locale) {
  try {
    const response = await request(canonical, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
    if (response.status !== 200) {
      await response.body?.cancel();
      return 'HTTP ' + response.status;
    }
    const actual = pageIdentity(await response.text());
    if (actual.canonical !== canonical) return 'URL canônica diferente';
    if (actual.lang !== locale) return 'idioma diferente';
  } catch {
    return 'não foi possível confirmar o destino';
  }
}

export async function createKit({ directory = 'dist', request } = {}) {
  const files = {};
  const entries = [];
  const skipped = [];
  for (const lang of Object.keys(locales)) {
    for (const page of pages) {
      const path = pagePath(page, lang);
      const canonical = new URL(path, config.site).href;
      if (request) {
        const reason = await verifyDestination(request, canonical, locales[lang]);
        if (reason) {
          skipped.push({ path, reason });
          continue;
        }
      }
      // Only local files supply copy and artwork. A remote response can only exclude a page.
      const head = metadata(readFileSync(directory + path + 'index.html', 'utf8'));
      const image = new URL(head['og:image']);
      const alt = head['og:image:alt'];
      const text = copy[page][lang];
      const title = head.title;
      if (head.canonical !== canonical || head.lang !== locales[lang] || !alt || !text || !title ||
          image.origin !== new URL(config.site).origin || !image.pathname.endsWith('.jpg')) {
        throw new Error('Revisar o conteúdo local de ' + path);
      }

      const folder = lang + '/' + page + '/';
      const links = channels(lang, page);
      const qr = qrcode(0, 'M');
      qr.addData(links.Impresso);
      qr.make();
      // Four blank modules on each side let a scanner locate the code on the printed page.
      const svg = qr.createSvgTag(16, 64);
      files[folder + 'qr.svg'] = strToU8(svg);
      files[folder + 'qr.png'] = await sharp(Buffer.from(svg)).png().toBuffer();
      files[folder + 'capa.jpg'] = readFileSync(directory + image.pathname);
      const list = Object.entries(links).map(([name, url]) => name + '\n' + url);
      files[folder + 'divulgacao.txt'] = strToU8([title, text, ...list, 'Texto alternativo\n' + alt].join('\n\n') + '\n');
      entries.push({ lang, page, path, folder, links, text, title, alt });
    }
  }
  if (!entries.length) throw new Error('Nenhum destino confirmado. O pacote não foi gerado.');
  files['index.html'] = strToU8(renderIndex(entries, Boolean(request)));
  const archive = zipSync(files, { level: 6 });
  return { archive, included: entries.map(entry => entry.path), skipped };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const published = args[0] === '--publicados';
  if (args.length && (!published || args.length > 1)) throw new Error('Use npm run divulgacao ou npm run divulgacao -- --publicados.');
  const { archive, included, skipped } = await createKit({ request: published ? fetch : undefined });
  const directory = 'artifacts/divulgacao';
  const file = directory + (published ? '/publicados.zip' : '/completo.zip');
  mkdirSync(directory, { recursive: true });
  writeFileSync(file, archive);
  console.log(`${file} inclui ${included.length} destinos.`);
  for (const { path, reason } of skipped) console.log(`Fora do pacote | ${path} | ${reason}`);
}
