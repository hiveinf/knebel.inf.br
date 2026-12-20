import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const manifest = {
    name: 'Knebel & Knebel',
    short_name: 'Knebel & Knebel',
    start_url: '/',
    display: 'browser',
    background_color: '#fff7e8',
    theme_color: '#fff7e8',
    icons: [
      { src: '/marca/180.png', sizes: '180x180', type: 'image/png' },
      { src: '/marca/512.png', sizes: '512x512', type: 'image/png' },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
