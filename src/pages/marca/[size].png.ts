import type { APIRoute } from 'astro';
import sharp from 'sharp';

export function getStaticPaths() {
  return [96, 180, 512].map(size => ({ params: { size: String(size) }, props: { size } }));
}

export const GET: APIRoute = async ({ props }) => {
  const size: number = props.size;
  const margin = Math.round(size / 9);
  const background = '#fff7e8';
  const mark = size - 2 * margin;
  const bytes = await sharp('public/favicon.svg', { density: 900 })
    .resize(mark, mark, { fit: 'contain', background })
    .flatten({ background })
    .extend({ top: margin, bottom: margin, left: margin, right: margin, background })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
};
