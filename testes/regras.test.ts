import { describe, expect, test } from 'vitest';
import { ordenarProjetos, problemasDasFichas, selosDoCard } from '../src/conteudo/regras';
import { textos } from '../src/i18n';

type Projeto = Parameters<typeof problemasDasFichas>[0][number];

const projeto = (id: string, data: Partial<Projeto['data']> = {}): Projeto => ({
  id,
  data: {
    categoria: 'utilidades',
    status: 'pronto',
    abrir: 'https://example.com/',
    idiomas: ['pt-br'],
    atualizado_em: new Date('2026-01-01'),
    ...data,
  },
});

const paginas = (id: string, data: { video_titulo?: string } = {}) => [
  { id: `${id}/pt-br`, data },
  { id: `${id}/en`, data },
];

const categorias = [{ id: 'utilidades' }, { id: 'jogos' }];

describe('problemasDasFichas', () => {
  const problemas = (ficha: Projeto, textosDela = paginas(ficha.id)) =>
    problemasDasFichas([ficha], textosDela, categorias);

  test('uma ficha completa não tem problema', () => {
    expect(problemas(projeto('a'))).toEqual([]);
  });

  test.each(['pt-br', 'en'])('falta o texto em %s', (idioma) => {
    const resto = paginas('a').filter(({ id }) => id !== `a/${idioma}`);
    expect(problemas(projeto('a'), resto)).toEqual([
      `Projeto "a": falta o texto em ${idioma}.mdx.`,
    ]);
  });

  test('texto sem ficha', () => {
    expect(problemasDasFichas([], [{ id: 'orfao/en', data: {} }], categorias)).toEqual([
      'Texto "orfao/en.mdx": a pasta "orfao" não tem projeto.yaml.',
    ]);
  });

  test('categoria inexistente, com o nome do projeto', () => {
    expect(problemas(projeto('a', { categoria: 'ferramentas' }))).toEqual([
      'Projeto "a": a categoria "ferramentas" não existe em src/content/categorias.yaml.',
    ]);
  });

  test('outra categoria inexistente', () => {
    expect(problemas(projeto('a', { outras_categorias: ['jogos', 'musica'] }))).toEqual([
      'Projeto "a": a categoria "musica" não existe em src/content/categorias.yaml.',
    ]);
  });

  test('pronto sem abrir nem baixar', () => {
    expect(problemas(projeto('a', { abrir: undefined }))).toEqual([
      'Projeto "a": está "pronto" e não tem "abrir" nem "baixar".',
    ]);
  });

  test('só com baixar, ou em desenvolvimento sem nenhum, não é problema', () => {
    expect(
      problemas(projeto('a', { abrir: undefined, baixar: 'https://example.com/a.zip' })),
    ).toEqual([]);
    expect(problemas(projeto('a', { abrir: undefined, status: 'em_desenvolvimento' }))).toEqual([]);
  });

  test('vídeo sem miniatura', () => {
    const ficha = projeto('a', { video: 'abc' });
    expect(problemas(ficha, paginas('a', { video_titulo: 'Demonstração' }))).toEqual([
      'Projeto "a": tem "video" e não tem "video_miniatura".',
    ]);
  });

  test('vídeo sem título, num dos idiomas', () => {
    const ficha = projeto('a', { video: 'abc', video_miniatura: {} });
    const textosDela = [
      { id: 'a/pt-br', data: { video_titulo: 'Demonstração' } },
      { id: 'a/en', data: {} },
    ];
    expect(problemas(ficha, textosDela)).toEqual([
      'Projeto "a": tem "video" e falta "video_titulo" em en.mdx.',
    ]);
  });

  test('junta todos os problemas de uma vez', () => {
    const ficha = projeto('a', { categoria: 'x', abrir: undefined });
    expect(problemas(ficha, [])).toHaveLength(4);
  });
});

describe('ordenarProjetos', () => {
  const em = (id: string, dia: string, destaque?: boolean) =>
    projeto(id, { atualizado_em: new Date(dia), destaque });

  test('destaque primeiro, depois do mais novo ao mais antigo, com desempate pelo id', () => {
    const lista = [
      em('antigo', '2025-01-01'),
      em('empate-b', '2026-05-01'),
      em('destaque-antigo', '2024-01-01', true),
      em('novo', '2026-10-01'),
      em('empate-a', '2026-05-01'),
      em('destaque-novo', '2025-06-01', true),
    ];
    expect(ordenarProjetos(lista).map(({ id }) => id)).toEqual([
      'destaque-novo',
      'destaque-antigo',
      'novo',
      'empate-a',
      'empate-b',
      'antigo',
    ]);
    // A lista recebida não muda.
    expect(lista[0].id).toBe('antigo');
  });
});

describe('selosDoCard', () => {
  test('só a categoria quando está pronto e funciona no idioma da página', () => {
    expect(selosDoCard(projeto('a'), 'pt-br', 'Utilidades', textos['pt-br'])).toEqual([
      { tipo: 'categoria', texto: 'Utilidades' },
    ]);
  });

  test('categoria, andamento e idioma, nessa ordem', () => {
    const ficha = projeto('a', { status: 'em_desenvolvimento' });
    expect(selosDoCard(ficha, 'en', 'Games', textos.en)).toEqual([
      { tipo: 'categoria', texto: 'Games' },
      { tipo: 'andamento', texto: 'In development' },
      { tipo: 'idioma', texto: 'Only in Portuguese' },
    ]);
  });
});
