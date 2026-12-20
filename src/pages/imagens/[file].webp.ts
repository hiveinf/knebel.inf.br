import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { services } from '../../i18n/routes';
import { illustration, landscape } from '../../lib/images';

export function getStaticPaths() {
  return [landscape, ...services.map(illustration)].flatMap(({ name, source, widths }) =>
    widths.map(width => ({
      params: { file: `${name}-${width}` },
      props: { source, width },
    }))
  );
}

export const GET: APIRoute = async ({ props }) => {
  const bytes = await sharp('public' + props.source)
    .resize({ width: props.width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
};
