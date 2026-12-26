import { readFileSync } from 'node:fs';
import { expect, GA4_ID, stubGtm, dataLayerCommands, dataLayerEvents } from './site.mjs';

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

export async function expectNoJsToolPage(page, { formId, exampleText }) {
  const article = page.locator('main article');
  await expect(article).toContainText(exampleText);
  await expect(article.locator('input:visible')).toHaveCount(0);
  expect(await article.locator('#' + formId).boundingBox()).toBeNull();
  await expect(article.locator('a[href="#contato"]')).toBeVisible();
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  expect(graph.some(node => node['@type'] === 'Service')).toBe(false);
  expect(graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name)
    .toBe(await article.locator('nav [aria-current=page]').textContent());
  return article;
}

export async function expectInvalidToolFields(page, { path, submitName, cases, descriptionPattern, validFor }) {
  await page.goto(path);
  const submit = page.getByRole('button', { name: submitName });
  for (const [id, invalid] of cases) {
    const field = page.locator('#' + id);
    await field.fill(invalid);
    await submit.click();
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(field).toHaveAccessibleDescription(descriptionPattern);
    await expect(page.locator('output')).not.toContainText('NaN');
    await field.fill(validFor(id));
    await expect(field).toHaveAccessibleDescription('');
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  }
  await submit.click();
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(0);
}

export async function expectToolAnalytics(page, { path, tool, fieldId, defaultValue, submitName, exampleOutput }) {
  await stubGtm(page);
  await page.goto(path);
  const field = page.locator('#' + fieldId);
  const submit = page.getByRole('button', { name: submitName });

  await field.fill('71234');
  await submit.click();
  expect(await dataLayerEvents(page)).toEqual([]);

  await page.getByRole('button', { name: 'Aceitar' }).click();
  await field.fill('');
  await submit.click();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  expect((await dataLayerEvents(page)).map(event => event[1])).toEqual(['page_view']);

  await page.getByRole('button', { name: 'Usar exemplo' }).click();
  await expect(field).toHaveValue(defaultValue);
  await expect(field).toHaveAccessibleDescription('');
  await expect(page.locator('output')).toContainText(exampleOutput, { useInnerText: true });
  await field.fill('98765');
  expect((await dataLayerEvents(page)).map(event => event[1])).toEqual(['page_view']);

  await field.press('Enter');
  expect((await dataLayerEvents(page)).map(event => event[1])).toEqual(['page_view', tool + '_use']);
  await submit.click();
  expect((await dataLayerEvents(page)).slice(1)).toEqual([['event', tool + '_use', {
    site_language: 'pt-BR', content_group: tool, send_to: GA4_ID,
  }]]);
  expect(JSON.stringify(await dataLayerCommands(page))).not.toMatch(/71234|98765/);
  expect(await page.locator('#contato a.general').getAttribute('href')).not.toMatch(/71234|98765/);
  await expect(page).toHaveURL(path);

  await page.reload();
  expect((await dataLayerEvents(page)).map(event => event[1])).toEqual(['page_view']);
  await submit.click();
  expect((await dataLayerEvents(page)).map(event => event[1])).toEqual(['page_view', tool + '_use']);
}
