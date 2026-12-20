import type { APIRoute } from 'astro';
import { languages } from '../../../i18n';
import { pages, slugs } from '../../../i18n/routes';
import { cover } from '../../../lib/share';
import { renderCard } from '../../../lib/render-card';

export function getStaticPaths() {
  const innerPages = pages.filter(page => page !== 'home');
  return languages.flatMap(lang => innerPages.map(page => ({
    params: { lang, slug: slugs[page][lang] },
    props: cover(page, lang),
  })));
}

export const GET: APIRoute<ReturnType<typeof cover>> = async ({ props }) => {
  const bytes = await renderCard(props);
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/jpeg' } });
};
