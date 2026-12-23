import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';
import { idiomas } from './i18n/idiomas';

// Os exemplos dos testes só entram com `--mode exemplos`, nunca em produção.
const raizes =
  import.meta.env.MODE === 'exemplos' ? '{src/content,testes/exemplos}' : 'src/content';

// `<raiz>/projetos/<pasta>/<arquivo>`: a pasta dá o id.
const partes = (entrada: string) => entrada.split('/').slice(-2);

const url = z.url({ protocol: /^https?$/ });
const texto = z.string().min(1);

// Categoria é texto simples, e não `reference()`, que só registra o erro e deixa
// o build passar. Quem confere é `problemasDasFichas`.
const projetos = defineCollection({
  loader: glob({
    base: '.',
    pattern: `${raizes}/projetos/*/projeto.yaml`,
    generateId: ({ entry }) => partes(entry)[0],
  }),
  schema: ({ image }) =>
    z.strictObject({
      categoria: texto,
      outras_categorias: z.array(texto).optional(),
      status: z.enum(['pronto', 'em_desenvolvimento']),
      abrir: url.optional(),
      baixar: url.optional(),
      codigo: url.optional(),
      idiomas: z.array(z.enum(idiomas)).min(1),
      colaboradores: z.array(z.strictObject({ nome: texto, url: url.optional() })).optional(),
      capa: image(),
      video: texto.optional(),
      video_miniatura: image().optional(),
      atualizado_em: z.date(),
      destaque: z.boolean().optional(),
    }),
});

const paginas = defineCollection({
  loader: glob({
    base: '.',
    pattern: `${raizes}/projetos/*/{${idiomas.join(',')}}.mdx`,
    generateId: ({ entry }) =>
      partes(entry)
        .join('/')
        .replace(/\.mdx$/, ''),
  }),
  schema: z.strictObject({
    titulo: texto.max(70),
    resumo: texto.max(120),
    descricao: texto.max(160),
    capa_alt: texto,
    video_titulo: texto.optional(),
  }),
});

const categorias = defineCollection({
  loader: file('src/content/categorias.yaml'),
  schema: z.strictObject({
    // Vai para o endereço e para um atributo separado por espaços.
    id: z.string().regex(/^[a-z0-9-]+$/),
    nome: z.strictObject({ 'pt-br': texto, en: texto }),
  }),
});

export const collections = { projetos, paginas, categorias };
