// A busca e o filtro da home. Roda no build e no navegador: não importa nada do
// Astro nem de `src/i18n`.

/** `''` quando não há escolha. */
export type Estado = { categoria: string; busca: string };

/** Sem maiúsculas, acentos nem a diferença entre `’` e `'`. */
export const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('’', "'").toLowerCase();

/** O `texto` do projeto já vem normalizado; as palavras buscadas valem em qualquer ordem. */
export function corresponde(
  projeto: { categorias: string[]; texto: string },
  { categoria, busca }: Estado,
): boolean {
  if (categoria && !projeto.categorias.includes(categoria)) return false;
  return normalizar(busca)
    .split(/\s+/)
    .every((palavra) => projeto.texto.includes(palavra));
}

/** O que o endereço pede, sem o que não existe ou não tem controle na tela. */
export function lerEstado(
  parametros: URLSearchParams,
  controles: { categorias: string[]; comBusca: boolean },
): Estado {
  const categoria = parametros.get('categoria') ?? '';
  return {
    categoria: controles.categorias.includes(categoria) ? categoria : '',
    busca: controles.comBusca ? (parametros.get('q') ?? '').trim() : '',
  };
}

/** Caminho, parâmetros e `#` do endereço com esse estado, `categoria` antes de `q`. */
export function enderecoCom(endereco: URL, { categoria, busca }: Estado): string {
  const parametros = new URLSearchParams(endereco.search);
  parametros.delete('categoria');
  parametros.delete('q');
  if (categoria) parametros.set('categoria', categoria);
  if (busca.trim()) parametros.set('q', busca.trim());

  const consulta = parametros.toString();
  return `${endereco.pathname}${consulta && `?${consulta}`}${endereco.hash}`;
}

/** Troca cada `{chave}` numa passada só: o que a pessoa digitou não é trocado de novo. */
export const preencher = (modelo: string, valores: Record<string, string>): string =>
  modelo.replace(/\{(\w+)\}/g, (chave, nome: string) => valores[nome] ?? chave);
