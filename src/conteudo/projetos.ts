import { getCollection, type CollectionEntry } from 'astro:content';
import arquivoDeCategorias from '../content/categorias.yaml?raw';
import { textos, type Idioma } from '../i18n';
import type { Selo } from '../selos';
import {
  naOrdemDoArquivo,
  ordenarProjetos,
  problemasDasFichas,
  selosDoCard,
  type Categoria,
} from './regras';

export type ProjetoNaPagina = {
  id: string;
  /** A ficha, `projeto.yaml`. */
  dados: CollectionEntry<'projetos'>['data'];
  /** O texto no idioma pedido: `data` tem o topo do MDX; o corpo sai com `render`. */
  pagina: CollectionEntry<'paginas'>;
  /** Com o nome no idioma pedido e a principal primeiro. */
  categorias: Categoria[];
  selos: Selo[];
};

/** Todas as categorias, na ordem de `categorias.yaml`. */
export async function listarCategorias(idioma: Idioma): Promise<Categoria[]> {
  const categorias = await getCollection('categorias');
  return naOrdemDoArquivo(categorias, arquivoDeCategorias).map(({ data }) => ({
    id: data.id,
    nome: data.nome[idioma],
  }));
}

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
  const categoria = (id: string): Categoria => ({ id, nome: nomes.get(id)! });
  const textosDaPagina = new Map(paginas.map((pagina) => [pagina.id, pagina]));

  return ordenarProjetos(projetos).map((projeto) => {
    const { id, data } = projeto;
    const ids = new Set([data.categoria, ...(data.outras_categorias ?? [])]);
    const doProjeto = [...ids].map(categoria);
    return {
      id,
      dados: data,
      pagina: textosDaPagina.get(`${id}/${idioma}`)!,
      categorias: doProjeto,
      selos: selosDoCard(projeto, idioma, doProjeto[0].nome, textos[idioma]),
    };
  });
}
