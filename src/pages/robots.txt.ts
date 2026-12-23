import type { APIRoute } from 'astro';

// Libera tudo, mesmo antes do lançamento: para ler o `noindex` de uma página,
// o buscador precisa poder abri-la.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`);
