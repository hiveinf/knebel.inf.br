import { test, expect, origin } from './site.mjs';

const services = [
  ['software-sob-medida', 'custom-software'],
  ['consultoria-em-ti', 'it-consulting'],
  ['suporte-tecnico-remoto', 'remote-it-support'],
];

test.use({ javaScriptEnabled: false });

test('cada serviço tem uma página acessível pela capa, com contato e tradução equivalente', async ({ page }) => {
  for (const [pt, en] of services) {
    await page.goto('/pt/');
    const ptPath = '/pt/' + pt + '/';
    const enPath = '/en/' + en + '/';
    const link = page.locator(`#servicos a[href="${ptPath}"]`);
    await expect(link).toHaveCount(1);
    await link.click();
    await expect(page).toHaveURL(ptPath);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('#contato a.general')).toHaveAttribute('href', /^mailto:contato@knebel\.inf\.br/);
    await page.locator('nav a[hreflang=en]').click();
    await expect(page).toHaveURL(enPath);
    await expect(page.locator('#contato a.general')).toHaveAttribute('href', /^mailto:contact@knebel\.inf\.br/);
    await expect(page.locator('nav a[hreflang="pt-BR"]')).toHaveAttribute('href', ptPath);
    await page.locator('nav .brand').click();
    await expect(page).toHaveURL('/en/');
    await expect(page.locator(`#servicos a[href="${enPath}"]`)).toBeVisible();
  }
});

test('o pedido por e-mail indica o serviço escolhido, com orientações e links relacionados', async ({ page }) => {
  for (const pair of services) {
    for (const [index, slug] of pair.entries()) {
      const lang = index === 0 ? 'pt' : 'en';
      await page.goto(`/${lang}/${slug}/`);
      const article = page.locator('main article');
      await expect(article.locator('h1')).toBeVisible();
      await expect(article.locator('a[href="#contato"]')).toBeVisible();
      await expect(article.locator('#copy-questions li')).toHaveCount(3);
      const mail = await page.locator('#contato a.general').getAttribute('href');
      const subject = new URL(mail).searchParams.get('subject');
      expect(subject).toBeTruthy();
      expect(await page.title()).toBe(subject + ' | Knebel & Knebel');
      for (const other of services.filter(other => other !== pair)) {
        await expect(article.locator(`a[href="/${lang}/${other[index]}/"]`)).toBeVisible();
      }
    }
  }
});

test('os dados estruturados identificam o serviço, o prestador e o caminho visível', async ({ page }) => {
  for (const [pt, en] of services) {
    for (const path of ['/pt/' + pt + '/', '/en/' + en + '/']) {
      await page.goto(path);
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      const find = type => graph.find(node => node['@type'] === type);
      const service = find('Service');
      expect(service).toMatchObject({
        '@id': origin + path + '#service',
        url: origin + path,
        provider: { '@id': find('Organization')['@id'] },
        description: await page.locator('article header p').textContent(),
      });
      expect(find('WebPage').mainEntity['@id']).toBe(service['@id']);
      const trail = page.locator('article nav');
      const steps = find('BreadcrumbList').itemListElement;
      expect(steps).toHaveLength(2);
      expect(steps[0]).toMatchObject({
        name: await trail.locator('a').textContent(),
        item: origin + await trail.locator('a').getAttribute('href'),
        position: 1,
      });
      expect(steps[1]).toMatchObject({
        name: await trail.locator('[aria-current=page]').textContent(),
        item: origin + path,
        position: 2,
      });
    }
  }
});
