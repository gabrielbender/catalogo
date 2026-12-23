import { getCollection, type CollectionEntry } from 'astro:content';
import { textos, type Idioma } from '../i18n';
import type { Selo } from '../selos';
import { ordenarProjetos, problemasDasFichas, selosDoCard } from './regras';

export type ProjetoNaPagina = {
  id: string;
  /** A ficha, `projeto.yaml`. */
  dados: CollectionEntry<'projetos'>['data'];
  /** O texto no idioma pedido: `data` tem o topo do MDX; o corpo sai com `render`. */
  pagina: CollectionEntry<'paginas'>;
  /** Os nomes no idioma pedido, com a principal primeiro. */
  categorias: string[];
  selos: Selo[];
};

/** Os projetos na ordem dos cards. Uma ficha com problema derruba o build. */
export async function listarProjetos(idioma: Idioma): Promise<ProjetoNaPagina[]> {
  const [projetos, paginas, categorias] = await Promise.all([
    getCollection('projetos'),
    getCollection('paginas'),
    getCollection('categorias'),
  ]);

  const problemas = problemasDasFichas(
    projetos,
    paginas,
    categorias.map(({ data }) => data),
  );
  if (problemas.length > 0) {
    throw new Error(`Há problemas nas fichas dos projetos:\n- ${problemas.join('\n- ')}`);
  }

  const nomes = new Map(categorias.map(({ data }) => [data.id, data.nome[idioma]]));
  const textosDaPagina = new Map(paginas.map((pagina) => [pagina.id, pagina]));

  return ordenarProjetos(projetos).map((projeto) => {
    const { id, data } = projeto;
    const ids = new Set([data.categoria, ...(data.outras_categorias ?? [])]);
    const nomesDoProjeto = [...ids].map((categoria) => nomes.get(categoria)!);
    return {
      id,
      dados: data,
      pagina: textosDaPagina.get(`${id}/${idioma}`)!,
      categorias: nomesDoProjeto,
      selos: selosDoCard(projeto, idioma, nomesDoProjeto[0], textos[idioma]),
    };
  });
}
