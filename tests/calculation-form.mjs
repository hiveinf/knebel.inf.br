import { readFileSync } from 'node:fs';

// Mova o campo com rótulo e mensagem de erro antes de o navegador carregar a página.
export async function openWithFieldBefore(page, directory, path, field, before) {
  const html = readFileSync(directory + path + 'index.html', 'utf8');
  const body = await page.evaluate(({ html, field, before }) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.getElementById(before).parentElement.before(doc.getElementById(field).parentElement);
    return '<!doctype html>' + doc.documentElement.outerHTML;
  }, { html, field, before });
  await page.route('**' + path, route => route.fulfill({ contentType: 'text/html', body }));
  await page.goto(path);
}
