import type { APIRoute } from 'astro';
import { listarProjetos } from '../conteudo/projetos';
import { idiomas } from '../i18n';
import { rotaDaHome, rotaDoProjeto, rotaDoSobre } from '../rotas';

// Só homes, o Sobre e os detalhes. É um arquivo próprio porque a integração do Astro não
// relaciona `projetos` com `projects`. Os ids são nomes de pasta: sem escape.
export const GET: APIRoute = async ({ site }) => {
  const caminhos = await Promise.all(
    idiomas.map(async (idioma) => [
      rotaDaHome(idioma),
      rotaDoSobre(idioma),
      ...(await listarProjetos(idioma)).map(({ id }) => rotaDoProjeto(idioma, id)),
    ]),
  );
  const enderecos = caminhos
    .flat()
    .map((caminho) => `  <url><loc>${new URL(caminho, site).href}</loc></url>`);

  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...enderecos,
      '</urlset>',
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
