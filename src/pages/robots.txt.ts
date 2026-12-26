import type { APIRoute } from 'astro';

// Libera tudo, até a 404 e o design system: para ler o `noindex` de uma página,
// o buscador precisa poder abri-la.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`);
