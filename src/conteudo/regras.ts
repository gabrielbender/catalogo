// As regras das fichas e dos cards. Não importa `astro:content`, para os testes
// unitários rodarem sem o Astro.
import { idiomas, type Idioma, type Textos } from '../i18n';
import type { Selo } from '../selos';

/** Uma ficha (`projeto.yaml`), só com o que as regras olham. */
type Projeto = {
  /** O nome da pasta. */
  id: string;
  data: {
    categoria: string;
    outras_categorias?: string[];
    status: 'pronto' | 'em_desenvolvimento';
    abrir?: string;
    baixar?: string;
    idiomas: Idioma[];
    video?: string;
    video_miniatura?: unknown;
    atualizado_em: Date;
    destaque?: boolean;
  };
};

/** Um texto (`<idioma>.mdx`). O `id` é `<pasta>/<idioma>`. */
type Pagina = { id: string; data: { video_titulo?: string } };

/** O que os schemas não conseguem conferir: um arquivo depende do outro. */
export function problemasDasFichas(
  projetos: Projeto[],
  paginas: Pagina[],
  categorias: { id: string }[],
): string[] {
  const problemas: string[] = [];
  const porId = new Map(paginas.map((pagina) => [pagina.id, pagina]));
  const conhecidas = new Set(categorias.map(({ id }) => id));

  for (const { id, data } of projetos) {
    const problema = (texto: string) => problemas.push(`Projeto "${id}": ${texto}`);

    for (const categoria of [data.categoria, ...(data.outras_categorias ?? [])]) {
      if (!conhecidas.has(categoria)) {
        problema(`a categoria "${categoria}" não existe em src/content/categorias.yaml.`);
      }
    }
    if (data.status === 'pronto' && !data.abrir && !data.baixar) {
      problema('está "pronto" e não tem "abrir" nem "baixar".');
    }
    if (data.video && !data.video_miniatura) {
      problema('tem "video" e não tem "video_miniatura".');
    }
    for (const idioma of idiomas) {
      const pagina = porId.get(`${id}/${idioma}`);
      if (!pagina) problema(`falta o texto em ${idioma}.mdx.`);
      else if (data.video && !pagina.data.video_titulo) {
        problema(`tem "video" e falta "video_titulo" em ${idioma}.mdx.`);
      }
    }
  }

  const comFicha = new Set(projetos.map(({ id }) => id));
  for (const { id } of paginas) {
    const [pasta] = id.split('/');
    if (!comFicha.has(pasta)) {
      problemas.push(`Texto "${id}.mdx": a pasta "${pasta}" não tem projeto.yaml.`);
    }
  }

  return problemas;
}

/** Os de destaque primeiro; depois, do atualizado há menos tempo ao mais antigo. */
export const ordenarProjetos = <
  P extends { id: string; data: { destaque?: boolean; atualizado_em: Date } },
>(
  projetos: P[],
): P[] =>
  projetos.toSorted(
    (a, b) =>
      Number(b.data.destaque ?? false) - Number(a.data.destaque ?? false) ||
      b.data.atualizado_em.getTime() - a.data.atualizado_em.getTime() ||
      a.id.localeCompare(b.id),
  );

/** `idioma` e `textos` são os da página; `nomeDaCategoria`, o da principal. */
export function selosDoCard(
  projeto: { data: Pick<Projeto['data'], 'status' | 'idiomas'> },
  idioma: Idioma,
  nomeDaCategoria: string,
  textos: Textos,
): Selo[] {
  const selos: Selo[] = [{ tipo: 'categoria', texto: nomeDaCategoria }];
  if (projeto.data.status === 'em_desenvolvimento') {
    selos.push({ tipo: 'andamento', texto: textos.andamento });
  }
  if (!projeto.data.idiomas.includes(idioma)) {
    selos.push({ tipo: 'idioma', texto: textos.soNoOutroIdioma });
  }
  return selos;
}
